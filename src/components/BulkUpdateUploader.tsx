import { useMemo, useState } from 'react';
import { simulateBulkItemAck, simulateBulkItemSend } from '../services/updatesService';
import type { PriceUpdateItem } from '../types/updates';
import { type ParsedCsvRow, parseCsvFile } from '../utils/csv';
import { formatCurrencyBRL } from '../utils/format';
import BulkUpdateTable from './BulkUpdateTable';


function BulkUpdateUploader() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [csvRows, setCsvRows] = useState<ParsedCsvRow[]>([]);
  const [isParsing, setIsParsing] = useState(false);
  const [parseError, setParseError] = useState<string | null>(null);

  const [processedItems, setProcessedItems] = useState<PriceUpdateItem[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const previewRows = useMemo(() => csvRows.slice(0, 10), [csvRows]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setSelectedFile(file);
    setCsvRows([]);
    setProcessedItems([]);
    setParseError(null);
  };

  const handleProcessFile = async () => {
    if (!selectedFile) {
      setParseError('Selecione um arquivo CSV antes de processar.');
      return;
    }

    setIsParsing(true);
    setParseError(null);

    try {
      const parsedRows = await parseCsvFile(selectedFile);

      if (parsedRows.length === 0) {
        setParseError('Não foi possível identificar linhas válidas no CSV.');
      }

      setCsvRows(parsedRows);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : 'Erro ao ler arquivo CSV.');
    } finally {
      setIsParsing(false);
    }
  };

  const updateItem = (itemId: string, updater: (item: PriceUpdateItem) => PriceUpdateItem) => {
    setProcessedItems((currentItems) => currentItems.map((item) => (item.id === itemId ? updater(item) : item)));
  };

  const runItemFlow = async (item: PriceUpdateItem) => {
    const sentItem = await simulateBulkItemSend(item);
    updateItem(item.id, () => sentItem);

    const ackItem = await simulateBulkItemAck(sentItem);
    updateItem(item.id, () => ackItem);
  };

  const handleSendUpdates = async () => {
    if (csvRows.length === 0) {
      return;
    }

    const initialItems: PriceUpdateItem[] = csvRows.map((row) => ({
      id: row.id,
      sku: row.sku,
      tagId: row.tagId,
      newPrice: row.newPrice,
      status: 'SENT'
    }));

    setProcessedItems(initialItems);
    setIsProcessing(true);

    try {
      await Promise.all(initialItems.map((item) => runItemFlow(item)));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleRetryItem = async (itemId: string) => {
    const failedItem = processedItems.find((item) => item.id === itemId);
    if (!failedItem) {
      return;
    }

    setIsProcessing(true);
    updateItem(itemId, (item) => ({ ...item, status: 'SENT', errorMessage: undefined }));

    try {
      await runItemFlow({ ...failedItem, status: 'SENT', errorMessage: undefined });
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="card border-0 shadow-sm app-surface">
      <div className="card-body">
        <h2 className="h5 mb-3">Atualização em lote</h2>

        <div className="row g-3 align-items-end operational-form">
          <div className="col-12 col-lg-8">
            <label htmlFor="bulk-csv" className="form-label">
              Arquivo CSV
            </label>
            <input id="bulk-csv" aria-describedby="bulk-csv-help" className="form-control" type="file" accept=".csv,text/csv" onChange={handleFileChange} />
            <div id="bulk-csv-help" className="form-text">Colunas em ordem: SKU, novo preço e código da etiqueta.</div>
          </div>
          <div className="col-12 col-lg-4 d-grid">
            <button type="button" className="btn btn-outline-primary" disabled={!selectedFile || isParsing} onClick={() => void handleProcessFile()}>
              {isParsing ? (
                <>
                  <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true" />
                  Processando...
                </>
              ) : (
                'Processar arquivo'
              )}
            </button>
          </div>
        </div>

        {selectedFile ? (
          <div className="app-alert app-alert--neutral mt-3" role="status">
            Arquivo selecionado: <strong>{selectedFile.name}</strong> ({(selectedFile.size / 1024).toFixed(1)} KB)
          </div>
        ) : null}

        {parseError ? (
          <div className="app-alert app-alert--danger" role="alert">
            {parseError}
          </div>
        ) : null}

        {csvRows.length > 0 ? (
          <>
            <div className="table-responsive operational-table-frame mt-3">
              <table className="table table-hover align-middle operational-table mb-0" role="table" aria-label="Prévia do arquivo CSV">
                <thead role="rowgroup">
                  <tr role="row">
                    <th scope="col" role="columnheader">SKU</th>
                    <th scope="col" role="columnheader">Etiqueta</th>
                    <th scope="col" role="columnheader">Novo preço</th>
                  </tr>
                </thead>
                <tbody role="rowgroup">
                  {previewRows.map((row) => (
                    <tr role="row" key={row.id}>
                      <td role="cell" data-label="SKU">{row.sku ?? '—'}</td>
                      <td role="cell" data-label="Etiqueta">{row.tagId ?? '—'}</td>
                      <td role="cell" data-label="Novo preço" className="record-price">{formatCurrencyBRL(row.newPrice)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="operational-toolbar operational-submit mt-3">
              <small className="text-muted">
                Prévia exibindo {previewRows.length} de {csvRows.length} linha(s).
              </small>
              <button type="button" className="btn btn-primary" disabled={isProcessing} onClick={() => void handleSendUpdates()}>
                Enviar atualizações
              </button>
            </div>
          </>
        ) : (
          <div className="app-alert app-alert--neutral mt-3 mb-0">Nenhum item carregado para atualização em lote.</div>
        )}

        {processedItems.length > 0 ? (
          <BulkUpdateTable items={processedItems} isProcessing={isProcessing} onRetryItem={(itemId) => void handleRetryItem(itemId)} />
        ) : null}
      </div>
    </div>
  );
}

export default BulkUpdateUploader;
