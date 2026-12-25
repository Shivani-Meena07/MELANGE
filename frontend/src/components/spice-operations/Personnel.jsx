import React from 'react';
import EntityManagementSection from './EntityManagementSection.jsx';
import { PERSONNEL_CONFIG, PERSONNEL_SUMMARY } from '../../data/spiceOperationsDemo.js';

export default function Personnel(props) {
  return (
    <EntityManagementSection
      {...props}
      config={PERSONNEL_CONFIG}
      summary={PERSONNEL_SUMMARY}
    />
  );
}
