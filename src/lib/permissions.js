export const ROLES = {
  SUPER_ADMIN: 'super_admin',
  MAINTENANCE_MANAGER: 'maintenance_manager',
  SCHOOL_ADMIN: 'school_admin',
  TEAM_LEADER: 'team_leader',
  WORKER: 'worker',
  WAREHOUSE_KEEPER: 'warehouse_keeper',
};

export function getUserRoles(user) {
  return user?.roles || [];
}

export function hasRole(user, role) {
  return getUserRoles(user).includes(role);
}

export function hasAnyRole(user, roles = []) {
  return roles.some((r) => hasRole(user, r));
}

export function isAdmin(user) {
  return hasAnyRole(user, [ROLES.SUPER_ADMIN, ROLES.MAINTENANCE_MANAGER]);
}

export function isTeamLeader(user) {
  return hasRole(user, ROLES.TEAM_LEADER);
}

export function isSchoolAdmin(user) {
  return hasRole(user, ROLES.SCHOOL_ADMIN);
}

export function isWorker(user) {
  return hasRole(user, ROLES.WORKER);
}

export function isWarehouseKeeper(user) {
  return hasRole(user, ROLES.WAREHOUSE_KEEPER);
}

export function canManageSchools(user) {
  return isAdmin(user);
}

export function canManageTeams(user) {
  return isAdmin(user);
}

export function canManageWorkers(user) {
  return isAdmin(user);
}

export function canCreateTicket(user) {
  return isSchoolAdmin(user);
}

export function canAccessTickets(user) {
  return hasAnyRole(user, [
    ROLES.SUPER_ADMIN,
    ROLES.MAINTENANCE_MANAGER,
    ROLES.TEAM_LEADER,
    ROLES.SCHOOL_ADMIN,
    ROLES.WAREHOUSE_KEEPER,
  ]);
}

export function canAccessReports(user) {
  return hasAnyRole(user, [
    ROLES.SUPER_ADMIN,
    ROLES.MAINTENANCE_MANAGER,
    ROLES.TEAM_LEADER,
    ROLES.SCHOOL_ADMIN,
  ]);
}

export function getLeaderTeamIds(profile, user, dashboardData) {
  const fromProfile = profile?.teams || profile?.leader?.teams || user?.teams || [];
  const fromDashboard = dashboardData?.teams || (dashboardData?.team ? [dashboardData.team] : []);
  const teams = fromProfile.length ? fromProfile : fromDashboard;
  return teams.map((t) => (typeof t === 'object' ? t._id : t)).filter(Boolean);
}

export function schoolBelongsToLeaderTeams(school, teamIds) {
  if (!teamIds?.length) return false;
  const schoolTeamId = school?.maintenanceTeam?._id || school?.maintenanceTeam;
  return teamIds.some((id) => String(id) === String(schoolTeamId));
}

export function teamBelongsToLeader(team, userId, teamIds) {
  if (teamIds?.length && teamIds.includes(team?._id)) return true;
  const leaderId = team?.leader?._id || team?.leader;
  return leaderId && userId && String(leaderId) === String(userId);
}

export function workerBelongsToLeaderTeams(worker, teamIds) {
  if (!teamIds?.length) return false;
  const workerTeamId = worker?.team?._id || worker?.team;
  return teamIds.some((id) => String(id) === String(workerTeamId));
}

export function leaderListFilters(teamIds) {
  if (!teamIds?.length) return { scope: 'leader' };
  if (teamIds.length === 1) return { maintenanceTeam: teamIds[0] };
  return { teamIds: teamIds.join(',') };
}
