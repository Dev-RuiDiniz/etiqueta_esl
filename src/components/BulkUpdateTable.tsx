import type { PriceUpdateItem } from '../types/updates';
import { formatCurrencyBRL } from '../utils/format';
import UpdateStatusBadge from './UpdateStatusBadge';

type BulkUpdateTableProps = {
  items: PriceUpdateItem[];
  isProcessing: boolean;
  onRetryItem: (itemId: string) => void;
};

function BulkUpdateTable({ items, isProcessing, onRetryItem }: BulkUpdateTableProps) {
  if (items.length === 0) {
    return <div className="app-alert app-alert--neutral mb-0">Nenhum item processado ainda.</div>;
  }

  return (
    <div className="card border-0 shadow-sm mt-4 app-surface">
      <div className="card-body">
        <div className="operational-toolbar mb-3">
          <h3 className="h6 mb-0">Itens processados</h3>
          {isProcessing ? (
            <div className="d-flex align-items-center gap-2 text-muted small">
              <div className="spinner-border spinner-border-sm" role="status" />
              <span>Processando confirmações...</span>
            </div>
          ) : null}
        </div>

        <div className="table-responsive operational-table-frame">
          <table className="table align-middle mb-0 operational-table" role="table" aria-label="Resultado dos envios em lote">
            <thead role="rowgroup">
              <tr role="row">
                <th scope="col" role="columnheader">Item</th>
                <th scope="col" role="columnheader">Novo preço</th>
                <th scope="col" role="columnheader">Status</th>
                <th scope="col" role="columnheader" className="text-end">
                  Ação
                </th>
              </tr>
            </thead>
            <tbody role="rowgroup">
              {items.map((item) => {
                const displayName = item.tagId ? `${item.tagId}${item.sku ? ` (${item.sku})` : ''}` : item.sku ?? item.id;

                return (
                  <tr role="row" key={item.id}>
                    <td role="cell" className="record-title">{displayName}</td>
                    <td role="cell" data-label="Novo preço" className="record-price">{formatCurrencyBRL(item.newPrice)}</td>
                    <td role="cell" data-label="Status">
                      <UpdateStatusBadge status={item.status} />
                      {item.errorMessage ? <div className="small text-danger mt-1">{item.errorMessage}</div> : null}
                    </td>
                    <td role="cell" data-label="Ação" className="record-actions">
                      {item.status === 'FAILED' ? (
                        <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onRetryItem(item.id)}>
                          Reenviar
                        </button>
                      ) : (
                        <span className="text-muted small">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default BulkUpdateTable;
