import { useSelector } from 'react-redux';
import { selectUser } from '../store/authSlice';
import {
  canAccessReports,
  canAccessTickets,
  canCreateTicket,
  canManageSchools,
  canManageTeams,
  canManageWorkers,
  isAdmin,
  isSchoolAdmin,
  isTeamLeader,
  isWarehouseKeeper,
  isWorker,
} from '../lib/permissions';

export function usePermissions() {
  const user = useSelector(selectUser);
  return {
    user,
    isAdmin: isAdmin(user),
    isTeamLeader: isTeamLeader(user),
    isSchoolAdmin: isSchoolAdmin(user),
    isWorker: isWorker(user),
    isWarehouseKeeper: isWarehouseKeeper(user),
    canManageSchools: canManageSchools(user),
    canManageTeams: canManageTeams(user),
    canManageWorkers: canManageWorkers(user),
    canCreateTicket: canCreateTicket(user),
    canAccessTickets: canAccessTickets(user),
    canAccessReports: canAccessReports(user),
  };
}
