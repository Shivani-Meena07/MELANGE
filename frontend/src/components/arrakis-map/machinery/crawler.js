import { Object3D } from 'three';
import { groundPose } from './groundPose.js';

const steel = '#544339';
const brass = '#d58b39';
const tyre = '#241f1e';
const ivory = '#ffdf96';

// Local +Z is forward. Each part is submitted to a fleet-wide instance batch.
export function drawCrawler(pose, seconds, batch, chassis, part, ground = groundPose(pose)) {
  const { x, z, yaw, distance, moving } = pose;
  const { base, pitch, roll, height } = ground;
  chassis.position.set(x, base, z);
  chassis.rotation.set(pitch, yaw, roll, 'YXZ');
  chassis.updateMatrix();

  function box(u, y, v, w, h, d, color, spin = 0, layer = 'body') {
    part.position.set(u, y, v);
    part.rotation.set(spin, 0, 0);
    part.scale.set(w, h, d);
    part.updateMatrix();
    part.matrix.premultiply(chassis.matrix);
    batch(layer, part.matrix, color);
  }

  box(0, .39, 0, 1.25, .44, 2, steel);
  box(0, .66, -.07, 1.15, .19, 1.9, pose.status === 'disabled' ? steel : brass);
  box(0, .82, .48, .94, .25, .57, '#332c27');
  box(0, .84, .76, .8, .12, .045, '#89b3b5');
  box(0, .98, .48, 1.02, .09, .63, ivory);
  for (let i = 0; i < 6; i++) box(0, .79, -.8 + i * .15, .7, .1, .08, tyre);

  for (const sign of [-1, 1]) {
    const u = sign * .68;
    box(u, .34, 0, .37, .34, 1.96, tyre);
    box(u, .54, 0, .39, .1, 1.8, steel);
    box(u, .48, .97, .12, .15, .75, brass);
    box(sign * .4, .82, -.76, .14, .27, .15, steel);
    const blink = Math.sin(seconds * 6 + sign) > 0;
    const lamp = pose.status === 'disabled' ? '#272320'
      : pose.status === 'evacuating' ? (blink ? '#ff361a' : '#720d09')
      : pose.status === 'unloading' ? (blink ? '#9bfff5' : '#328e87')
      : moving && blink ? '#fff9b1' : '#fc750c';
    box(sign * .4, .99, -.76, .15, .08, .16, lamp, 0, 'light');

    // Independently suspended lower tread sections keep contact on uneven dunes.
    for (let i = 0; i < 10; i++) {
      const v = -.9 + i * .2;
      const floor = height(u, v);
      const top = base + .42 + Math.tan(roll) * u - Math.tan(pitch) * v;
      const h = Math.max(.13, top - floor);
      part.position.set(x + Math.cos(yaw) * u + Math.sin(yaw) * v,
        floor + h / 2, z - Math.sin(yaw) * u + Math.cos(yaw) * v);
      part.rotation.set(0, yaw, 0);
      part.scale.set(.39, h, .196);
      part.updateMatrix();
      batch('body', part.matrix, tyre);
      box(u, .61, v + distance % .2, .38, .065, .09, '#927453');
    }
  }

  // Fluted intake drum rotates about the transverse axle.
  for (let i = 0; i < 10; i++) {
    const a = (pose.drum ?? distance) / .28 + i * Math.PI / 5;
    box(0, .4 + .22 * Math.cos(a), 1.22 + .22 * Math.sin(a),
      1.32, .11, .17, i % 2 ? steel : brass, a);
  }
}

export function createRig() {
  return { chassis: new Object3D(), part: new Object3D() };
}
