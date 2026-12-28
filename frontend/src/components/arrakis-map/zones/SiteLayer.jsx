import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Object3D, Vector3 } from 'three';
import { terrainHeight } from '../terrain/terrain.js';
import './sites.css';

const colors = { Unknown: '#c4b59d', Active: '#ffbd40', Restricted: '#ff6045', Surveyed: '#ffe3ad' };

// One draw call for the terrain-mounted beacons. Project their tips only on rendered frames.
export function SiteLayer({ sites, buttons, projectedSites }) {
  const anchors = useMemo(() => sites.map(({ x, z }) => new Vector3(x, terrainHeight(x, z) + 1, z)), [sites]);
  const posts = useRef();
  const lastView = useRef({});
  const point = useRef(new Vector3());
  useLayoutEffect(() => {
    lastView.current = {};
    projectedSites.current.length = sites.length;
    const post = new Object3D();
    anchors.forEach((anchor, i) => {
      post.position.copy(anchor);
      post.position.y -= 0.5;
      post.updateMatrix();
      posts.current.setMatrixAt(i, post.matrix);
      posts.current.setColorAt(i, new Color(colors[sites[i].siteStatus]));
    });
    posts.current.instanceMatrix.needsUpdate = true;
    if (posts.current.instanceColor) posts.current.instanceColor.needsUpdate = true;
    posts.current.computeBoundingSphere();
  }, [anchors, sites]);

  useFrame(({ camera, size }) => {
    // North is locked. Only pan, zoom and viewport changes affect projections.
    const { x, z } = camera.position;
    const view = lastView.current;
    if (view.x === x && view.z === z && view.zoom === camera.zoom &&
        view.width === size.width && view.height === size.height) return;
    lastView.current = { x, z, zoom: camera.zoom, width: size.width, height: size.height };
    camera.updateMatrixWorld();
    anchors.forEach((anchor, i) => {
      const button = buttons.current[i];
      if (!button) return;
      const { x, y } = point.current.copy(anchor).project(camera);
      button.hidden = Math.abs(x) > 1 || Math.abs(y) > 1;
      if (button.hidden) {
        projectedSites.current[i] = null;
        return;
      }
      const left = (x + 1) * size.width / 2;
      const top = (1 - y) * size.height / 2;
      projectedSites.current[i] = { id: sites[i].id, left, top };
      button.style.transform = `translate3d(${left}px, ${top}px, 0) translate(-50%, -50%)`;
      button.style.visibility = "visible";
      const offset = Math.max(30, Math.min(size.width - 30, left)) - left;
      button.style.setProperty('--label-offset', `${offset}px`);
      button.style.setProperty('--label-bottom', top < 38 ? '-22px' : '100%');
    });
  });

  return (
    <instancedMesh ref={posts} args={[null, null, Math.max(1, anchors.length)]} count={anchors.length}>
      <cylinderGeometry args={[0.06, 0.09, 1, 6]} />
      <meshBasicMaterial />
    </instancedMesh>
  );
}

export function SiteButtons({ sites, buttons, selectedId, onSelect }) {
  const press = useRef(null);
  return sites.map((site, i) => (
    <button
      key={site.id}
      ref={node => { buttons.current[i] = node; }}
      type="button"
      className="sector-site"
      data-status={site.siteStatus}
      style={{ '--signal': colors[site.siteStatus] }}
      aria-pressed={selectedId === site.id}
      aria-label={`${site.id}, ${site.siteStatus}, ${site.resourcePotential == null ? 'potential unavailable' : site.resourcePotential + '% potential'}`}
      onPointerDown={event => {
        press.current = [event.clientX, event.clientY];
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={event => {
        if (!press.current) return;
        const [x, y] = press.current;
        if (Math.hypot(event.clientX - x, event.clientY - y) > 5) press.current = null;
      }}
      onPointerCancel={() => { press.current = null; }}
      onClick={event => {
        if (!event.detail || press.current) onSelect(site);
        press.current = null;
      }}
    >
      <span aria-hidden="true" />
      <small>{site.id}</small>
    </button>
  ));
}
