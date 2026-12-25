import React from 'react';
import EntityManagementSection from './EntityManagementSection.jsx';
import { MACHINERY_CONFIG, MACHINERY_SUMMARY } from '../../data/spiceOperationsDemo.js';

export default function Machinery(props) {
  return (
    <EntityManagementSection
      {...props}
      config={MACHINERY_CONFIG}
      summary={MACHINERY_SUMMARY}
    />
  );
}
