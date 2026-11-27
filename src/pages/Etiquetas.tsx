import { Fragment, useEffect, useMemo, useState } from 'react';
import EmptyState from '../components/common/EmptyState';
import ErrorState from '../components/common/ErrorState';
import LoadingState from '../components/common/LoadingState';
import {
  createEmptyTemplatePayloadForm,
  productToTemplatePayload,
  resolveTemplateFieldProfile,
  templateFieldDefinitions,
  type TemplatePayloadForm
} from '../config/templateFields';
import useAsync from '../hooks/useAsync';
import { useSearchParams } from '../lib/router';
import { demoProducts, demoStations } from '../mocks/esl';
import { API_MODE } from '../services/api';
import {
  bindCatalogItem,
  createCatalogItem,
  getStationsOverview,
  importCatalogFromVendor,
  searchCatalogItem,
  unbindCatalogItem
} from '../services/esl/catalogService';
import { listProducts } from '../services/esl/productService';
import { directUpdate, triggerRefresh } from '../services/esl/refreshService';
import type { EslProductListItem, EslStationOverview, EslStationTagOverview } from '../types/esl';
import { formatCurrencyBRL, formatDateTimeBR } from '../utils/format';

type FlashMessage = {
  ok: boolean;
  text: string;
};

const emptyCreateForm = {
  esl_code: '',
  display_name: '',
  expected_ap_code: ''
};

function parseOptionalNumber(value: string) {
  if (!value.trim()) {
    return undefined;
  }

  const normalized = Number(value.replace(',', '.'));
  return Number.isFinite(normalized) ? normalized : undefined;
}

function buildDirectProductPayload(
  product: EslProductListItem,
  payloadForm: TemplatePayloadForm,
  templateProfile: ReturnType<typeof resolveTemplateFieldProfile>
) {
  const extendRaw = payloadForm.extend.trim();
  const extendEntries: Record<string, string | number | boolean> = {};

  if (extendRaw) {
    const parsed = JSON.parse(extendRaw);

    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('O campo extend deve ser um JSON de objeto. Ex: {"origem":"ilha"}');
    }

    Object.assign(extendEntries, parsed as Record<string, string | number | boolean>);
  }

  const resolvedProductCode = payloadForm.product_code.trim() || product.product_code;
  const resolvedProductName = payloadForm.product_name.trim() || product.product_name;
  const resolvedPrice = parseOptionalNumber(payloadForm.price) ?? product.price;
  const resolvedQuantity = parseOptionalNumber(payloadForm.quantity) ?? product.quantity ?? undefined;

  for (const [fieldKey, aliases] of Object.entries(templateProfile.extendBindings ?? {})) {
    const typedFieldKey = fieldKey as keyof TemplatePayloadForm;
    let value: string | number | boolean | undefined;

    if (typedFieldKey === 'product_code') value = resolvedProductCode;
    else if (typedFieldKey === 'product_name') value = resolvedProductName;
    else if (typedFieldKey === 'price') value = resolvedPrice;
    else if (typedFieldKey === 'quantity') value = resolvedQuantity;
    else value = payloadForm[typedFieldKey];

    if (value === undefined || value === null || value === '') {
      continue;
    }

    for (const alias of aliases ?? []) {
      extendEntries[alias] = value;
    }
  }

  return {
    product_code: resolvedProductCode,
    product_name: resolvedProductName,
    price: resolvedPrice,
    quantity: resolvedQuantity,
    unit: payloadForm.unit.trim() || undefined,
    vip_price: parseOptionalNumber(payloadForm.vip_price),
    origin_price: parseOptionalNumber(payloadForm.origin_price),
    promotion: payloadForm.promotion.trim() || undefined,
    spec: payloadForm.spec.trim() || undefined,
    grade: payloadForm.grade.trim() || undefined,
    origin: payloadForm.origin.trim() || undefined,
    manufacturer: payloadForm.manufacturer.trim() || undefined,
    qrcode: payloadForm.qrcode.trim() || undefined,
    f1: payloadForm.f1.trim() || undefined,
    f2: payloadForm.f2.trim() || undefined,
    f3: payloadForm.f3.trim() || undefined,
    f4: payloadForm.f4.trim() || undefined,
    f5: payloadForm.f5.trim() || undefined,
    f6: payloadForm.f6.trim() || undefined,
    f7: payloadForm.f7.trim() || undefined,
    f8: payloadForm.f8.trim() || undefined,
    f9: payloadForm.f9.trim() || undefined,
    f10: payloadForm.f10.trim() || undefined,
    f11: payloadForm.f11.trim() || undefined,
    f12: payloadForm.f12.trim() || undefined,
    f13: payloadForm.f13.trim() || undefined,
    f14: payloadForm.f14.trim() || undefined,
    f15: payloadForm.f15.trim() || undefined,
    f16: payloadForm.f16.trim() || undefined,
    extend: Object.keys(extendEntries).length > 0 ? extendEntries : undefined
  };
}

