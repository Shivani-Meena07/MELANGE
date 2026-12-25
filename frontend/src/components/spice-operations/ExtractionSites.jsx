import React from 'react';
import EntityManagementSection from './EntityManagementSection.jsx';
import { SITE_CONFIG, SITE_SUMMARY } from '../../data/spiceOperationsDemo.js';

export default function ExtractionSites(props) {
  return (
    <EntityManagementSection
      {...props}
      config={SITE_CONFIG}
      summary={SITE_SUMMARY}
    />
  );
}
