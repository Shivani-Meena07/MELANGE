import { groundPose } from './groundPose.js';

// Presentation only. Approach the last received transform, never extrapolate a route.
export function interpolatePose(unit, previous, delta, reduced = false) {
  const { x, z, yaw, status } = unit;
  const moving = ['moving', 'harvesting', 'evacuating'].includes(status);
  const alpha = reduced || !previous || !moving ? 1 : 1 - Math.exp(-12 * delta);
  const dx = previous ? x - previous.x : 0;
  const dz = previous ? z - previous.z : 0;
  const turn = previous ? yaw - previous.yaw : 0;
  const travel = moving && !reduced ? Math.hypot(dx, dz) * alpha : 0;
  return {
    x: x - dx * (1 - alpha), z: z - dz * (1 - alpha),
    yaw: alpha === 1 ? yaw : previous.yaw + alpha * Math.atan2(Math.sin(turn), Math.cos(turn)),
    distance: (previous?.distance ?? 0) + travel,
    drum: (previous?.drum ?? 0) + (status === 'harvesting' && !reduced ? delta * .6 : 0),
    moving, status,
  };
}

export function sampleUnit(unit, last, time, delta, reduced) {
  const frame = unit.sample ? unit.sample(time) : {
    pose: interpolatePose(unit, last?.pose, delta, reduced),
    shield: unit.shield,
    mission: unit.mission,
  };
  const { x, z, yaw } = frame.pose;
  const unchanged = last && x === last.pose.x && z === last.pose.z && yaw === last.pose.yaw;
  frame.ground = unchanged ? last.ground : groundPose(frame.pose);
  return frame;
}
