import { API_MODE } from '../services/api';
import { FormEvent, useState } from 'react';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import LoadingState from '../components/common/LoadingState';
import useAsync from '../hooks/useAsync';
import {
  createAdminUser,
  listAdminUsers,
  resetAdminUserPassword,
  revokeAdminUserSessions,
  updateAdminUser
} from '../services/adminService';
import type { AdminUser } from '../types/admin';
import type { AppUserRole } from '../types/auth';

type NewUserForm = {
  email: string;
  password: string;
  role: AppUserRole;
};

const defaultForm: NewUserForm = {
  email: '',
  password: '',
  role: 'usuario'
};

function AdminUsers() {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [form, setForm] = useState<NewUserForm>(defaultForm);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(null);

  const {
    data: users,
    loading,
    error,
    run
  } = useAsync(() => listAdminUsers({ search, role: roleFilter }), [search, roleFilter]);

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      await createAdminUser(form);
      setForm(defaultForm);
      setFeedback({ ok: true, text: 'Usuário criado com sucesso.' });
      await run();
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : 'Não foi possível criar o usuário.' });
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (user: AdminUser, nextRole: AppUserRole) => {
    try {
      await updateAdminUser(user.id, { role: nextRole });
      setFeedback({ ok: true, text: `Perfil de ${user.email} atualizado para ${nextRole}.` });
      await run();
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : 'Não foi possível alterar o perfil.' });
    }
  };

  const handleResetPassword = async (user: AdminUser) => {
    const password = window.prompt(`Defina a nova senha para ${user.email}:`, '');

    if (!password) {
      return;
    }

    try {
      const result = await resetAdminUserPassword(user.id, password);
      setFeedback({
        ok: true,
        text: `Senha redefinida para ${user.email}. ${result.revoked_sessions ?? 0} sessão(ões) revogada(s).`
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : 'Falha ao redefinir senha.' });
    }
  };

  const handleRevokeSessions = async (user: AdminUser) => {
    try {
      const result = await revokeAdminUserSessions(user.id);
      setFeedback({
        ok: true,
        text: `${result.revoked_sessions ?? 0} sessão(ões) revogada(s) para ${user.email}.`
      });
    } catch (err) {
      setFeedback({ ok: false, text: err instanceof Error ? err.message : 'Falha ao revogar sessões.' });
    }
  };

  return (
    <div className="container-fluid px-0 admin-page operational-page">
      <header className="page-header mb-4">
        <div>
          <span className="eyebrow">Administração</span>
          <h1 className="h3 mb-1">Usuários e permissões</h1>
          <p className="text-muted mb-0">Crie contas, ajuste papéis e preserve a segurança da operação com renovação controlada de sessão.</p>
        </div>
      </header>

      {API_MODE === 'mock' ? <p className="demo-note">Contas de exemplo. Alterações de usuários ficam disponíveis no modo real.</p> : null}

            {feedback ? (
              <div className={`mb-3 ${feedback.ok ? 'app-alert app-alert--success' : 'app-alert app-alert--danger'}`} role="alert">
                {feedback.text}
              </div>
            ) : null}
      <section className="row g-4">
        <div className="col-12 col-xl-4">
          <details className="app-surface operational-disclosure">
            <summary>Novo usuário</summary>
            <div className="card-body">
            <form onSubmit={(event) => void handleCreate(event)}>
              <div className="mb-3">
                <label className="form-label" htmlFor="admin-user-email">
                  E-mail
                </label>
                <input
                  id="admin-user-email"
                  className="form-control"
                  type="email"
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  required
                />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="admin-user-password">
                  Senha provisória
                </label>
                <input
                  id="admin-user-password"
                  className="form-control"
                  type="password"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  minLength={8}
                  required
                />
              </div>
              <div className="mb-4">
                <label className="form-label" htmlFor="admin-user-role">
                  Perfil
                </label>
                <select
                  id="admin-user-role"
                  className="form-select"
                  value={form.role}
                  onChange={(event) => setForm((current) => ({ ...current, role: event.target.value as AppUserRole }))}
                >
                  <option value="usuario">usuario</option>
                  <option value="administrador">administrador</option>
                  <option value="desenvolvedor">desenvolvedor</option>
                </select>
              </div>
              <button type="submit" className="btn btn-primary w-100" disabled={saving || API_MODE === 'mock'}>
                {saving ? 'Salvando...' : 'Criar usuário'}
              </button>
            </form>

            </div>
          </details>
        </div>

        <div className="col-12 col-xl-8">
          <article className="app-surface p-4 h-100">
            <h2 className="h5 mb-3">Contas cadastradas</h2>
            <div className="operational-filters compact-filters mb-3">
              <div className="filter-field filter-wide">
                <label className="form-label" htmlFor="admin-filter-email">Buscar por e-mail</label>
                <input id="admin-filter-email" type="search" className="form-control" value={search}
                  onChange={(event) => setSearch(event.target.value)} />
              </div>
              <div className="filter-field">
                <label className="form-label" htmlFor="admin-filter-role">Perfil</label>
                <select id="admin-filter-role" className="form-select" value={roleFilter} onChange={(event) => setRoleFilter(event.target.value)}>
                  <option value="">Todos os perfis</option>
                  <option value="usuario">Usuário</option>
                  <option value="administrador">Administrador</option>
                  <option value="desenvolvedor">Desenvolvedor</option>
                </select>
              </div>
            </div>

            {error ? (
              <ErrorState
                title="Não foi possível carregar os usuários"
                message="Verifique a sessão e tente novamente."
                onRetry={() => {
                  void run();
                }}
              />
            ) : loading ? (
              <LoadingState lines={6} />
            ) : !users || users.length === 0 ? (
              <EmptyState
                title="Nenhum usuário encontrado"
                description="Ajuste os filtros ou abra Novo usuário para criar uma conta."
              />
            ) : (
              <div className="table-responsive operational-table-frame">
                <table className="table align-middle operational-table mb-0" role="table" aria-label="Contas cadastradas">
                  <thead role="rowgroup">
                    <tr role="row">
                      <th scope="col" role="columnheader">Usuário</th>
                      <th scope="col" role="columnheader">Perfil</th>
                      <th scope="col" role="columnheader">Criação</th>
                      <th scope="col" role="columnheader">Ações</th>
                    </tr>
                  </thead>
                  <tbody role="rowgroup">
                    {users.map((user) => (
                      <tr role="row" key={user.id}>
                        <td role="cell" className="record-title">
                          <div className="fw-semibold">{user.email}</div>
                          <div className="small text-muted">{user.id}</div>
                        </td>
                        <td role="cell" data-label="Perfil">
                          <select
                            className="form-select form-select-sm"
                            value={user.role}
                            aria-label={`Perfil de ${user.email}`}
                            disabled={API_MODE === 'mock'}
                            onChange={(event) => void handleRoleChange(user, event.target.value as AppUserRole)}
                          >
                            <option value="usuario">usuario</option>
                            <option value="administrador">administrador</option>
                            <option value="desenvolvedor">desenvolvedor</option>
                          </select>
                        </td>
                        <td role="cell" data-label="Criação">{new Date(user.created_at).toLocaleString('pt-BR')}</td>
                        <td role="cell" className="record-actions">
                          <div className="operational-actions">
                            <button
                              type="button"
                              className="btn btn-outline-primary btn-sm"
                              disabled={API_MODE === 'mock'}
                              onClick={() => void handleResetPassword(user)}
                            >
                              Redefinir senha
                            </button>
                            <button
                              type="button"
                              className="btn btn-outline-secondary btn-sm"
                              disabled={API_MODE === 'mock'}
                              onClick={() => void handleRevokeSessions(user)}
                            >
                              Revogar sessões
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </article>
        </div>
      </section>
    </div>
  );
}

export default AdminUsers;
