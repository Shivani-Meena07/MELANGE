import React from 'react';
import {
  IMPERIAL_STATS,
  SPICE_DISTRIBUTION,
  SPICE_EXPECTED_TREND,
  SPICE_SITE_STOCK,
  SPICE_STOCK_ALERTS,
  SPICE_TREND,
} from '../../data/imperialCommandDemo.js';
import { DonutChart, TrendChart } from '../spice-operations/SpiceCharts.jsx';
import { ActionButton, ModulePage, Panel, StatusPill, exportCsv } from '../module-shared/ModuleSupport.jsx';

const STOCK_EXPORT_FIELDS = [
  { key: 'id', label: 'Site ID' },
  { key: 'site', label: 'Extraction Site' },
  { key: 'available', label: 'Available Spice (K tons)' },
  { key: 'allocated', label: 'Allocated Spice (K tons)' },
  { key: 'total', label: 'Total Distributed (K tons)' },
  { key: 'status', label: 'Stock Status' },
];

export default function SpiceIntelligenceDashboard({ onNavigate }) {
  return (
    <ModulePage
      eyebrow="IMPERIAL COMMAND / SPICE INTELLIGENCE"
      title="Spice Reserves & Distribution"
      description="A simulated stock position across Arrakis: extracted reserves, available inventory, allocations, and production movement."
      stats={IMPERIAL_STATS}
      actions={
        <ActionButton
          icon="export"
          variant="secondary"
          onClick={() => exportCsv(SPICE_SITE_STOCK, STOCK_EXPORT_FIELDS, 'melange-spice-stock.csv')}
        >
          Export Stock Ledger
        </ActionButton>
      }
    >
      <div className="imperial-stock-overview">
        <Panel eyebrow="RESERVE POSITION / SIMULATED" title="Spice Stock Movement">
          <div className="imperial-stock-donut">
            <DonutChart
              data={SPICE_DISTRIBUTION}
              value={72}
              centerLabel="EXTRACTED"
              label="Simulated spice stock: 72 percent extracted, 18 percent available, 10 percent reserved"
            />
            <div className="imperial-stock-movement">
              <span>STOCK POSITION</span>
              <strong>8.2M <small>tons total</small></strong>
              <p>5.9M extracted · 1.5M available · 0.8M reserved</p>
              <div className="imperial-stock-movement__track" aria-label="72 percent of total spice reserves extracted">
                <i />
              </div>
              <small>Overall reserve movement · illustrative demo values</small>
            </div>
          </div>
        </Panel>

        <Panel
          className="imperial-stock-production"
          eyebrow="PRODUCTION INTELLIGENCE / INDEX"
          title="Actual vs Expected Output"
          action={<span className="spice-chart-unit">MONTHLY INDEX</span>}
        >
          <div className="imperial-stock-trends">
            <div>
              <span>ACTUAL PRODUCTION</span>
              <TrendChart data={SPICE_TREND} label="Simulated monthly actual spice production index" />
            </div>
            <div>
              <span>EXPECTED YIELD</span>
              <TrendChart data={SPICE_EXPECTED_TREND} label="Simulated monthly expected spice yield index" />
            </div>
          </div>
          <p className="spice-table-note">Monthly index values are illustrative; no live production telemetry is connected.</p>
        </Panel>
      </div>

      <div className="imperial-stock-secondary">
        <Panel
          className="imperial-site-stock"
          eyebrow="DISTRIBUTION / EXTRACTION SITES"
          title="Available & Allocated Spice"
        >
          <div className="imperial-site-stock__head" aria-hidden="true">
            <span>LOCATION</span><span>AVAILABLE</span><span>ALLOCATED</span>
          </div>
          <ul>
            {SPICE_SITE_STOCK.map((record) => (
              <li key={record.id}>
                <div className="imperial-site-stock__identity">
                  <span>{record.id}</span>
                  <strong>{record.site}</strong>
                  <span className="imperial-site-stock__meter">
                    <i style={{ width: `${Math.round((record.total / 800) * 100)}%` }} />
                  </span>
                </div>
                <strong>{record.available}K <small>tons</small></strong>
                <strong>{record.allocated}K <small>tons</small></strong>
              </li>
            ))}
          </ul>
          <p className="spice-table-note">Distributed active-site inventory totals 2.3M tons across the displayed sample.</p>
        </Panel>

        <div className="imperial-stock-side">
          <Panel eyebrow="SUPPLY / DEMAND" title="Allocation Outlook">
            <div className="imperial-supply-outlook">
              <div><span>Available to allocate</span><strong>1.5M tons</strong></div>
              <div><span>Reserved for planned demand</span><strong>0.8M tons</strong></div>
              <div><span>Current production</span><strong>5.9M tons / cycle</strong></div>
              <div className="imperial-supply-outlook__balance"><span>Supply position</span><StatusPill value="Stable" /></div>
            </div>
            <div className="imperial-stock-actions">
              <ActionButton icon="operations" variant="primary" onClick={() => onNavigate('extraction-planning')}>
                Open Spice Operations
              </ActionButton>
              <ActionButton icon="water" variant="secondary" onClick={() => onNavigate('water-reserves')}>
                Review Water Reserves
              </ActionButton>
            </div>
          </Panel>

          <Panel eyebrow="STOCK WATCH / LOCAL DEMO" title="Supply Alerts">
            <ul className="imperial-stock-alerts">
              {SPICE_STOCK_ALERTS.map((alert) => (
                <li key={alert.id}>
                  <span className={`imperial-stock-alerts__mark imperial-stock-alerts__mark--${alert.status.toLowerCase()}`} />
                  <div><strong>{alert.title}</strong><span>{alert.detail}</span></div>
                  <StatusPill value={alert.status} />
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </ModulePage>
  );
}
