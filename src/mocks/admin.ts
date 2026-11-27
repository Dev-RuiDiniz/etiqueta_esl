import type { AdminDashboardSummary, AdminUser } from '../types/admin';
import { dashboardSummaryMock } from './dashboard';
import { demoStations } from './esl';

const exampleDate = dashboardSummaryMock.lastUpdate.timestamp;

export const demoAdminUsers: AdminUser[] = [
  { id: 'demo-01', email: 'operacao@example.com', role: 'usuario', created_at: exampleDate, updated_at: exampleDate },
  { id: 'demo-02', email: 'gestao@example.com', role: 'administrador', created_at: exampleDate, updated_at: exampleDate },
  { id: 'demo-03', email: 'suporte@example.com', role: 'desenvolvedor', created_at: exampleDate, updated_at: exampleDate }
];

export const demoAdminDashboard: AdminDashboardSummary = {
  users: { total: demoAdminUsers.length, active: demoAdminUsers.length, by_role: { usuario: 1, administrador: 1, desenvolvedor: 1 }, recent: demoAdminUsers },
  esl: dashboardSummaryMock,
  stations: { totals: demoStations.totals, recent: demoStations.stations },
  templates: { total: 0, by_type: {} },
  alerts: { pending_dead_letters: 0, recent: [] }
};
