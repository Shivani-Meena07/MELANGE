export const HARVESTER_SECTIONS = [
  { id: 'overview', label: 'Machinery Overview', icon: 'overview' },
  { id: 'inventory', label: 'Equipment Inventory', icon: 'machinery' },
  { id: 'allocation', label: 'Resource Allocation', icon: 'resources' },
  { id: 'water', label: 'Water Management', icon: 'water' },
  { id: 'workforce', label: 'Workforce Management', icon: 'personnel' },
  { id: 'maintenance', label: 'Maintenance Schedule', icon: 'schedule' },
];

export const MACHINERY_STATS = [
  { label: 'Total Machinery', value: '24', icon: 'machinery' },
  { label: 'Operational', value: '18', icon: 'operations', tone: 'green' },
  { label: 'Under Maintenance', value: '4', icon: 'schedule', tone: 'red' },
  { label: 'Inactive', value: '2', icon: 'warning' },
  { label: 'Average Utilization', value: '78%', icon: 'chart' },
  { label: 'Maintenance Due', value: '5', icon: 'clock', tone: 'red' },
];

export const SITE_OPTIONS = [
  'Unassigned',
  'SP-742 · Northern Dunes',
  'SP-615 · Eastern Basin',
  'SP-510 · Central Basin',
  'SP-389 · Southern Ridge',
  'SP-824 · Western Expanse',
  'SP-118 · Obsidian Shelf',
];

export const EQUIPMENT_TYPES = [
  'Spice Harvester',
  'Carryall',
  'Transport Vehicle',
  'Drilling Unit',
  'Processing Unit',
  'Support Vehicle',
];

export const EQUIPMENT_RECORDS = [
  { id: 'MH-204', name: 'Dune Harvester 04', type: 'Spice Harvester', site: 'SP-742 · Northern Dunes', status: 'Operational', utilization: 88, condition: 'Excellent', lastMaintenance: '18 Dec 2026', nextMaintenance: '02 Jan 2027' },
  { id: 'EX-041', name: 'Deep Reach Excavator', type: 'Drilling Unit', site: 'SP-615 · Eastern Basin', status: 'Operational', utilization: 76, condition: 'Good', lastMaintenance: '12 Dec 2026', nextMaintenance: '05 Jan 2027' },
  { id: 'TC-118', name: 'Long Haul Carrier 18', type: 'Transport Vehicle', site: 'Unassigned', status: 'Inactive', utilization: 0, condition: 'Good', lastMaintenance: '20 Dec 2026', nextMaintenance: '18 Jan 2027' },
  { id: 'DU-032', name: 'Boreline Drill Unit', type: 'Drilling Unit', site: 'SP-510 · Central Basin', status: 'Under Maintenance', utilization: 0, condition: 'Service Due', lastMaintenance: '04 Dec 2026', nextMaintenance: '25 Dec 2026' },
  { id: 'RP-077', name: 'Mobile Spice Separator', type: 'Processing Unit', site: 'SP-742 · Northern Dunes', status: 'Operational', utilization: 82, condition: 'Good', lastMaintenance: '16 Dec 2026', nextMaintenance: '09 Jan 2027' },
  { id: 'MH-219', name: 'Dune Harvester 19', type: 'Spice Harvester', site: 'SP-615 · Eastern Basin', status: 'Operational', utilization: 91, condition: 'Excellent', lastMaintenance: '21 Dec 2026', nextMaintenance: '14 Jan 2027' },
  { id: 'CA-056', name: 'Skylance Carryall', type: 'Carryall', site: 'SP-118 · Obsidian Shelf', status: 'Operational', utilization: 69, condition: 'Good', lastMaintenance: '11 Dec 2026', nextMaintenance: '03 Jan 2027' },
  { id: 'SV-014', name: 'Dustline Support Rover', type: 'Support Vehicle', site: 'SP-389 · Southern Ridge', status: 'Under Maintenance', utilization: 0, condition: 'Critical', lastMaintenance: '22 Dec 2026', nextMaintenance: '25 Dec 2026' },
];

