import { useContext, useLayoutEffect, useMemo, useRef } from 'react';
import { useThree } from '@react-three/fiber';
import { MapControls } from '@react-three/drei';
import { CameraContext } from './CameraContext.js';
import { cameraBounds, focusTarget, projectedZ } from './camera.js';
import { terrainHeight } from './terrain/terrain.js';

export default function CameraControls({ sites, onReady }) {
  const { camera, size, invalidate } = useThree();
  const register = useContext(CameraContext);
  const controls = useRef();
  const latest = useRef();
  const ready = useRef(onReady);
  useLayoutEffect(() => { ready.current = onReady; }, [onReady]);
  const previousScale = useRef(1);
  const scale = Math.max(size.width / 64, size.height / 36);

  const anchors = useMemo(() => sites.map(site => ({
    x: site.x, z: projectedZ(site, terrainHeight(site.x, site.z)),
  })), [sites]);

  function constrain() {
    const control = controls.current;
    if (!control) return;
    const limit = cameraBounds(size.width, size.height, camera.zoom, anchors);
    for (const axis of ['x', 'z']) {
      const value = control.target[axis];
      const bounded = Math.max(-limit[axis], Math.min(limit[axis], value));
      camera.position[axis] += bounded - value;
      control.target[axis] = bounded;
    }
  }

  useLayoutEffect(() => {
    latest.current = { sites, size, scale, constrain };
    camera.zoom *= scale / previousScale.current;
    previousScale.current = scale;
    constrain();
    camera.updateProjectionMatrix();
    invalidate();
  }, [sites, size, scale, camera, invalidate]);

  useLayoutEffect(() => {
    function move(factor, siteId) {
      const control = controls.current;
      if (!control) return false;
      const { sites, size, scale, constrain } = latest.current;
      if (factor === 0) {
        const site = sites.find(item => item.id === siteId);
        if (siteId !== undefined && !site) return false;
        const { x, z, zoom } = site
          ? focusTarget(site, terrainHeight(site.x, site.z), size, scale)
          : { x: 0, z: 0, zoom: scale };
        control.target.set(x, 0, z);
        camera.position.set(x, 64, z + 52);
        camera.zoom = zoom;
      } else {
        camera.zoom = Math.max(scale, Math.min(scale * 4, camera.zoom * factor));
      }
      constrain();
      camera.updateProjectionMatrix();
      control.update();
      invalidate();
      return true;
    }
    const api = {
      focusSite: id => typeof id === 'string' && move(0, id),
      zoomIn: () => move(1.3),
      zoomOut: () => move(1 / 1.3),
      resetCamera: () => move(0),
    };
    register?.({ adjust: move });
    ready.current?.(api);
    return () => {
      register?.(null);
      ready.current?.(null);
    };
  }, [camera, invalidate, register]);

  return <MapControls ref={controls} enableRotate={false} enableDamping={false}
    screenSpacePanning={false} minZoom={scale} maxZoom={scale * 4} onChange={constrain} />;
}
