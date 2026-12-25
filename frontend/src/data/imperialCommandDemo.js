export const IMPERIAL_STATS = [
  { label: 'Total Spice Reserves', value: '8.2M tons', icon: 'resources' },
  { label: 'Total Spice Extracted', value: '5.9M tons', icon: 'operations' },
  { label: 'Available Spice Stock', value: '1.5M tons', icon: 'resources', tone: 'green' },
  { label: 'Reserved / Allocated', value: '0.8M tons', icon: 'schedule' },
];

export const SPICE_DISTRIBUTION = [
  { label: 'Extracted', value: 72, tone: 'extracted' },
  { label: 'Available', value: 18, tone: 'available' },
  { label: 'Reserved', value: 10, tone: 'reserved' },
];

export const SPICE_TREND = [
  { label: 'JUL', value: 62 },
  { label: 'AUG', value: 69 },
  { label: 'SEP', value: 65 },
  { label: 'OCT', value: 76 },
  { label: 'NOV', value: 82 },
  { label: 'DEC', value: 87 },
];

export const SPICE_EXPECTED_TREND = [
  { label: 'JUL', value: 68 },
  { label: 'AUG', value: 70 },
  { label: 'SEP', value: 73 },
  { label: 'OCT', value: 77 },
  { label: 'NOV', value: 84 },
  { label: 'DEC', value: 90 },
];

export const SPICE_SITE_STOCK = [
  { id: 'SP-742', site: 'Northern Dunes', available: 420, allocated: 380, total: 800, status: 'Active' },
  { id: 'SP-615', site: 'Eastern Basin', available: 340, allocated: 200, total: 540, status: 'Active' },
  { id: 'SP-510', site: 'Central Basin', available: 290, allocated: 120, total: 410, status: 'Watch' },
  { id: 'SP-118', site: 'Obsidian Shelf', available: 260, allocated: 80, total: 340, status: 'Active' },
  { id: 'SP-389', site: 'Southern Ridge', available: 190, allocated: 20, total: 210, status: 'Low' },
];

export const SPICE_STOCK_ALERTS = [
  { id: 'STK-01', title: 'Southern Ridge reserve below target', detail: '190K tons available · replenish review recommended', status: 'Low' },
  { id: 'STK-02', title: 'Central Basin supply under watch', detail: 'Demand trend is approaching local allocation capacity', status: 'Watch' },
  { id: 'STK-03', title: 'Northern Dunes distribution stable', detail: 'Active stock and allocations remain within demo thresholds', status: 'Stable' },
];