export const EQUIPMENT_CONFIG = {
  registerTitle: 'Equipment Inventory',
  searchPlaceholder: 'Search ID, equipment, type, or site',
  searchKeys: ['id', 'name', 'type', 'site', 'condition'],
  filters: [
    { key: 'type', label: 'All equipment types', options: EQUIPMENT_TYPES },
    { key: 'status', label: 'All statuses', options: ['Operational', 'Under Maintenance', 'Inactive', 'Critical'] },
  ],
  statusKey: 'status',
  statusLabel: 'Operational status',
  statusOptions: ['Operational', 'Under Maintenance', 'Inactive', 'Critical'],
  fields: [
    { key: 'id', label: 'Equipment ID', required: true },
    { key: 'name', label: 'Equipment Name', required: true },
    { key: 'type', label: 'Machinery Type', type: 'select', options: EQUIPMENT_TYPES, required: true },
    { key: 'site', label: 'Assigned Extraction Site', type: 'select', options: SITE_OPTIONS },
    { key: 'status', label: 'Operational Status', type: 'select', options: ['Operational', 'Under Maintenance', 'Inactive', 'Critical'], required: true },
    { key: 'utilization', label: 'Utilization (%)', type: 'number', min: 0, max: 100, required: true },
    { key: 'condition', label: 'Condition', type: 'select', options: ['Excellent', 'Good', 'Service Due', 'Critical'], required: true },
    { key: 'lastMaintenance', label: 'Last Maintenance', required: true },
    { key: 'nextMaintenance', label: 'Next Maintenance', required: true },
  ],
  columns: [
    { key: 'id', label: 'Equipment ID' },
    { key: 'name', label: 'Equipment Name' },
    { key: 'type', label: 'Type' },
    { key: 'site', label: 'Assigned Site' },
    { key: 'status', label: 'Status', variant: 'status' },
    { key: 'utilization', label: 'Utilization', format: 'percent' },
    { key: 'condition', label: 'Condition', variant: 'condition' },
    { key: 'nextMaintenance', label: 'Next Maintenance' },
  ],
  detailTitleKey: 'name',
  detailFields: [
    { key: 'type', label: 'Machinery Type' },
    { key: 'site', label: 'Assigned Site' },
    { key: 'status', label: 'Operational Status', variant: 'status' },
    { key: 'utilization', label: 'Utilization', format: 'percent' },
    { key: 'condition', label: 'Condition', variant: 'condition' },
    { key: 'lastMaintenance', label: 'Last Maintenance' },
    { key: 'nextMaintenance', label: 'Next Maintenance' },
  ],
};

export const MACHINERY_DISTRIBUTION = [
  { label: 'Operational', value: 75, tone: 'extracted' },
  { label: 'Maintenance', value: 17, tone: 'available' },
  { label: 'Inactive', value: 8, tone: 'reserved' },
];

export const UTILIZATION_TREND = [
  { label: 'JUL', value: 66 },
  { label: 'AUG', value: 71 },
  { label: 'SEP', value: 73 },
  { label: 'OCT', value: 76 },
  { label: 'NOV', value: 81 },
  { label: 'DEC', value: 78 },
];

export const ALLOCATION_RECORDS = [
  { id: 'AL-201', site: 'SP-742 · Northern Dunes', resource: 'Refined spice reserve', required: 2400, allocated: 2100, remaining: 300, status: 'Active' },
  { id: 'AL-202', site: 'SP-615 · Eastern Basin', resource: 'Refined spice reserve', required: 1800, allocated: 1800, remaining: 0, status: 'Allocated' },
  { id: 'AL-203', site: 'SP-510 · Central Basin', resource: 'Refined spice reserve', required: 1250, allocated: 900, remaining: 350, status: 'Partial' },
  { id: 'AL-204', site: 'SP-118 · Obsidian Shelf', resource: 'Processing capacity', required: 840, allocated: 700, remaining: 140, status: 'Planned' },
  { id: 'AL-205', site: 'SP-389 · Southern Ridge', resource: 'Support equipment', required: 620, allocated: 620, remaining: 0, status: 'Allocated' },
];

