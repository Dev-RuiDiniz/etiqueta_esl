import { adminGet, adminPatch, adminPost } from './esl/apiClient';

export type Store = { id: string; name: string; store_code: string; cnpj?: string | null; address?: string | null };
type StoreDetails = { name: string; cnpj: string; address: string };

const selectionKey = 'vhera-selected-store';

export async function listStores() {
  const result = await adminGet<{ enabled: boolean; stores: Store[] }>('/stores');
  return result.data;
}

export async function createStore(input: StoreDetails & { store_code: string }) {
  const result = await adminPost<Store, typeof input>('/stores', input);
  return result.data;
}

export async function updateStore(id: string, input: StoreDetails) {
  return (await adminPatch<Store, StoreDetails>(`/stores/${encodeURIComponent(id)}`, input)).data;
}

export function getPreferredStore() {
  return sessionStorage.getItem(selectionKey) ?? '';
}

export function switchStore(id: string) {
  sessionStorage.setItem(selectionKey, id);
  window.location.replace(window.location.pathname);
}
