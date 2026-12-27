import { mockLocations } from './data/mockLocations.js';

export default function MapFallback({ selectedId, onSelect }) {
  return (
    <div className="sector-fallback">
      <p role="status">3D terrain unavailable · Simulated site list</p>
      <label>
        Extraction site
        <select value={selectedId}
          onChange={event => onSelect(mockLocations.find(site => site.id === event.target.value))}>
          {mockLocations.map(site => (
            <option key={site.id} value={site.id}>{site.id} · {site.siteStatus}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
