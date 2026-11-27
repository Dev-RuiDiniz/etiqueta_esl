import type { AlertItem } from '../../types/alerts';
import { formatDateTimeBR } from '../../utils/format';
import AlertPriorityBadge from './AlertPriorityBadge';
import AlertStatusBadge from './AlertStatusBadge';
import AlertTypeBadge from './AlertTypeBadge';

type AlertsTableProps = {
  alerts: AlertItem[];
  isResolvingById: Record<string, boolean>;
  onResolve: (alertId: string) => void;
  onViewTag: (tagId: string) => void;
};

function AlertsTable({ alerts, isResolvingById, onResolve, onViewTag }: AlertsTableProps) {
  return (
    <div className="card border-0 shadow-sm app-surface">
      <div className="table-responsive operational-table-frame">
        <table className="table table-hover align-middle mb-0 operational-table" role="table" aria-label="Incidentes">
          <thead role="rowgroup">
            <tr role="row">
              <th scope="col" role="columnheader">Data/hora</th>
              <th scope="col" role="columnheader">Tipo</th>
              <th scope="col" role="columnheader">Prioridade</th>
              <th scope="col" role="columnheader">Ativo ID</th>
              <th scope="col" role="columnheader">Produto</th>
              <th scope="col" role="columnheader">Localização</th>
              <th scope="col" role="columnheader">Status</th>
              <th scope="col" role="columnheader" className="text-end">
                Ações
              </th>
            </tr>
          </thead>
          <tbody role="rowgroup">
            {alerts.length === 0 ? (
              <tr role="row">
                <td role="cell" colSpan={8} className="record-title py-5 text-muted text-center">
                  Nenhum alerta encontrado
                </td>
              </tr>
            ) : (
              alerts.map((alert) => {
                const isResolving = Boolean(isResolvingById[alert.id]);

                return (
                  <tr role="row" key={alert.id} className={alert.status === 'OPEN' ? 'alerts-open-row' : undefined}>
                    <td role="cell" data-label="Data e hora">
                      <div>{formatDateTimeBR(alert.createdAt)}</div>
                      {alert.details ? <small className="text-muted">{alert.details}</small> : null}
                    </td>
                    <td role="cell" data-label="Tipo">
                      <AlertTypeBadge type={alert.type} />
                    </td>
                    <td role="cell" data-label="Prioridade">
                      <AlertPriorityBadge priority={alert.priority} />
                    </td>
                    <td role="cell" data-label="Etiqueta">{alert.tagId}</td>
                    <td role="cell" className="record-title">
                      <div>{alert.productName}</div>
                      <small className="text-muted">{alert.sku}</small>
                    </td>
                    <td role="cell" data-label="Localização" className="record-wide">{alert.location}</td>
                    <td role="cell" data-label="Status">
                      <AlertStatusBadge status={alert.status} />
                    </td>
                    <td role="cell" className="record-actions">
                      <div className="operational-actions">
                        {alert.status === 'OPEN' ? (
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-success"
                            onClick={() => onResolve(alert.id)}
                            disabled={isResolving}
                          >
                            {isResolving ? 'Resolvendo...' : 'Marcar como resolvido'}
                          </button>
                        ) : null}
                        <button type="button" className="btn btn-sm btn-outline-primary" onClick={() => onViewTag(alert.tagId)}>
                          Ver etiqueta
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default AlertsTable;
