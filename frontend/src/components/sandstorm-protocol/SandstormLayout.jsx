import React from 'react';
import { PROTOCOL_SECTIONS } from '../../data/sandstormProtocolDemo.js';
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
  activeSection,
  onSectionChange,
  onBack,
  notice,
  children,
}) {
  return (
    <main className="spice-operations sandstorm-protocol">
      <div className="spice-operations__frame" aria-hidden="true" />
      <div className="spice-operations__shell">
        <ProtocolHeader onBack={onBack} />
        <div className="spice-operations__body">
          <nav className="spice-sidebar" aria-label="Sandstorm Protocol sections">
            <span className="spice-sidebar__heading">THREAT RESPONSE</span>
            <div className="spice-sidebar__items">
              {PROTOCOL_SECTIONS.map((section, index) => (
                <button
                  className={`spice-nav-item${activeSection === section.id ? ' spice-nav-item--active' : ''}`}
                  key={section.id}
                  type="button"
                  aria-current={activeSection === section.id ? 'page' : undefined}
                  onClick={() => onSectionChange(section.id)}
                >
                  <SpiceIcon name={section.icon} size={19} />
                  <span>{section.label}</span>
                  <small>0{index + 1}</small>
                </button>
              ))}
            </div>
            <div className="spice-sidebar__footer">
              <span className="spice-sidebar__signal" aria-hidden="true" />
              <span>SECURE RESPONSE LINK</span>
            </div>
          </nav>
          <div className="spice-content" key={activeSection}>
            {children}
          </div>
        </div>
        {notice && <div className="spice-toast" role="status">{notice}</div>}
      </div>
    </main>
  );
}