export const ALLOCATION_CONFIG = {
  registerTitle: 'Resource Allocation Ledger',
  searchPlaceholder: 'Search allocation ID, site, or resource',
  searchKeys: ['id', 'site', 'resource', 'status'],
  filters: [{ key: 'status', label: 'All allocation statuses', options: ['Active', 'Allocated', 'Partial', 'Planned'] }],
  fields: [
    { key: 'id', label: 'Allocation ID', required: true },
    { key: 'site', label: 'Extraction Site', type: 'select', options: SITE_OPTIONS.filter((site) => site !== 'Unassigned'), required: true },
    { key: 'resource', label: 'Resource', required: true },
    { key: 'required', label: 'Required Quantity', type: 'number', min: 0, required: true },
    { key: 'allocated', label: 'Allocated Quantity', type: 'number', min: 0, required: true },
    { key: 'remaining', label: 'Remaining Quantity', type: 'number', min: 0, required: true },
    { key: 'status', label: 'Allocation Status', type: 'select', options: ['Active', 'Allocated', 'Partial', 'Planned'], required: true },
  ],
  columns: [
    { key: 'id', label: 'Allocation ID' },
    { key: 'site', label: 'Extraction Site' },
    { key: 'resource', label: 'Required Resources' },
    { key: 'required', label: 'Required' },
    { key: 'allocated', label: 'Allocated' },
    { key: 'remaining', label: 'Remaining' },
    { key: 'status', label: 'Allocation Status', variant: 'status' },
  ],
  detailTitleKey: 'site',
  detailFields: [
    { key: 'resource', label: 'Required Resources' },
    { key: 'required', label: 'Required Quantity' },
    { key: 'allocated', label: 'Allocated Quantity' },
    { key: 'remaining', label: 'Remaining Quantity' },
    { key: 'status', label: 'Allocation Status', variant: 'status' },
  ],
};

export const WATER_INITIAL = {
  total: 12400,
  available: 4680,
  reserved: 7720,
  consumption: 1840,
  remainingDays: 6.7,
  dailyRate: 275,
  warningThreshold: 5000,
};

export const WATER_ALLOCATIONS = [
  { id: 'WAL-031', site: 'SP-742 · Northern Dunes', allocated: 2200, consumed: 1480, status: 'Active' },
  { id: 'WAL-032', site: 'SP-615 · Eastern Basin', allocated: 1800, consumed: 1320, status: 'Active' },
  { id: 'WAL-033', site: 'SP-510 · Central Basin', allocated: 1500, consumed: 1120, status: 'Active' },
  { id: 'WAL-034', site: 'SP-118 · Obsidian Shelf', allocated: 900, consumed: 520, status: 'Active' },
  { id: 'WAL-035', site: 'SP-389 · Southern Ridge', allocated: 600, consumed: 160, status: 'Planned' },
];

