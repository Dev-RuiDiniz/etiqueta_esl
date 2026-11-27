import { tagsMock } from './tags';
import type { EslProductListItem, EslStationTagOverview, EslStationsOverviewResponse } from '../types/esl';

export const demoProducts: EslProductListItem[] = tagsMock.map((tag) => ({
  product_code: tag.sku,
  product_name: tag.productName,
  price: tag.price,
  quantity: null,
  last_synced_at: tag.lastUpdate,
  sync_status: 'SYNCED'
}));

export const demoBindings = tagsMock.map((tag) => ({
  esl_code: tag.tagId,
  product_code: tag.sku,
  template_id: null,
  bound_at: tag.lastUpdate,
  updated_at: tag.lastUpdate,
  binding_status: 'BOUND'
}));

const stations = new Map<string, EslStationTagOverview[]>();
tagsMock.forEach((tag, index) => {
  const stationCode = tag.location.split(' > ')[0];
  const items = stations.get(stationCode) ?? [];
  items.push({
    esl_code: tag.tagId,
    display_name: tag.corridor,
    ap_code: stationCode,
    expected_ap_code: null,
    station_code: stationCode,
    esltype_code: 'ESL 2,9″',
    status: tag.status,
    battery: tag.battery,
    compatibility_known: false,
    registration_status: 'BOUND',
    binding: demoBindings[index],
    snapshot: null,
    compatible_templates: []
  });
  stations.set(stationCode, items);
});

const online = tagsMock.filter((tag) => tag.status === 'ONLINE').length;

export const demoStations: EslStationsOverviewResponse = {
  stations: [...stations].map(([station_code, tags]) => ({
    station_code,
    ap_code: station_code,
    total_tags: tags.length,
    online_tags: tags.filter((tag) => tag.status === 'ONLINE').length,
    offline_tags: tags.filter((tag) => tag.status === 'OFFLINE').length,
    tags
  })),
  totals: { stations: stations.size, tags: tagsMock.length, online, offline: tagsMock.length - online }
};
