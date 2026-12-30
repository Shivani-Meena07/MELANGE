export const RESOURCE_STATS = [
  { id: 'mapped', label: 'Total Mapped Sites', value: '24', icon: 'sites' },
  {
    id: 'potential',
    label: 'High-Potential Locations',
    value: '8',
    icon: 'spice',
    tone: 'gold',
  },
  { id: 'active', label: 'Active Sites', value: '5', icon: 'harvester' },
  {
    id: 'restricted',
    label: 'Restricted / High-Risk Sites',
    value: '3',
    icon: 'warning',
    tone: 'danger',
  },
];

export const DEMO_DATA_NOTICE = 'SIMULATED DATA · FOR DEMONSTRATION ONLY';

export const MAP_FILTERS = [
  { id: 'resource-rich', label: 'Resource-Rich', icon: 'spice' },
  { id: 'risk-zones', label: 'Risk Zones', icon: 'warning' },
  { id: 'active-sites', label: 'Active Sites', icon: 'harvester' },
  { id: 'restricted', label: 'Restricted', icon: 'restricted' },
];

export const DEFAULT_ACTIVE_FILTERS = [
  'resource-rich',
  'risk-zones',
  'active-sites',
  'restricted',
];

export const MAP_LEGEND_ITEMS = [
  { id: 'spice-deposits', label: 'Spice Deposits', icon: 'spice' },
  { id: 'extraction-sites', label: 'Extraction Sites', icon: 'harvester' },
  { id: 'low-risk', label: 'Low Risk', tone: 'low' },
  { id: 'moderate-risk', label: 'Moderate Risk', tone: 'moderate' },
  { id: 'high-risk', label: 'High Risk', tone: 'high' },
];

export const SAMPLE_LOCATION = {
  id: 'SP-742',
  type: 'Resource Rich Zone',
  resourcePotential: 92,
  estimatedAvailability: '~ 8.5M tons',
  environmentalRisk: 'High',
  environmentalRiskLevel: 67,
  siteStatus: 'Active',
  caution:
    'Dense spice concentration detected in this region. Proceed with caution due to high sand activity.',
};