export const WATER_ALLOCATION_CONFIG = {
  registerTitle: 'Water Allocation by Site',
  searchPlaceholder: 'Search water allocation ID or site',
  searchKeys: ['id', 'site', 'status'],
  filters: [{ key: 'status', label: 'All statuses', options: ['Active', 'Planned', 'Restricted'] }],
  statusKey: 'status',
  statusLabel: 'Allocation status',
  statusOptions: ['Active', 'Planned', 'Restricted'],
  fields: [
    { key: 'id', label: 'Water Allocation ID', required: true },
    { key: 'site', label: 'Extraction Site', type: 'select', options: SITE_OPTIONS.filter((site) => site !== 'Unassigned'), required: true },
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
  { key: 'consumption', label: 'Current Consumption (L)', type: 'number', min: 0, required: true },
  { key: 'dailyRate', label: 'Daily Consumption Rate (L)', type: 'number', min: 1, required: true },
];

export const WATER_TREND = [
  { label: 'JUL', value: 18 },
  { label: 'AUG', value: 20 },
  { label: 'SEP', value: 19 },
  { label: 'OCT', value: 22 },
  { label: 'NOV', value: 25 },
  { label: 'DEC', value: 24 },
];

export const WORKFORCE_RECORDS = [
  { id: 'PER-118', name: 'M. Sato', designation: 'Field Lead', site: 'SP-742 · Northern Dunes', shift: 'Day', availability: 'Available', status: 'On Duty' },
  { id: 'PER-104', name: 'R. Imani', designation: 'Safety Officer', site: 'SP-742 · Northern Dunes', shift: 'Day', availability: 'Available', status: 'On Duty' },
  { id: 'PER-093', name: 'A. Kade', designation: 'Unit Lead', site: 'SP-615 · Eastern Basin', shift: 'Night', availability: 'Available', status: 'On Duty' },
  { id: 'PER-087', name: 'D. Vale', designation: 'Crew Lead', site: 'SP-389 · Southern Ridge', shift: 'Day', availability: 'Restricted', status: 'Off Duty' },
  { id: 'PER-076', name: 'J. Noor', designation: 'Machinery Specialist', site: 'SP-615 · Eastern Basin', shift: 'Night', availability: 'Available', status: 'On Duty' },
  { id: 'PER-069', name: 'S. Rami', designation: 'Medic', site: 'SP-510 · Central Basin', shift: 'Day', availability: 'Standby', status: 'On Duty' },
];

export const WORKFORCE_CONFIG = {
  registerTitle: 'Field Workforce Directory',
  searchPlaceholder: 'Search employee, designation, or site',
  searchKeys: ['id', 'name', 'designation', 'site', 'shift', 'availability', 'status'],
  filters: [
    { key: 'status', label: 'All statuses', options: ['On Duty', 'Off Duty', 'Unavailable'] },
    { key: 'availability', label: 'All availability', options: ['Available', 'Standby', 'Restricted', 'Unavailable'] },
  ],
  statusKey: 'status',
  statusLabel: 'Personnel status',
  statusOptions: ['On Duty', 'Off Duty', 'Unavailable'],
  fields: [
    { key: 'id', label: 'Employee ID', required: true },
    { key: 'name', label: 'Name', required: true },
    { key: 'designation', label: 'Designation', required: true },
    { key: 'site', label: 'Assigned Site', type: 'select', options: SITE_OPTIONS, required: true },
    { key: 'shift', label: 'Shift', type: 'select', options: ['Day', 'Night', 'Rotating'], required: true },
    { key: 'availability', label: 'Availability', type: 'select', options: ['Available', 'Standby', 'Restricted', 'Unavailable'], required: true },
    { key: 'status', label: 'Current Status', type: 'select', options: ['On Duty', 'Off Duty', 'Unavailable'], required: true },
  ],
  columns: [
    { key: 'id', label: 'Employee ID' },
    { key: 'name', label: 'Name' },
    { key: 'designation', label: 'Designation' },
    { key: 'site', label: 'Assigned Site' },
    { key: 'shift', label: 'Shift' },
    { key: 'availability', label: 'Availability', variant: 'status' },
    { key: 'status', label: 'Current Status', variant: 'status' },
  ],
  detailTitleKey: 'name',
  detailFields: [
    { key: 'designation', label: 'Designation' },
    { key: 'site', label: 'Assigned Site' },
    { key: 'shift', label: 'Shift' },
    { key: 'availability', label: 'Availability', variant: 'status' },
    { key: 'status', label: 'Current Status', variant: 'status' },
  ],
};

export const MAINTENANCE_RECORDS = [
  { id: 'MNT-441', equipmentId: 'MH-204', equipmentName: 'Dune Harvester 04', type: 'Hydraulic inspection', scheduled: '2026-12-27', priority: 'High', technician: 'J. Noor', status: 'Scheduled' },
  { id: 'MNT-438', equipmentId: 'DU-032', equipmentName: 'Boreline Drill Unit', type: 'Drive assembly repair', scheduled: '2026-12-25', priority: 'Critical', technician: 'A. Kade', status: 'Overdue' },
  { id: 'MNT-432', equipmentId: 'SV-014', equipmentName: 'Dustline Support Rover', type: 'Power coupling replacement', scheduled: '2026-12-25', priority: 'Critical', technician: 'M. Sato', status: 'In Progress' },
  { id: 'MNT-427', equipmentId: 'RP-077', equipmentName: 'Mobile Spice Separator', type: 'Filter and seal service', scheduled: '2026-12-29', priority: 'Standard', technician: 'J. Noor', status: 'Scheduled' },
  { id: 'MNT-421', equipmentId: 'MH-219', equipmentName: 'Dune Harvester 19', type: 'Preventive service', scheduled: '2026-12-21', priority: 'Standard', technician: 'A. Kade', status: 'Complete' },
  { id: 'MNT-415', equipmentId: 'CA-056', equipmentName: 'Skylance Carryall', type: 'Lift rig inspection', scheduled: '2026-12-31', priority: 'Elevated', technician: 'M. Sato', status: 'Scheduled' },
];

export const MAINTENANCE_CONFIG = {
  registerTitle: 'Maintenance Schedule',
  searchPlaceholder: 'Search maintenance or equipment ID',
  searchKeys: ['id', 'equipmentId', 'equipmentName', 'type', 'technician', 'priority', 'status'],
  filters: [
    { key: 'status', label: 'All statuses', options: ['Scheduled', 'Overdue', 'In Progress', 'Complete'] },
    { key: 'priority', label: 'All priorities', options: ['Critical', 'High', 'Elevated', 'Standard'] },
  ],
  statusKey: 'status',
  statusLabel: 'Maintenance status',
  statusOptions: ['Scheduled', 'Overdue', 'In Progress', 'Complete'],
  fields: [
    { key: 'id', label: 'Maintenance ID', required: true },
    { key: 'equipmentId', label: 'Equipment ID', required: true },
    { key: 'equipmentName', label: 'Equipment Name', required: true },
    { key: 'type', label: 'Maintenance Type', required: true },
    { key: 'scheduled', label: 'Scheduled Date', type: 'date', required: true },
    { key: 'priority', label: 'Priority', type: 'select', options: ['Critical', 'High', 'Elevated', 'Standard'], required: true },
    { key: 'technician', label: 'Assigned Technician', required: true },
    { key: 'status', label: 'Maintenance Status', type: 'select', options: ['Scheduled', 'Overdue', 'In Progress', 'Complete'], required: true },
  ],
  columns: [
    { key: 'id', label: 'Maintenance ID' },
    { key: 'equipmentId', label: 'Equipment ID' },
    { key: 'equipmentName', label: 'Equipment' },
    { key: 'type', label: 'Maintenance Type' },
    { key: 'scheduled', label: 'Scheduled Date' },
    { key: 'priority', label: 'Priority', variant: 'risk' },
    { key: 'technician', label: 'Technician' },
    { key: 'status', label: 'Status', variant: 'status' },
  ],
  detailTitleKey: 'equipmentName',
  detailFields: [
    { key: 'equipmentId', label: 'Equipment ID' },
    { key: 'type', label: 'Maintenance Type' },
    { key: 'scheduled', label: 'Scheduled Date' },
    { key: 'priority', label: 'Priority', variant: 'risk' },
    { key: 'technician', label: 'Assigned Technician' },
    { key: 'status', label: 'Maintenance Status', variant: 'status' },
  ],
};
