export const WATER_RESERVE_INITIAL = {
  total: 12400,
  available: 4680,
  reserved: 7720,
  consumedToday: 1840,
  dailyRate: 1840,
  warningThreshold: 5000,
};

export const WATER_SITE_ALLOCATIONS = [
  { id: 'WAL-031', site: 'SP-742 · Northern Dunes', allocated: 2600, consumed: 1480, status: 'Active' },
  { id: 'WAL-032', site: 'SP-615 · Eastern Basin', allocated: 1900, consumed: 1320, status: 'Active' },
  { id: 'WAL-033', site: 'SP-510 · Central Basin', allocated: 1700, consumed: 1120, status: 'Active' },
  { id: 'WAL-034', site: 'SP-118 · Obsidian Shelf', allocated: 1000, consumed: 520, status: 'Active' },
  { id: 'WAL-035', site: 'SP-389 · Southern Ridge', allocated: 520, consumed: 160, status: 'Planned' },
];

export const WATER_ALLOCATION_CONFIG = {
  registerTitle: 'Water Allocation by Site',
  searchPlaceholder: 'Search allocation ID or site',
  searchKeys: ['id', 'site', 'status'],
  filters: [{ key: 'status', label: 'All statuses', options: ['Active', 'Planned', 'Restricted'] }],
  statusKey: 'status',
  statusLabel: 'Allocation status',
  statusOptions: ['Active', 'Planned', 'Restricted'],
  fields: [
    { key: 'id', label: 'Water Allocation ID', required: true },
    { key: 'site', label: 'Extraction Site', type: 'select', options: ['SP-742 · Northern Dunes', 'SP-615 · Eastern Basin', 'SP-510 · Central Basin', 'SP-118 · Obsidian Shelf', 'SP-389 · Southern Ridge'], required: true },
    { key: 'allocated', label: 'Allocated Water (L)', type: 'number', min: 0, required: true },
    { key: 'consumed', label: 'Consumed Water (L)', type: 'number', min: 0, required: true },
    { key: 'status', label: 'Allocation Status', type: 'select', options: ['Active', 'Planned', 'Restricted'], required: true },
  ],
  columns: [
    { key: 'id', label: 'Allocation ID' },
    { key: 'site', label: 'Extraction Site' },
    { key: 'allocated', label: 'Allocated (L)' },
    { key: 'consumed', label: 'Consumed (L)' },
    { key: 'status', label: 'Status', variant: 'status' },
  ],
  detailTitleKey: 'site',
  detailFields: [
    { key: 'allocated', label: 'Allocated Water (L)' },
    { key: 'consumed', label: 'Current Consumption (L)' },
    { key: 'status', label: 'Allocation Status', variant: 'status' },
  ],
};

export const WATER_RESERVE_FIELDS = [
  { key: 'total', label: 'Total Water Reserve (L)', type: 'number', min: 0, required: true },
  { key: 'available', label: 'Available Water (L)', type: 'number', min: 0, required: true },
  { key: 'reserved', label: 'Reserved Water (L)', type: 'number', min: 0, required: true },
  { key: 'consumedToday', label: 'Water Consumed Today (L)', type: 'number', min: 0, required: true },
  { key: 'dailyRate', label: 'Daily Consumption Rate (L)', type: 'number', min: 1, required: true },
];

export const WATER_MONTHLY_TREND = [
  { label: 'JUL', value: 58 },
  { label: 'AUG', value: 64 },
  { label: 'SEP', value: 61 },
  { label: 'OCT', value: 72 },
  { label: 'NOV', value: 81 },
  { label: 'DEC', value: 77 },
];

export const WATER_SITE_CONSUMPTION = [
  { label: 'Northern Dunes', value: 82 },
  { label: 'Eastern Basin', value: 73 },
  { label: 'Central Basin', value: 64 },
  { label: 'Obsidian Shelf', value: 46 },
  { label: 'Southern Ridge', value: 28 },
];

export const WATER_STORAGE_TANKS = [
  { id: 'TK-ND-01', name: 'North Cistern', region: 'Northern Dunes', capacity: 6000, volume: 4800, status: 'Stable' },
  { id: 'TK-EB-02', name: 'Basin Reservoir', region: 'Eastern Basin', capacity: 4000, volume: 3000, status: 'Stable' },
  { id: 'TK-CB-03', name: 'Central Condenser', region: 'Central Basin', capacity: 5000, volume: 4600, status: 'Watch' },
];
