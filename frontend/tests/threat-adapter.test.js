import test from 'node:test';
import assert from 'node:assert/strict';
import { adaptThreatDashboard } from '../src/components/sandstorm-protocol/threatAdapter.js';

const response = {
  status: 'success',
  data_source: 'fictional_simulation',
  label: 'Fictional test data',
  dashboard: {
    displayTime: '12:00 · 01 Jan UTC',
    forecast: {},
    forecastStats: [
      { label: 'Wind', value: '100 km/h', trend: 'Rising', icon: 'pulse', tone: 'amber' },
      { label: 'Dust', value: '80%', trend: 'Rising', icon: 'resources', tone: 'amber' },
      { label: 'Visibility', value: '300 m', trend: 'Falling', icon: 'eye', tone: 'amber' },
      { label: 'Severity', value: 'HIGH', trend: 'Rising', icon: 'warning', tone: 'red' },
    ],
    forecastTimeline: [
      { label: 'NOW', wind: 100, dust: 80, visibility: 20 },
      { label: '+1H', wind: 120, dust: 90, visibility: 10 },
    ],
    chartScale: { windMaxKmh: 150 },
    threatZones: [{
      regionId: 'ND', region: 'Northern Dunes', stormRisk: 80,
      wormRisk: 25, risk: 80, severity: 'High', arrival: '30m',
    }],
    priorityAction: {
      title: 'Suspend extraction', region: 'Northern Dunes', severity: 'High',
      explanation: 'Modeled high risk.', availableMinutes: 30,
      affectedOperations: ['EX-04'],
    },
    alerts: [{
      id: 'ENV-1', title: 'Sandstorm risk forecast', region: 'Northern Dunes',
      threatKind: 'sandstorm', severity: 'High', detected: '12:00 · 01 Jan UTC',
      arrival: '30m', description: 'Modeled risk.', consequences: 'Visibility may fall.',
      precautions: 'Secure machinery.', operations: ['EX-04'], status: null,
    }],
  },
};

test('adapts dashboard forecasts, zones, recommendations and prediction alerts', () => {
  const result = adaptThreatDashboard(response);
  assert.equal(result.source, 'fictional_simulation');
  assert.equal(result.windMaxKmh, 150);
  assert.equal(result.forecastTimeline[1].wind, 120);
  assert.equal(result.threatZones[0].wormRisk, 25);
  assert.equal(result.priorityAction.availableMinutes, 30);
  assert.equal(result.alerts[0].status, 'Predicted');
  assert.equal(result.alerts[0].arrival, '30m');
});

test('rejects unsupported, incomplete and malformed API results', () => {
  assert.throws(
    () => adaptThreatDashboard({ ...response, data_source: 'request_payload' }),
    /not a supported fictional simulation/,
  );
  assert.throws(
    () => adaptThreatDashboard({
      ...response,
      dashboard: {
        ...response.dashboard,
        forecastTimeline: [
          response.dashboard.forecastTimeline[0],
          { label: '+1H', wind: 200, dust: 50, visibility: 50 },
        ],
      },
    }),
    /invalid timeline entry/,
  );
});
