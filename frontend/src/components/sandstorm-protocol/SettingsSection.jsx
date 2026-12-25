import React, { useState } from 'react';
import { ActionButton } from '../spice-operations/SpiceUi.jsx';
import {
  ProtocolHeading,
  ProtocolPanel,
  ProtocolToggle,
} from './SandstormComponents.jsx';

const ALERT_OPTIONS = [
  ['critical', 'Critical threat alerts', 'Immediate notification for critical environmental threats.'],
  ['high', 'High-risk alerts', 'Notify when regional risk reaches high severity.'],
  ['moderate', 'Moderate-risk notifications', 'Include moderate threats in the local alert feed.'],
  ['visibility', 'Visibility warnings', 'Notify when forecast visibility approaches the configured threshold.'],
  ['wind', 'Wind-speed warnings', 'Notify when forecast wind approaches the configured threshold.'],
  ['dust', 'Dust-density warnings', 'Include dust-density threshold advisories.'],
];

export default function SettingsSection({ settings, onChange, onSave, onReset }) {
  const [error, setError] = useState('');
  const update = (group, key, value) => {
    onChange(group, key, value);
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const { wind, dust, visibility } = settings.thresholds;
    if (Number(wind) < 1 || Number(wind) > 250) {
      setError('Wind speed must be between 1 and 250 km/h.');
      return;
    }
    if (Number(dust) < 1 || Number(dust) > 100) {
      setError('Dust density must be between 1 and 100%.');
      return;
    }
    if (Number(visibility) < 1 || Number(visibility) > 5000) {
      setError('Visibility must be between 1 and 5000 metres.');
      return;
    }
    onSave();
  };

  return (
    <div className="spice-section-page sandstorm-section">
      <ProtocolHeading
        eyebrow="SANDSTORM PROTOCOL / SETTINGS"
        title="Threat & Safety Configuration"
        description="Configure local demonstration preferences and environmental thresholds."
        actions={
          <ActionButton icon="operations" variant="quiet" onClick={onReset}>
            Reset to Default
          </ActionButton>
        }
      />

      <form className="sandstorm-settings-form" onSubmit={handleSubmit}>
        <div className="sandstorm-settings-grid">
          <ProtocolPanel eyebrow="NOTIFICATION CONTROL" title="Alert Preferences">
            <div className="sandstorm-settings-options">
              {ALERT_OPTIONS.map(([key, label, description]) => (
                <ProtocolToggle
                  key={key}
                  label={label}
                  description={description}
                  checked={settings.alerts[key]}
                  onChange={(value) => update('alerts', key, value)}
                />
              ))}
            </div>
          </ProtocolPanel>

          <ProtocolPanel eyebrow="DEMO THRESHOLDS" title="Threat Thresholds">
            <div className="sandstorm-threshold-grid">
              <label className="spice-form-field">
                <span>Wind Speed Warning (km/h)</span>
                <input
                  type="number"
                  min="1"
                  max="250"
                  required
                  value={settings.thresholds.wind}
                  onChange={(event) => update('thresholds', 'wind', event.target.value)}
                />
              </label>
              <label className="spice-form-field">
                <span>Dust Density Warning (%)</span>
                <input
                  type="number"
                  min="1"
                  max="100"
                  required
                  value={settings.thresholds.dust}
                  onChange={(event) => update('thresholds', 'dust', event.target.value)}
                />
              </label>
              <label className="spice-form-field">
                <span>Visibility Warning (metres)</span>
                <input
                  type="number"
                  min="1"
                  max="5000"
                  required
                  value={settings.thresholds.visibility}
                  onChange={(event) => update('thresholds', 'visibility', event.target.value)}
                />
              </label>
              <label className="spice-form-field">
                <span>Storm Severity Threshold</span>
                <select
                  value={settings.thresholds.severity}
                  onChange={(event) => update('thresholds', 'severity', event.target.value)}
                >
                  {['Moderate', 'High', 'Critical'].map((level) => <option key={level}>{level}</option>)}
                </select>
              </label>
            </div>
            <p className="sandstorm-field-note">Threshold changes configure interface behavior only; no prediction engine is connected.</p>
          </ProtocolPanel>

          <ProtocolPanel eyebrow="FIELD READINESS" title="Safety Configuration">
            <div className="sandstorm-settings-options">
              <ProtocolToggle
                label="Automatic operation suspension preference"
                description="Preference only; no machinery or site is automatically stopped."
                checked={settings.safety.autoSuspend}
                onChange={(value) => update('safety', 'autoSuspend', value)}
              />
              <ProtocolToggle
                label="Restricted-zone warnings"
                checked={settings.safety.restrictedWarnings}
                onChange={(value) => update('safety', 'restrictedWarnings', value)}
              />
              <ProtocolToggle
                label="Emergency protocol preference"
                checked={settings.safety.emergencyProtocol}
                onChange={(value) => update('safety', 'emergencyProtocol', value)}
              />
              <label className="spice-form-field">
                <span>Personnel Safety Check Frequency</span>
                <select
                  value={settings.safety.checkFrequency}
                  onChange={(event) => update('safety', 'checkFrequency', event.target.value)}
                >
                  {['5 minutes', '15 minutes', '30 minutes', '60 minutes'].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
            </div>
          </ProtocolPanel>

          <ProtocolPanel eyebrow="INTERFACE DISPLAY" title="Display Preferences">
            <div className="sandstorm-display-fields">
              <label className="spice-form-field">
                <span>Measurement Units</span>
                <select
                  value={settings.display.units}
                  onChange={(event) => update('display', 'units', event.target.value)}
                >
                  {['Metric', 'Imperial'].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label className="spice-form-field">
                <span>Dashboard Refresh Preference</span>
                <select
                  value={settings.display.refresh}
                  onChange={(event) => update('display', 'refresh', event.target.value)}
                >
                  {['30 seconds', '60 seconds', '5 minutes', 'Manual'].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
              <label className="spice-form-field">
                <span>Notification Display</span>
                <select
                  value={settings.display.notifications}
                  onChange={(event) => update('display', 'notifications', event.target.value)}
                >
                  {['All notifications', 'Priority only', 'Quiet'].map((value) => <option key={value}>{value}</option>)}
                </select>
              </label>
            </div>
          </ProtocolPanel>
        </div>

        {error && <p className="spice-form-error" role="alert">{error}</p>}
        <div className="sandstorm-settings-footer">
          <span>Configuration is stored in this local demo session only.</span>
          <ActionButton icon="operations" type="submit" variant="primary">Save Settings</ActionButton>
        </div>
      </form>
    </div>
  );
}
