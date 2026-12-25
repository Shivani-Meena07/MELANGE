import React from 'react';
import { SPICE_SECTIONS } from '../../data/spiceOperationsDemo.js';
import SpiceIcon from './SpiceIcon.jsx';

function SpiceHeader({ sectionTitle, onBack }) {
  return (
    <header className="spice-header">
      <div className="spice-header__brand">
        <SpiceIcon className="spice-header__mark" name="brand" size={39} />
        <div>
          <span className="spice-header__wordmark">MELANGE</span>
          <span className="spice-header__brand-caption">
            SPICE EXTRACTION COMMAND
          </span>
        </div>
      </div>

      <div className="spice-header__title">
        <span className="spice-header__separator" aria-hidden="true" />
        <div>
          <h1>SPICE OPERATIONS</h1>
          <p>{sectionTitle}</p>
        </div>
      </div>

      <div className="spice-header__right">
        <div className="spice-header__status">
          <span className="spice-online">
            <span aria-hidden="true" />
            System Online
          </span>
          <span className="spice-header__divider" aria-hidden="true" />
          <span className="spice-header__location">
            <SpiceIcon name="pin" size={14} />
            Arrakis / Dune System
          </span>
        </div>
        <button
          className="spice-back-button"
          type="button"
          onClick={onBack}
        >
          <SpiceIcon name="back" size={15} />
          Back to Command
        </button>
      </div>
    </header>
  );
}

function SpiceSidebar({ activeSection, onSectionChange }) {
  return (
    <nav className="spice-sidebar" aria-label="Spice Operations sections">
      <span className="spice-sidebar__heading">OPERATIONS</span>
      <div className="spice-sidebar__items">
        {SPICE_SECTIONS.map((section, index) => (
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
        <span>SECURE COMMAND LINK</span>
      </div>
    </nav>
  );
}

export default function SpiceOperationsLayout({
  activeSection,
  sectionTitle,
  onSectionChange,
  onBack,
  notice,
  children,
}) {
  return (
    <main className="spice-operations">
      <div className="spice-operations__frame" aria-hidden="true" />
      <div className="spice-operations__shell">
        <SpiceHeader sectionTitle={sectionTitle} onBack={onBack} />
        <div className="spice-operations__body">
          <SpiceSidebar
            activeSection={activeSection}
            onSectionChange={onSectionChange}
          />
          <div className="spice-content" key={activeSection}>
            {children}
          </div>
        </div>
        {notice && (
          <div className="spice-toast" role="status">
            {notice}
          </div>
        )}
      </div>
    </main>
  );
}
