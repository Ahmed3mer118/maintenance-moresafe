import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import api, { getErrorMessage } from '../lib/api';
import { queryKeys, cachePolicy } from '../lib/queryClient';
import { setUnreadCount, selectUser } from '../store/authSlice';
import { resolveDashboardPayload } from '../lib/dashboardData';
import {
  getLeaderTeamIds,
  isAdmin,
  isTeamLeader,
  leaderListFilters,
  schoolBelongsToLeaderTeams,
  teamBelongsToLeader,
  workerBelongsToLeaderTeams,
} from '../lib/permissions';

// Dashboard
export const useDashboard = (options = {}) =>
  useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: async () => {
      const { data } = await api.get('/dashboard');
      return data.data;
    },
    ...cachePolicy.dashboard,
    ...options,
  });

export function useAuthProfile(options = {}) {
  const user = useSelector(selectUser);
  return useQuery({
    queryKey: ['auth', 'me', user?._id || user?.id],
    queryFn: async () => {
      const { data } = await api.get('/auth/me');
      return data.data;
    },
    enabled: !!user,
    ...cachePolicy.reference,
    ...options,
  });
}

export function useLeaderTeams() {
  const user = useSelector(selectUser);
  const leaderOnly = isTeamLeader(user) && !isAdmin(user);
  const { data: profile } = useAuthProfile({ enabled: leaderOnly });
  const { data: dashboard } = useDashboard({ enabled: leaderOnly });
  const teamIds = useMemo(
    () => getLeaderTeamIds(profile, user, resolveDashboardPayload(dashboard)),
    [profile, user, dashboard]
  );
  return { user, teamIds, leaderOnly, profile };
}

function filterListByLeader(query, shouldFilter, teamIds, belongsFn) {
  if (!shouldFilter || !query.data?.data) return query;
  const filtered = query.data.data.filter((item) => belongsFn(item, teamIds));
  return {
    ...query,
    data: { ...query.data, data: filtered },
  };
}

export function useSchoolsListForRole(filters = {}) {
  const { teamIds, leaderOnly } = useLeaderTeams();
  const roleFilters = leaderOnly ? leaderListFilters(teamIds) : {};
  const query = schools.useList({ ...roleFilters, ...filters });
  return filterListByLeader(query, leaderOnly && teamIds.length > 0, teamIds, (school, ids) =>
    schoolBelongsToLeaderTeams(school, ids)
  );
}

export function useTeamsListForRole(filters = {}) {
  const { user, teamIds, leaderOnly } = useLeaderTeams();
  const roleFilters = leaderOnly ? leaderListFilters(teamIds) : {};
  const query = teams.useList({ ...roleFilters, ...filters });
  return filterListByLeader(query, leaderOnly, teamIds, (team, ids) =>
    teamBelongsToLeader(team, user?._id || user?.id, ids)
  );
}

export function useWorkersListForRole(filters = {}) {
  const { teamIds, leaderOnly } = useLeaderTeams();
  const roleFilters = leaderOnly
    ? teamIds.length
      ? { teamIds: teamIds.join(',') }
      : { scope: 'leader' }
    : {};
  const query = workers.useList({ ...roleFilters, ...filters });
  return filterListByLeader(query, leaderOnly && teamIds.length > 0, teamIds, (worker, ids) =>
    workerBelongsToLeaderTeams(worker, ids)
  );
}

// Tickets
export const useTickets = (filters = {}) =>
  useQuery({
    queryKey: queryKeys.tickets(filters),
    queryFn: async () => {
      const { data } = await api.get('/tickets', { params: filters });
      return data;
    },
  });

export const useTicket = (id) =>
  useQuery({
    queryKey: queryKeys.ticket(id),
    queryFn: async () => {
      const { data } = await api.get(`/tickets/${id}`);
      return data.data;
    },
    enabled: !!id,
  });

export const useCreateTicket = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload) => api.post('/tickets', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tickets'] }),
  });
};

export const useAssignWorkers = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => api.post(`/tickets/${id}/assign`, payload),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.ticket(id) });
      qc.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
};

export const useTaskAction = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, action, body }) =>
      api.post(`/tasks/${taskId}/${action}`, body || {}),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['ticket'] });
      qc.invalidateQueries({ queryKey: ['tickets'] });
      qc.invalidateQueries({ queryKey: queryKeys.dashboard });
      qc.invalidateQueries({ queryKey: ['myTasks'] });
      qc.invalidateQueries({ queryKey: ['myTask'] });
    },
  });
};

