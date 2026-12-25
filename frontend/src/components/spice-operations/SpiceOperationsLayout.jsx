import React from 'react';
import { SPICE_SECTIONS } from '../../data/spiceOperationsDemo.js';
import SpiceIcon from './SpiceIcon.jsx';

function SpiceHeader({
  sectionTitle,
  moduleName = 'SPICE OPERATIONS',
  moduleSubtitle,
  brandCaption = 'SPICE EXTRACTION COMMAND',
  onBack,
}) {
  return (
    <header className="spice-header">
      <div className="spice-header__brand">
        <SpiceIcon className="spice-header__mark" name="brand" size={39} />
        <div>
          <span className="spice-header__wordmark">MELANGE</span>
          <span className="spice-header__brand-caption">
            {brandCaption}
          </span>
        </div>
      </div>

      <div className="spice-header__title">
        <span className="spice-header__separator" aria-hidden="true" />
        <div>
          <h1>{moduleName}</h1>
          <p>{moduleSubtitle || sectionTitle}</p>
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

function SpiceSidebar({
  activeSection,
  onSectionChange,
  sections = SPICE_SECTIONS,
  moduleName = 'Spice Operations',
  sidebarHeading = 'OPERATIONS',
  footerLabel = 'SECURE COMMAND LINK',
}) {
  return (
    <nav className="spice-sidebar" aria-label={`${moduleName} sections`}>
      <span className="spice-sidebar__heading">{sidebarHeading}</span>
      <div className="spice-sidebar__items">
        {sections.map((section, index) => (
          <button
            className={`spice-nav-item${activeSection === section.id ? ' spice-nav-item--active' : ''}`}
            key={section.id}
            type="button"
            aria-current={activeSection === section.id ? 'page' : undefined}
            onClick={() => onSectionChange(section.id)}
          >
            <SpiceIcon name={section.icon} size={19} />
            <span>{section.label}</span>
            <small>{String(index + 1).padStart(2, '0')}</small>
          </button>
        ))}
      </div>
      <div className="spice-sidebar__footer">
        <span className="spice-sidebar__signal" aria-hidden="true" />
        <span>{footerLabel}</span>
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
  moduleName,
  moduleSubtitle,
  brandCaption,
  sections = SPICE_SECTIONS,
  sidebarHeading,
  footerLabel,
  className,
  showSidebar = true,
  children,
}) {
  return (
    <main className={['spice-operations', className].filter(Boolean).join(' ')}>
      <div className="spice-operations__frame" aria-hidden="true" />
      <div className="spice-operations__shell">
        <SpiceHeader
          sectionTitle={sectionTitle}
          moduleName={moduleName}
          moduleSubtitle={moduleSubtitle}
          brandCaption={brandCaption}
          onBack={onBack}
        />
        <div className={`spice-operations__body${showSidebar ? '' : ' spice-operations__body--dashboard'}`}>
          {showSidebar && (
            <SpiceSidebar
              activeSection={activeSection}
              onSectionChange={onSectionChange}
              sections={sections}
              moduleName={moduleName}
              sidebarHeading={sidebarHeading}
              footerLabel={footerLabel}
            />
          )}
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
