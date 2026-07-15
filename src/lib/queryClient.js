import { QueryClient } from '@tanstack/react-query';

export const cachePolicy = {
  reference: { staleTime: 5 * 60 * 1000 },
  transactional: { staleTime: 90 * 1000 },
  dashboard: { staleTime: 2 * 60 * 1000 },
  logs: { staleTime: 30 * 1000 },
  notifications: { staleTime: 15 * 1000 },
  settings: { staleTime: 10 * 60 * 1000 },
};

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: cachePolicy.transactional.staleTime,
      retry: 1,
      refetchOnWindowFocus: false,
      refetchOnReconnect: true,
    },
  },
});

export const queryKeys = {
  dashboard: ['dashboard'],
  tickets: (filters) => ['tickets', filters],
  ticket: (id) => ['ticket', id],
  regions: (filters) => ['regions', filters],
  schools: (filters) => ['schools', filters],
  teams: (filters) => ['teams', filters],
  workers: (filters) => ['workers', filters],
  categories: (filters) => ['categories', filters],
  specialties: (filters) => ['specialties', filters],
  inventory: (filters) => ['inventory', filters],
  materialRequests: (filters) => ['materialRequests', filters],
  notifications: (filters) => ['notifications', filters],
  auditLogs: (filters) => ['auditLogs', filters],
  slas: (filters) => ['slas', filters],
  myTasks: (filters) => ['myTasks', filters],
  myTask: (id) => ['myTask', id],
};
