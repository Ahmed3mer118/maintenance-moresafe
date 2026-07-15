export function resolveDashboardPayload(response) {
  if (!response) return {};
  if (response.data && typeof response.data === 'object' && !Array.isArray(response.data)) {
    return response.data;
  }
  const { type: _type, ...rest } = response;
  return rest;
}

export function formatStatValue(value, { prefix = '', suffix = '', decimals = null, fallback = '0' } = {}) {
  if (value === null || value === undefined || value === '') return fallback;
  const num = Number(value);
  if (!Number.isNaN(num) && decimals !== null) {
    return `${prefix}${num.toFixed(decimals)}${suffix}`;
  }
  return `${prefix}${value}${suffix}`;
}

export function pickKpis(payload = {}) {
  const kpis = payload.kpis || {};
  return {
    openTickets: payload.openTickets ?? kpis.openTickets ?? kpis.assignedTickets ?? 0,
    closedTickets: payload.closedTickets ?? kpis.closedTickets ?? 0,
    averageRating: payload.averageRating ?? kpis.averageRating ?? 0,
    averageResolutionHours: kpis.averageResolutionHours ?? payload.averageResolutionHours ?? 0,
    slaComplianceRate: kpis.slaComplianceRate ?? payload.slaComplianceRate ?? 0,
    inventoryCost: kpis.inventoryCost ?? payload.inventoryCost ?? 0,
    assignedTickets: kpis.assignedTickets ?? payload.assignedTickets ?? 0,
    pendingReviews: kpis.pendingReviews ?? payload.pendingReviews ?? 0,
    waitingMaterials: kpis.waitingMaterials ?? payload.waitingMaterials ?? 0,
    slaAlerts: kpis.slaAlerts ?? payload.slaAlerts ?? 0,
    todayTasks: kpis.todayTasks ?? payload.todayTasks ?? 0,
    pendingTasks: kpis.pendingTasks ?? payload.pendingTasks ?? 0,
    completedTasks: kpis.completedTasks ?? payload.completedTasks ?? 0,
    materialRequests: kpis.materialRequests ?? payload.materialRequests ?? 0,
    pendingRequests: kpis.pendingRequests ?? payload.pendingRequests ?? 0,
    approvedToday: kpis.approvedToday ?? payload.approvedToday ?? 0,
    lowStockCount: kpis.lowStockCount ?? payload.lowStockCount ?? 0,
    totalItems: kpis.totalItems ?? payload.totalItems ?? 0,
  };
}
