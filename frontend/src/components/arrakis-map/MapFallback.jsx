
export default function MapFallback({ sites, selectedId, onSelect, demoMode }) {
  return (
    <div className="sector-fallback">
      <p role="status">3D terrain unavailable · {demoMode ? 'Simulated site list' : 'Site list'}</p>
      <label>
        Extraction site
        <select disabled={!sites.length} value={selectedId ?? ''}
          onChange={event => onSelect(sites.find(site => site.id === event.target.value))}>
          <option disabled value="">{sites.length ? 'Choose a site' : 'No sites'}</option>
          {sites.map(site => (
            <option key={site.id} value={site.id}>{site.id} · {site.siteStatus}</option>
          ))}
        </select>
      </label>
    </div>
  );
}