export const useMyTasks = (filters = {}) =>
  useQuery({
    queryKey: queryKeys.myTasks(filters),
    queryFn: async () => {
      const { data } = await api.get('/tasks/my', { params: filters });
      return data.data;
    },
  });

export const useMyTask = (taskId) =>
  useQuery({
    queryKey: queryKeys.myTask(taskId),
    queryFn: async () => {
      const { data } = await api.get(`/tasks/${taskId}`);
      return data.data;
    },
    enabled: !!taskId,
  });

export const useTask = (taskId) =>
  useQuery({
    queryKey: ['task', taskId],
    queryFn: async () => {
      const { data } = await api.get(`/tasks/${taskId}`);
      return data.data;
    },
    enabled: !!taskId,
  });

export const useUpdateTaskNotes = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ taskId, notes }) => api.patch(`/tasks/${taskId}/notes`, { notes }),
    onSuccess: (_, { taskId }) => {
      qc.invalidateQueries({ queryKey: queryKeys.myTask(taskId) });
    },
  });
};

// Resources
const createResourceHooks = (key, endpoint) => ({
  useList: (filters = {}) => {
    const keyFn = queryKeys[key];
    const queryKey =
      typeof keyFn === 'function'
        ? keyFn(filters)
        : Array.isArray(keyFn)
          ? [...keyFn, filters]
          : [key, filters];
    return useQuery({
      queryKey,
      queryFn: async () => {
        const { data } = await api.get(endpoint, { params: filters });
        return data;
      },
    });
  },
  useCreate: () => {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: (payload) => api.post(endpoint, payload),
      onSuccess: () => qc.invalidateQueries({ queryKey: [key] }),
    });
  },
  useUpdate: () => {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: ({ id, ...payload }) => api.put(`${endpoint}/${id}`, payload),
      onSuccess: () => qc.invalidateQueries({ queryKey: [key] }),
    });
  },
  useDelete: () => {
    const qc = useQueryClient();
    return useMutation({
      mutationFn: (id) => api.delete(`${endpoint}/${id}`),
      onSuccess: () => qc.invalidateQueries({ queryKey: [key] }),
    });
  },
});

export const regions = createResourceHooks('regions', '/regions');
export const schools = createResourceHooks('schools', '/schools');
export const teams = createResourceHooks('teams', '/teams');
export const workers = createResourceHooks('workers', '/workers');

export const categories = createResourceHooks('categories', '/categories');

export const useCategories = () =>
  useQuery({
    queryKey: queryKeys.categories({ limit: 100 }),
    queryFn: async () => {
      const { data } = await api.get('/categories');
      console.log(data);
      return data.data;
    },
  });

export const useUpdateTicket = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => api.put(`/tickets/${id}`, payload),
    onSuccess: (_, { id }) => {
      qc.invalidateQueries({ queryKey: queryKeys.ticket(id) });
      qc.invalidateQueries({ queryKey: ['tickets'] });
    },
  });
};

export const useSpecialties = () =>
  useQuery({
    queryKey: queryKeys.specialties(),
    queryFn: async () => {
      const { data } = await api.get('/specialties');
      return data.data;
    },
  });

export const inventory = createResourceHooks('inventory', '/inventory');

export const useInventory = (filters = {}) =>
  useQuery({
    queryKey: queryKeys.inventory(filters),
    queryFn: async () => {
      const { data } = await api.get('/inventory', { params: filters });
      return data;
    },
  });

export const useMaterialRequests = (filters = {}) =>
  useQuery({
    queryKey: queryKeys.materialRequests(filters),
    queryFn: async () => {
      const { data } = await api.get('/material-requests', { params: filters });
      return data;
    },
  });

export const useNotifications = (filters = {}, options = {}) =>
  useQuery({
    queryKey: queryKeys.notifications(filters),
    queryFn: async () => {
      const { data } = await api.get('/notifications', { params: { page: 1, limit: 50, ...filters } });
      const items = data.data || data.notifications || [];
      const unread =
        data.unread ??
        data.unreadCount ??
        items.filter((n) => !n.isRead).length;
      return { items, unread, pagination: data.pagination };
    },
    ...cachePolicy.notifications,
    ...options,
  });

export const useMarkNotificationRead = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (id) => {
      const { data } = await api.patch(`/notifications/${id}/read`);
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
    },
  });
};

export const useMarkAllNotificationsRead = () => {
  const qc = useQueryClient();
  const dispatch = useDispatch();
  return useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/notifications/read-all');
      return data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['notifications'] });
      dispatch(setUnreadCount(0));
    },
  });
};

export { getErrorMessage };
