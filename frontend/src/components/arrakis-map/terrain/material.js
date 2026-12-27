import { signals } from '../threats/signals.js';
import { layers } from '../overlays/layers.js';

export const vertexShader = /* glsl */ `
  attribute vec3 resourceField;
  attribute vec3 riskField;
  attribute float rock;
  attribute float shade;
  varying vec3 world;
  varying vec3 slope;
  varying vec2 geology;
  varying vec3 resources;
  varying vec3 hazard;
  void main() {
    world = (modelMatrix * vec4(position, 1.)).xyz;
    slope = mat3(modelMatrix) * normal;
    resources = resourceField;
    hazard = riskField;
    geology = vec2(rock, shade);
    gl_Position = projectionMatrix * viewMatrix * vec4(world, 1.);
  }
`;

export const fragmentShader = /* glsl */ `
  varying vec3 world;
  varying vec3 slope;
  varying vec2 geology;
  varying vec3 resources;
  varying vec3 hazard;

  ${layers}
  ${signals}
  float grid(vec2 p) {
    vec2 d = abs(fract(p + .5) - .5) / max(fwidth(p), vec2(.0001));
    return 1. - smoothstep(.12, .92, min(d.x, d.y));
  }

  void main() {
    vec2 p = world.xz;
    float rock = geology.x;
    float phase = 25. * (p.x + .37 * p.y) + 3. * sin(p.y * 2. + p.x);
    float ripple = sin(phase) * (1. - smoothstep(1., 3., fwidth(phase)));
    vec3 n = normalize(slope + vec3(.085, 0., .03) * ripple * (1. - rock));
    float sun = max(dot(n, normalize(vec3(-1., .55, 0.))), 0.) * (1. - .87 * geology.y);
    vec3 sand = mix(vec3(.52,.225,.071), vec3(.86,.48,.185), smoothstep(-.6, 1.7, world.y));
    vec3 albedo = mix(sand, vec3(.28,.135,.066), rock);
    vec3 color = albedo * (vec3(.17,.135,.14) + sun * vec3(1.15,1.,.77));
    float grain = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(.06711,.00584))));
    color *= .94 + grain * .12;
    color = mix(color, vec3(.59,.32,.15), .21 * smoothstep(1., 28., -p.y));
    color = applyLayers(color, p);
    color = signals(color, p);
    float lines = grid(p / 4.) * .13 + grid(p / 16.) * .11;
    color = mix(color, vec3(1.,.72,.32), lines);
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
  }
`;