function formatDateTime(value: string | null | undefined) {
  if (!value) {
    return '—';
  }

  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    return value;
  }

  return formatDateTimeBR(parsed.toISOString());
}

function formatBattery(item: EslStationTagOverview) {
  if (item.battery == null || Number.isNaN(item.battery)) {
    return '—';
  }

  return item.snapshot?.battery_percent != null ? `${item.battery}%` : String(item.battery);
}

function statusBadgeClass(item: EslStationTagOverview) {
  if (item.status === 'ONLINE') {
    return 'bg-success';
  }

  if (item.status === 'OFFLINE') {
    return 'bg-danger';
  }

  return 'bg-secondary';
}

function registrationBadgeClass(status: EslStationTagOverview['registration_status']) {
  if (status === 'BOUND') {
    return 'bg-primary';
  }

  if (status === 'REGISTERED') {
    return 'bg-success';
  }

  if (status === 'PENDING_DISCOVERY') {
    return 'bg-warning text-dark';
  }

  return 'bg-secondary';
}

function registrationLabel(status: EslStationTagOverview['registration_status']) {
  if (status === 'PENDING_DISCOVERY') {
    return 'Pendente';
  }

  if (status === 'REGISTERED') {
    return 'Registrada';
  }

  if (status === 'BOUND') {
    return 'Vinculada';
  }

  return status;
}

function stationLabel(stationCode: string) {
  return stationCode === 'UNASSIGNED' ? 'Sem base station' : stationCode;
}

