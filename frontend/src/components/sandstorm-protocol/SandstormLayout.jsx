import React from 'react';
import SpiceIcon from '../spice-operations/SpiceIcon.jsx';

function ProtocolHeader({ onBack }) {
  return (
    <header className="spice-header sandstorm-header">
      <div className="spice-header__brand">
        <SpiceIcon className="spice-header__mark" name="brand" size={39} />
        <div>
          <span className="spice-header__wordmark">MELANGE</span>
          <span className="spice-header__brand-caption">ENVIRONMENTAL INTELLIGENCE</span>
        </div>
      </div>

      <div className="spice-header__title">
        <span className="spice-header__separator" aria-hidden="true" />
        <div>
          <h1>SANDSTORM PROTOCOL</h1>
          <p>Environmental Threat Prediction &amp; Response</p>
        </div>
      </div>

      <div className="spice-header__right">
        <div className="spice-header__status">
          <span className="spice-online"><span aria-hidden="true" />SYSTEM ONLINE</span>
          <span className="spice-header__divider" aria-hidden="true" />
          <span className="spice-header__location">
            <SpiceIcon name="pin" size={14} />
            ARRAKIS / DUNE SYSTEM
          </span>
        </div>
        <button className="spice-back-button" type="button" onClick={onBack}>
          <SpiceIcon name="back" size={15} />
          Back to Command
        </button>
      </div>
    </header>
  );
}

export default function SandstormLayout({
  onBack,
  notice,
  dataStatus,
  children,
}) {
  return (
    <main className="spice-operations sandstorm-protocol">
      <div className="spice-operations__frame" aria-hidden="true" />
      <div className="spice-operations__shell">
        <ProtocolHeader onBack={onBack} />
        {dataStatus && (
          <div
            className={`sandstorm-data-source sandstorm-data-source--${dataStatus.tone}`}
            role="status"
            aria-live="polite"
          >
            {dataStatus.label}
          </div>
        )}
        <div className="spice-operations__body spice-operations__body--dashboard">
          <div className="spice-content">
            {children}
          </div>
        </div>
        {notice && <div className="spice-toast" role="status">{notice}</div>}
      </div>
    </main>
  );
}
