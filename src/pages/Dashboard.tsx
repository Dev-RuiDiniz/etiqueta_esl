import LastSystemUpdate from '../components/LastSystemUpdate';
import KpiCard from '../components/KpiCard';
import ErrorState from '../components/common/ErrorState';
import LoadingState from '../components/common/LoadingState';
import useAsync from '../hooks/useAsync';
import { NavLink } from '../lib/router';
import { getDashboardSummary } from '../services/dashboardService';

function Dashboard() {
  const { data: summary, loading, error, run } = useAsync(getDashboardSummary, []);
  const kpis = summary?.kpis;
  const corridors = [...(summary?.offlineByCorridor ?? [])].filter((item) => item.offline > 0)
    .sort((a, b) => b.offline - a.offline);
  const largestOfflineCount = corridors[0]?.offline ?? 1;

  return (
    <div className="dashboard-page">
      <header className="dashboard-hero">
        <div>
          <h1>Visão geral</h1>
          <p>Acompanhe a conexão e a bateria das etiquetas.</p>
        </div>
        <div className="dashboard-actions">
          <NavLink className="btn dashboard-secondary" to="/etiquetas">Ver etiquetas</NavLink>
          <NavLink className="btn btn-primary" to="/atualizacoes/individual">Atualizar preço</NavLink>
        </div>
      </header>

      {error ? (
        <ErrorState
          title="Não foi possível carregar a visão geral"
          message="Tente novamente para consultar os indicadores."
          onRetry={() => void run()}
        />
      ) : null}

      {loading ? <LoadingState variant="spinner" message="Carregando indicadores..." /> : null}

      {!loading && kpis && summary ? (
        <>
          <section className="dashboard-kpis" aria-label="Indicadores das etiquetas">
            <KpiCard title="Total de etiquetas" value={kpis.totalTags} icon="assets" />
            <KpiCard title="Conectadas" value={kpis.online} icon="live" />
            <KpiCard title="Sem conexão" value={kpis.offline} icon="risk" />
            <KpiCard title="Bateria baixa" value={kpis.lowBattery} icon="power" />
          </section>

          <section className="dashboard-detail">
            <LastSystemUpdate update={summary.lastUpdate} />
            <article className="card app-surface">
              <div className="card-body">
                <h2 className="h5 mb-3">Etiquetas offline por corredor</h2>
                {corridors.length ? (
                  <ul className="corridor-list">
                    {corridors.map((item) => (
                      <li key={item.corridor}>
                        <div className="corridor-label">
                          <span>{item.corridor}</span>
                          <strong>{item.offline}</strong>
                        </div>
                        <div className="corridor-track" aria-hidden="true">
                          <span style={{ width: `${(item.offline / largestOfflineCount) * 100}%` }} />
                        </div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-muted mb-0">Nenhum corredor com etiquetas offline no resumo.</p>
                )}
              </div>
            </article>
          </section>
        </>
      ) : null}
    </div>
  );
}

export default Dashboard;
