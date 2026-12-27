import { useLayoutEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Object3D, Vector3 } from 'three';
import { mockLocations } from '../data/mockLocations.js';
import { terrainHeight } from '../terrain/terrain.js';
import './sites.css';

const anchors = mockLocations.map(({ x, z }) => new Vector3(x, terrainHeight(x, z) + 1, z));
const colors = { Active: '#ffbd40', Restricted: '#ff6045', Surveyed: '#ffe3ad' };

// One draw call for the terrain-mounted beacons. Project their tips only on rendered frames.
export function SiteLayer({ buttons }) {
  const posts = useRef();
  const point = useRef(new Vector3());
  useLayoutEffect(() => {
    const post = new Object3D();
    anchors.forEach((anchor, i) => {
      post.position.copy(anchor);
      post.position.y -= 0.5;
      post.updateMatrix();
      posts.current.setMatrixAt(i, post.matrix);
      posts.current.setColorAt(i, new Color(colors[mockLocations[i].siteStatus]));
    });
    posts.current.instanceMatrix.needsUpdate = true;
    posts.current.instanceColor.needsUpdate = true;
  }, []);

  useFrame(({ camera, size }) => {
    camera.updateMatrixWorld();
    anchors.forEach((anchor, i) => {
      const button = buttons.current[i];
      if (!button) return;
      const { x, y } = point.current.copy(anchor).project(camera);
      button.hidden = Math.abs(x) > 1 || Math.abs(y) > 1;
      button.style.transform = `translate3d(${(x + 1) * size.width / 2}px, ${(1 - y) * size.height / 2}px, 0) translate(-50%, -50%)`;
    });
  });

  return (
    <instancedMesh ref={posts} args={[null, null, anchors.length]}>
      <cylinderGeometry args={[0.06, 0.09, 1, 6]} />
      <meshBasicMaterial />
    </instancedMesh>
  );
}

export function SiteButtons({ buttons, selectedId, onSelect }) {
  const press = useRef(null);
  return mockLocations.map((site, i) => (
    <button
      key={site.id}
      ref={node => { buttons.current[i] = node; }}
      type="button"
      className="sector-site"
      data-status={site.siteStatus}
      style={{ '--signal': colors[site.siteStatus] }}
      aria-pressed={selectedId === site.id}
      aria-label={`${site.id}, ${site.siteStatus}, ${site.resourcePotential}% potential`}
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