function Etiquetas() {
  const [searchParams] = useSearchParams();
  const linkedTag = searchParams.get('tagId');
  const {
    data: overviewData,
    loading,
    error,
    run: reloadOverview
  } = useAsync(async () => {
    if (API_MODE === 'mock') return demoStations;
    const result = await getStationsOverview();
    return result.data;
  }, []);

  const { data: productsData, run: reloadProducts } = useAsync(async () => {
    if (API_MODE === 'mock') return demoProducts;
    const result = await listProducts(1, 200);
    return result.data?.products ?? [];
  }, []);

  const stations = useMemo(() => overviewData?.stations ?? [], [overviewData]);
  const totals = overviewData?.totals ?? { stations: 0, tags: 0, online: 0, offline: 0 };
  const products = useMemo<EslProductListItem[]>(() => productsData ?? [], [productsData]);

  const [selectedStationCode, setSelectedStationCode] = useState('');
  const [query, setQuery] = useState(linkedTag ?? '');
  const [statusFilter, setStatusFilter] = useState('');
  const [createForm, setCreateForm] = useState(emptyCreateForm);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [importing, setImporting] = useState(false);
  const [flash, setFlash] = useState<FlashMessage | null>(null);
  const [activeTagCode, setActiveTagCode] = useState('');
  const [bindForm, setBindForm] = useState<{ product_code: string; template_id: string }>({ product_code: '', template_id: '' });
  const [templatePayloadForm, setTemplatePayloadForm] = useState<TemplatePayloadForm>(createEmptyTemplatePayloadForm());
  const [rowBusyCode, setRowBusyCode] = useState('');

  useEffect(() => {
    if (stations.length === 0) {
      setSelectedStationCode('');
      return;
    }

    if (!selectedStationCode || !stations.some((station) => station.station_code === selectedStationCode)) {
      setSelectedStationCode(stations[0].station_code);
    }
  }, [selectedStationCode, stations]);

  useEffect(() => {
    setQuery(linkedTag ?? '');
    setStatusFilter('');
  }, [linkedTag]);

  useEffect(() => {
    if (!linkedTag) return;
    const matchingStation = stations.find((station) => station.tags.some((tag) => tag.esl_code === linkedTag));
    if (matchingStation) setSelectedStationCode(matchingStation.station_code);
  }, [linkedTag, stations]);

  const activeStation = useMemo<EslStationOverview | null>(() => {
    if (stations.length === 0) {
      return null;
    }

    return stations.find((station) => station.station_code === selectedStationCode) ?? stations[0];
  }, [selectedStationCode, stations]);

  const activeTags = activeStation?.tags ?? [];

  const productByCode = useMemo(() => new Map(products.map((product) => [product.product_code, product])), [products]);
  const activeTag = activeTags.find((tag) => tag.esl_code === activeTagCode) ?? null;
  const normalizedQuery = query.trim().toLocaleLowerCase('pt-BR');
  const visibleTags = activeTags.filter((tag) => {
    const productCode = tag.binding?.product_code ?? '';
    return (!statusFilter || tag.status === statusFilter) &&
      [tag.esl_code, tag.display_name, productCode, productByCode.get(productCode)?.product_name].some(
        (value) => value?.toLocaleLowerCase('pt-BR').includes(normalizedQuery)
      );
  });
  const selectedTemplate = useMemo(
    () => activeTag?.compatible_templates.find((template) => String(template.id) === bindForm.template_id) ?? null,
    [activeTag, bindForm.template_id]
  );
  const templateProfile = useMemo(() => resolveTemplateFieldProfile(selectedTemplate), [selectedTemplate]);

  const openControls = (tag: EslStationTagOverview) => {
    setActiveTagCode(activeTagCode === tag.esl_code ? '' : tag.esl_code);
    const selectedProduct = productByCode.get(tag.binding?.product_code ?? '');
    setBindForm({
      product_code: tag.binding?.product_code ?? '',
      template_id: tag.binding?.template_id != null ? String(tag.binding.template_id) : ''
    });
    setTemplatePayloadForm(productToTemplatePayload(selectedProduct));
  };

  const reloadAll = async () => {
    await Promise.all([reloadOverview(), reloadProducts()]);
  };

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!createForm.esl_code.trim()) {
      setFlash({ ok: false, text: 'Informe o código da etiqueta.' });
      return;
    }

    setCreateSubmitting(true);
    setFlash(null);
    try {
      await createCatalogItem({
        esl_code: createForm.esl_code.trim(),
        display_name: createForm.display_name.trim() || undefined,
        expected_ap_code: createForm.expected_ap_code.trim() || undefined
      });
      setCreateForm(emptyCreateForm);
      setFlash({ ok: true, text: 'Etiqueta cadastrada localmente e marcada como pendente de descoberta.' });
      await reloadOverview();
    } catch (err) {
      setFlash({ ok: false, text: err instanceof Error ? err.message : 'Falha ao cadastrar etiqueta.' });
    } finally {
      setCreateSubmitting(false);
    }
  };

  const handleImport = async () => {
    setImporting(true);
    setFlash(null);
    try {
      const result = await importCatalogFromVendor(100);
      setFlash({
        ok: true,
        text: `Importação concluída. ${result.data?.imported_count ?? 0} etiqueta(s) reconciliada(s).`
      });
      await reloadOverview();
    } catch (err) {
      setFlash({ ok: false, text: err instanceof Error ? err.message : 'Falha ao importar etiquetas.' });
    } finally {
      setImporting(false);
    }
  };

  const handleBind = async (tag: EslStationTagOverview) => {
    if (!bindForm.product_code) {
      setFlash({ ok: false, text: 'Selecione um produto para vincular.' });
      return;
    }

    setRowBusyCode(tag.esl_code);
    setFlash(null);
    try {
      await bindCatalogItem(tag.esl_code, {
        product_code: bindForm.product_code,
        template_id: bindForm.template_id ? Number(bindForm.template_id) : null
      });
      setFlash({ ok: true, text: `Produto vinculado à etiqueta ${tag.esl_code}.` });
      setActiveTagCode('');
      await reloadOverview();
    } catch (err) {
      setFlash({ ok: false, text: err instanceof Error ? err.message : 'Falha ao vincular produto.' });
    } finally {
      setRowBusyCode('');
    }
  };

  const handleDirectUpdate = async (tag: EslStationTagOverview) => {
    if (!bindForm.product_code) {
      setFlash({ ok: false, text: 'Selecione um produto antes de enviar atualização direta.' });
      return;
    }

    const product = productByCode.get(bindForm.product_code);
    if (!product) {
      setFlash({ ok: false, text: 'Produto selecionado não está disponível no catálogo local.' });
      return;
    }

    setRowBusyCode(tag.esl_code);
    setFlash(null);
    try {
      await directUpdate([
        {
          esl_code: tag.esl_code,
          template_id: bindForm.template_id ? Number(bindForm.template_id) : undefined,
          product: buildDirectProductPayload(product, templatePayloadForm, templateProfile)
        }
      ]);
      setFlash({ ok: true, text: `Template aplicado na etiqueta ${tag.esl_code} com os campos preenchidos.` });
      await reloadOverview();
    } catch (err) {
      setFlash({ ok: false, text: err instanceof Error ? err.message : 'Falha ao enviar atualização direta.' });
    } finally {
      setRowBusyCode('');
    }
  };

  const handleUnbind = async (tag: EslStationTagOverview) => {
    setRowBusyCode(tag.esl_code);
    setFlash(null);
    try {
      await unbindCatalogItem(tag.esl_code);
      setFlash({ ok: true, text: `Vínculo removido da etiqueta ${tag.esl_code}.` });
      await reloadOverview();
    } catch (err) {
      setFlash({ ok: false, text: err instanceof Error ? err.message : 'Falha ao desvincular etiqueta.' });
    } finally {
      setRowBusyCode('');
    }
  };

  const handleSearch = async (tag: EslStationTagOverview) => {
    setRowBusyCode(tag.esl_code);
    setFlash(null);
    try {
      await searchCatalogItem(tag.esl_code);
      setFlash({ ok: true, text: `Comando de LED enviado para ${tag.esl_code}.` });
    } catch (err) {
      setFlash({ ok: false, text: err instanceof Error ? err.message : 'Falha ao localizar etiqueta.' });
    } finally {
      setRowBusyCode('');
    }
  };

  const handleRefresh = async (tag: EslStationTagOverview) => {
    setRowBusyCode(tag.esl_code);
    setFlash(null);
    try {
      await triggerRefresh({ esl_codes: [tag.esl_code] });
      setFlash({ ok: true, text: `Refresh disparado para ${tag.esl_code}.` });
    } catch (err) {
      setFlash({ ok: false, text: err instanceof Error ? err.message : 'Falha ao disparar refresh.' });
    } finally {
      setRowBusyCode('');
    }
  };

  return (
    <div className="container-fluid px-0 operational-page">
      <header className="page-header mb-4">
        <h1 className="h3 mb-1">Rede de etiquetas</h1>
        <p className="text-muted mb-0">Encontre etiquetas por central, acompanhe o status e gerencie vínculos com produtos.</p>
      </header>

      {API_MODE === 'mock' ? <p className="demo-note">Etiquetas de exemplo. Comandos de equipamento ficam disponíveis no modo real.</p> : null}

      <div className="row g-3 mb-4">
        <div className="col-12 col-xl-4">
          <details className="card app-surface operational-disclosure">
            <summary>Cadastrar etiqueta</summary>
            <div className="card-body">
              <form className="operational-form" onSubmit={(event) => void handleCreate(event)}>
                <div className="mb-3">
                  <label htmlFor="catalog-esl-code" className="form-label">Código do ativo</label>
                  <input
                    id="catalog-esl-code"
                    className="form-control"
                    value={createForm.esl_code}
                    onChange={(event) => setCreateForm((current) => ({ ...current, esl_code: event.target.value }))}
                    placeholder="Ex: 1437a0a0"
                    required
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="catalog-display-name" className="form-label">Nome local</label>
                  <input
                    id="catalog-display-name"
                    className="form-control"
                    value={createForm.display_name}
                    onChange={(event) => setCreateForm((current) => ({ ...current, display_name: event.target.value }))}
                    placeholder="Ex: Gôndola 2 ponta"
                  />
                </div>
                <div className="mb-3">
                  <label htmlFor="catalog-expected-ap-code" className="form-label">Base station esperada</label>
                  <input
                    id="catalog-expected-ap-code"
                    className="form-control"
                    value={createForm.expected_ap_code}
                    onChange={(event) => setCreateForm((current) => ({ ...current, expected_ap_code: event.target.value }))}
                    placeholder="Ex: 40:d6:3c:2d:22:07"
                  />
                  <div className="form-text">Opcional. Referência usada até a descoberta real pela infraestrutura do fornecedor.</div>
                </div>
                <button type="submit" className="btn btn-primary w-100" disabled={createSubmitting || API_MODE === 'mock'}>
                  {createSubmitting ? 'Salvando...' : 'Cadastrar etiqueta'}
                </button>
              </form>
            </div>
          </details>
        </div>

        <div className="col-12 col-xl-4">
          <details className="card app-surface operational-disclosure">
            <summary>Descoberta por estação</summary>
            <div className="card-body d-flex flex-column">
              <p className="text-muted mb-4">
                Busca etiquetas no fornecedor, agrupa por central e atualiza os cadastros pendentes.
              </p>
              <button type="button" className="btn btn-outline-primary mt-auto" onClick={() => void handleImport()} disabled={importing || API_MODE === 'mock'}>
                {importing ? 'Importando...' : 'Importar etiquetas'}
              </button>
            </div>
          </details>
        </div>

        <div className="col-12 col-xl-4">
          <details className="card app-surface operational-disclosure">
            <summary>Resumo geral</summary>
            <div className="card-body">
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted">Centrais visíveis</span>
                <strong>{totals.stations}</strong>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted">Etiquetas mapeadas</span>
                <strong>{totals.tags}</strong>
              </div>
              <div className="d-flex justify-content-between py-2 border-bottom">
                <span className="text-muted">Online</span>
                <strong>{totals.online}</strong>
              </div>
              <div className="d-flex justify-content-between py-2">
                <span className="text-muted">Offline</span>
                <strong>{totals.offline}</strong>
              </div>
              <button type="button" className="btn btn-outline-secondary w-100 mt-3" onClick={() => void reloadAll()}>
                Atualizar visão operacional
              </button>
            </div>
          </details>
        </div>
      </div>

      {flash ? (
        <div className={`${flash.ok ? 'app-alert app-alert--success' : 'app-alert app-alert--danger'}`} role="alert">
          {flash.text}
        </div>
      ) : null}

      {error ? (
        <ErrorState
          title="Não foi possível carregar as base stations"
          message="Verifique a conexão com o BFF e tente novamente."
          onRetry={() => void reloadAll()}
        />
      ) : loading ? (
        <LoadingState variant="skeleton" lines={10} />
      ) : stations.length === 0 ? (
        <EmptyState
          title="Nenhuma base station visível"
          description="Importe ativos do vendor para descobrir `ap_code` e montar a visão operacional da rede Vhera Tag."
          action={
            <button className="btn btn-outline-primary" type="button" onClick={() => void handleImport()}>
              Importar do vendor
            </button>
          }
        />
      ) : (
        <>
          <div className="card border-0 shadow-sm mb-4 app-surface">
            <div className="card-body">
              <div className="operational-filters">
                <div>
                  <label className="form-label" htmlFor="station-filter">Central</label>
                  <select id="station-filter" className="form-select" value={activeStation?.station_code ?? ''} onChange={(event) => setSelectedStationCode(event.target.value)}>
                    {stations.map((station) => (
                      <option key={station.station_code} value={station.station_code}>{stationLabel(station.station_code)} ({station.total_tags})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="form-label" htmlFor="tag-query">Buscar etiqueta ou produto</label>
                  <input id="tag-query" type="search" className="form-control" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Código ou nome" />
                </div>
                <div>
                  <label className="form-label" htmlFor="tag-status">Conectividade</label>
                  <select id="tag-status" className="form-select" value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)}>
                    <option value="">Todos os estados</option>
                    <option value="ONLINE">Online</option>
                    <option value="OFFLINE">Offline</option>
                    <option value="UNKNOWN">Desconhecida</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {activeStation ? (
            <>
              <details className="card mb-4 app-surface operational-disclosure">
                <summary>Resumo da central</summary>
                <div className="card-body">
              <div className="row g-3">
                <div className="col-12 col-lg-4">
                  <div className="card border-0 shadow-sm h-100 app-surface">
                    <div className="card-body">
                      <h2 className="h5 mb-3">Central selecionada</h2>
                      <div className="fs-5 fw-semibold">{stationLabel(activeStation.station_code)}</div>
                      <p className="text-muted mb-3">
                        {activeStation.station_code === 'UNASSIGNED'
                          ? 'Etiquetas sem associação conhecida a uma base station.'
                          : 'Identificador informado pelo fornecedor.'}
                      </p>
                      <div className="d-flex justify-content-between py-2 border-bottom">
                        <span className="text-muted">Etiquetas</span>
                        <strong>{activeStation.total_tags}</strong>
                      </div>
                      <div className="d-flex justify-content-between py-2 border-bottom">
                        <span className="text-muted">Online</span>
                        <strong>{activeStation.online_tags}</strong>
                      </div>
                      <div className="d-flex justify-content-between py-2">
                        <span className="text-muted">Offline</span>
                        <strong>{activeStation.offline_tags}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="col-12 col-lg-8">
                  <div className="card border-0 shadow-sm h-100 app-surface">
                    <div className="card-body">
                      <h2 className="h5 mb-3">Capacidade de operação</h2>
                      <div className="row g-3">
                        <div className="col-12 col-md-6">
                          <div className="border rounded p-3 h-100">
                            <div className="text-muted small mb-1">Produtos disponíveis</div>
                            <div className="fw-semibold">{products.length}</div>
                            <div className="small text-muted mt-2">Catálogo global usado para bind e atualização direta.</div>
                          </div>
                        </div>
                        <div className="col-12 col-md-6">
                          <div className="border rounded p-3 h-100">
                            <div className="text-muted small mb-1">Templates compatíveis</div>
                            <div className="fw-semibold">
                              {activeTags.reduce((total, tag) => total + tag.compatible_templates.length, 0)}
                            </div>
                            <div className="small text-muted mt-2">Total de opções disponíveis nas etiquetas desta central.</div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

                </div>
              </details>

              <div className="card border-0 shadow-sm app-surface">
                <div className="card-body">
                  <div className="operational-toolbar mb-3">
                    <h2 className="h5 mb-0">Etiquetas da central ({visibleTags.length} de {activeTags.length})</h2>
                    <button type="button" className="btn btn-outline-secondary btn-sm" onClick={() => void reloadOverview()}>
                      Recarregar
                    </button>
                  </div>

                  {activeTags.length === 0 ? (
                    <EmptyState
                      title="Nenhuma etiqueta nesta station"
                      description="A station está visível, mas ainda não há etiquetas reconciliadas nela."
                    />
                  ) : visibleTags.length === 0 ? (
                    <p className="text-muted mb-0" role="status">Nenhuma etiqueta corresponde aos filtros desta central.</p>
                  ) : (
                    <div className="table-responsive operational-table-frame" tabIndex={0} role="region" aria-label="Lista com rolagem de etiquetas">
                      <table className="table table-hover align-middle operational-table labels-table mb-0" role="table" aria-label="Etiquetas da central">
                        <thead role="rowgroup">
                          <tr role="row">
                            <th scope="col" role="columnheader">Ativo</th>
                            <th scope="col" role="columnheader">Registro</th>
                            <th scope="col" role="columnheader">Status</th>
                            <th scope="col" role="columnheader">Bateria</th>
                            <th scope="col" role="columnheader">Produto atual</th>
                            <th scope="col" role="columnheader">Template atual</th>
                            <th scope="col" role="columnheader">Tipo</th>
                            <th scope="col" role="columnheader">Última leitura</th>
                            <th scope="col" role="columnheader">Ações</th>
                          </tr>
                        </thead>
                        <tbody role="rowgroup">
                          {visibleTags.map((tag) => (
                            <Fragment key={tag.esl_code}>
                            <tr role="row">
                              <td role="cell" data-label="Etiqueta" className="record-title">
                                <div className="fw-semibold"><code>{tag.esl_code}</code></div>
                                <small className="text-muted">{tag.display_name ?? 'Sem nome local'}</small>
                                {tag.expected_ap_code && !tag.ap_code ? (
                                  <div className="small text-muted mt-1">Base esperada: {tag.expected_ap_code}</div>
                                ) : null}
                              </td>
                              <td role="cell" data-label="Registro">
                                <span className={`badge ${registrationBadgeClass(tag.registration_status)}`}>{registrationLabel(tag.registration_status)}</span>
                              </td>
                              <td role="cell" data-label="Status">
                                <span className={`badge ${statusBadgeClass(tag)}`}>{tag.status}</span>
                              </td>
                              <td role="cell" data-label="Bateria">{formatBattery(tag)}</td>
                              <td role="cell" data-label="Produto atual">
                                {tag.binding ? (
                                  <>
                                    <div className="fw-semibold">{tag.binding.product_code}</div>
                                    {productByCode.get(tag.binding.product_code) ? (
                                      <small className="text-muted">
                                        {formatCurrencyBRL(productByCode.get(tag.binding.product_code)!.price)}
                                      </small>
                                    ) : null}
                                  </>
                                ) : (
                                  <span className="text-muted">Sem vínculo</span>
                                )}
                              </td>
                              <td role="cell" data-label="Modelo">{tag.binding?.template_id ?? '—'}</td>
                              <td role="cell" data-label="Tipo">
                                <div>{tag.esltype_code ?? 'Tipo desconhecido'}</div>
                                <small className="text-muted">{tag.compatibility_known ? `${tag.compatible_templates.length} template(s)` : 'Compatibilidade desconhecida'}</small>
                              </td>
                              <td role="cell" data-label="Última leitura">{formatDateTime(tag.snapshot?.seen_at ?? tag.snapshot?.updated_at ?? tag.snapshot?.created_at)}</td>
                              <td role="cell" data-label="Ações" className="record-actions">
                                <div className="operational-actions">
                                  <button type="button" className="btn btn-sm btn-outline-primary" aria-expanded={activeTagCode === tag.esl_code} onClick={() => openControls(tag)}>
                                    {activeTagCode === tag.esl_code ? 'Fechar controles' : 'Controlar'}
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-dark"
                                    onClick={() => void handleSearch(tag)}
                                    disabled={API_MODE === 'mock' || rowBusyCode === tag.esl_code || tag.registration_status === 'PENDING_DISCOVERY'}
                                  >
                                    Localizar
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-secondary"
                                    onClick={() => void handleRefresh(tag)}
                                    disabled={API_MODE === 'mock' || rowBusyCode === tag.esl_code || tag.registration_status === 'PENDING_DISCOVERY'}
                                  >
                                    Atualizar
                                  </button>
                                  <button
                                    type="button"
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() => void handleUnbind(tag)}
                                    disabled={API_MODE === 'mock' || !tag.binding || rowBusyCode === tag.esl_code || tag.registration_status === 'PENDING_DISCOVERY'}
                                  >
                                    Desvincular
                                  </button>
                                </div>

                              </td>
                            </tr>
                                {activeTagCode === tag.esl_code ? (
                                  <tr role="row" className="record-panel">
                                    <td role="cell" colSpan={9}>
                                  <div className="table-inline-panel rounded p-3">
                                    {tag.registration_status === 'PENDING_DISCOVERY' ? (
                                      <div className="app-alert app-alert--warning py-2 mb-3" role="alert">
                                        Ativo cadastrado localmente. Aguarde descoberta real no vendor/base station para habilitar bind, LED e refresh.
                                      </div>
                                    ) : null}
                                    <div className="row g-2">
                                      <div className="col-12 col-lg-6">
                                        <label className="form-label" htmlFor="tag-bind-product">Produto</label>
                                        <select
                                          className="form-select"
                                          id="tag-bind-product" value={bindForm.product_code}
                                          onChange={(event) => {
                                            const selectedCode = event.target.value;
                                            setBindForm((current) => ({ ...current, product_code: selectedCode }));
                                            setTemplatePayloadForm(productToTemplatePayload(productByCode.get(selectedCode)));
                                          }}
                                        >
                                          <option value="">Selecione um produto</option>
                                          {products.map((product) => (
                                            <option key={product.product_code} value={product.product_code}>
                                              {product.product_code} - {product.product_name}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                      <div className="col-12 col-lg-6">
                                        <label className="form-label" htmlFor="tag-bind-template">Modelo compatível</label>
                                        <select
                                          className="form-select"
                                          id="tag-bind-template" value={bindForm.template_id}
                                          onChange={(event) => setBindForm((current) => ({ ...current, template_id: event.target.value }))}
                                          disabled={tag.compatible_templates.length === 0}
                                        >
                                          <option value="">
                                            {tag.compatibility_known ? 'Sem template fixo' : 'Compatibilidade desconhecida'}
                                          </option>
                                          {tag.compatible_templates.map((template) => (
                                            <option key={template.id} value={String(template.id)}>
                                              {template.id} - {template.esltemplate_name ?? 'Sem nome'}
                                            </option>
                                          ))}
                                        </select>
                                      </div>
                                    </div>

                                    {bindForm.product_code ? (
                                      <div className="small text-muted mt-3">
                                        Produto selecionado: {productByCode.get(bindForm.product_code)?.product_name ?? bindForm.product_code}
                                      </div>
                                    ) : null}

                                    {bindForm.template_id ? (
                                      <div className="mt-3 border rounded p-3 bg-white">
                                        <div className="d-flex justify-content-between align-items-start gap-3 mb-2">
                                          <div>
                                            <div className="fw-semibold">{templateProfile.title}</div>
                                            <div className="small text-muted">
                                              {templateProfile.description}
                                            </div>
                                          </div>
                                          <span className="badge bg-light text-dark border">
                                            Template {bindForm.template_id}
                                          </span>
                                        </div>

                                        <div className="row g-2">
                                          {templateFieldDefinitions
                                            .filter((field) => templateProfile.fields.includes(field.key))
                                            .map((field) => (
                                            <div key={field.key} className="col-12 col-md-6 col-xl-4">
                                              <label className="form-label small" htmlFor={`tag-field-${field.key}`}>{templateProfile.fieldLabels?.[field.key] ?? field.label}</label>
                                              <input
                                                className="form-control form-control-sm"
                                                inputMode={field.type === 'number' ? 'decimal' : undefined}
                                                id={`tag-field-${field.key}`} value={templatePayloadForm[field.key]}
                                                onChange={(event) =>
                                                  setTemplatePayloadForm((current) => ({
                                                    ...current,
                                                    [field.key]: event.target.value
                                                  }))
                                                }
                                                placeholder={field.placeholder}
                                              />
                                            </div>
                                          ))}
                                          {templateProfile.allowExtend ? (
                                            <div className="col-12">
                                              <label className="form-label small" htmlFor="tag-field-extend">Extend (JSON opcional)</label>
                                              <textarea
                                                className="form-control form-control-sm"
                                                rows={3}
                                                id="tag-field-extend" value={templatePayloadForm.extend}
                                                onChange={(event) =>
                                                  setTemplatePayloadForm((current) => ({
                                                    ...current,
                                                    extend: event.target.value
                                                  }))
                                                }
                                                placeholder='Ex: {"origem":"ilha","campanha":"Páscoa"}'
                                              />
                                            </div>
                                          ) : null}
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="small text-muted mt-3">
                                        Selecione um template para visualizar e preencher os campos que serão enviados na atualização direta.
                                      </div>
                                    )}

                                    <div className="d-flex flex-wrap gap-2 mt-3">
                                      <button
                                        type="button"
                                        className="btn btn-primary btn-sm"
                                        onClick={() => void handleBind(tag)}
                                        disabled={API_MODE === 'mock' || rowBusyCode === tag.esl_code || tag.registration_status === 'PENDING_DISCOVERY'}
                                      >
                                        Vincular produto
                                      </button>
                                      <button
                                        type="button"
                                        className="btn btn-outline-primary btn-sm"
                                        onClick={() => void handleDirectUpdate(tag)}
                                        disabled={API_MODE === 'mock' || rowBusyCode === tag.esl_code || tag.registration_status === 'PENDING_DISCOVERY' || !bindForm.template_id}
                                      >
                                        Aplicar template
                                      </button>
                                    </div>
                                  </div>
                                    </td>
                                  </tr>
                                ) : null}
                            </Fragment>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : null}
        </>
      )}
    </div>
  );
}

export default Etiquetas;
