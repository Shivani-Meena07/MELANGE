# Arrakis Scan · Member 2 handoff

## Run and review

From the existing frontend on shaina, use Node 22.12+ and npm.

```sh
npm ci
node --test tests/*.test.js
npm run build
npm run preview -- --host 127.0.0.1
```

Open the printed address with `/#resource-mapping` and let the opening sequence finish. The map needs WebGL 2. If unavailable or lost, a native selector keeps all 24 simulated sites accessible. Reload to try 3D again.

## Demo sequence

1. Start with Resource-Rich enabled. Select SP-742 and zoom in. Drag to pan and use the crosshair to reset.
2. Enable Active Sites. Watch the crawler, protective dome and simulated load. Select SP-750 to change telemetry. Select SP-746 to verify that the readout clears.
3. Add Risk Zones for scripted sandstorm and seismic overlays. Restricted adds striped exclusion areas. Filters change visibility, so a hidden storm can still affect shields while the simulation runs.
4. Return to Command, then reopen Arrakis Scan. The local scenario restarts. No mission state is saved or sent.

## Ownership and integration

- Member 1 owns the dashboard. ArrakisScan.jsx passes the active filter Set, selected ID and onSelect callback to ArrakisMap. MapSection.jsx registers the camera buttons. Keep the Set immutable. Proceed retains its existing navigation callback and does not submit a site.
- Member 2 owns src/components/arrakis-map. Sector units are fictional. X increases east, Z increases south and Y is elevation. The origin is the centre. Use terrainHeight(x, z) for placement. The sector spans ±48 X and ±40 Z. No kilometre conversion is agreed.
- Member 3 supplies threat and shield information. The current mock is one storm and one seismic event, each with a path, radius, duration, offset and normalised severity. The threat schemas on main identify regions and sites. Agree on coordinate lookup, time origin, severity conversion and event expiry before replacing threats/events.js. Shield energy in the UI is a simulated fraction, distinct from integrity and energy capacity.
- Member 4 owns the API. VITE_API_BASE_URL defaults to http://127.0.0.1:8080/api. Existing region and site calls remain in ArrakisScan. A successful site list supplies the mapped count, which can differ from the 24 mock markers. Only matching site_id and nonblank region_name update initial panel metadata through data/siteAdapter.js. A user selection takes priority. Confirm coordinates, status vocabulary, risk units, resource quantities and update cadence before using live measurements.
- To replace mockLocations, update marker anchors, overlay fields and fleet routes together. These are currently initialised once. A streaming feed will need recomputation on snapshot changes and explicit handling of removed IDs. Maintain distinct live and demo labels.

## Rendering and regression checks

The terrain contains 138,240 triangles. Animation is demand-driven with a shared 30 Hz timer for the fleet and threats. Reduced motion freezes the scenario. The default view should settle without continuous WebGL draws. Check desktop and 390 px layouts, keyboard selection, pan, zoom, all filters together, context loss and remounts. Test sustained performance on the presentation laptop and touch gestures on a physical phone before presenting.

The map is a separate lazy chunk. Vite reports a chunk-size warning. Avoid preloading the scene on the opening screen. The offline database notice is expected without the API.
