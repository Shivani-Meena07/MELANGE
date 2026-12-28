import { MAX_PER_KIND } from '../data/adapter.js';

export const signals = /* glsl */ `
  uniform vec4 storms[${MAX_PER_KIND}];
  uniform vec4 worms[${MAX_PER_KIND}];
  uniform int stormCount;
  uniform int wormCount;
  uniform float eventTime;

  vec3 signals(vec3 base, vec2 p) {
    for (int i = 0; i < ${MAX_PER_KIND}; i++) {
      if (i >= stormCount) break;
      vec4 storm = storms[i];
      if (storm.w <= 0.) continue;
      vec2 q = p - storm.xy;
      float edge = length(q * vec2(.88, 1.16)) / storm.z
        + .045 * sin(q.y * 2. + eventTime) + .035 * cos(q.x * 2.6);
      float wind = q.x - eventTime * 1.6 + sin(q.y * 1.8);
      float haze = .48 + .13 * sin(wind * 2.) + .08 * sin(wind * 5. + q.y * 4.);
      base = mix(base, vec3(.81,.38,.12), storm.w * haze * (1. - smoothstep(.6,1.,edge)));
      float dash = step(.25, fract(atan(q.y, q.x + .00001) * 4.456));
      base = mix(base, vec3(1.,.71,.2), storm.w * dash * contour(edge,1.));
    }
    for (int i = 0; i < ${MAX_PER_KIND}; i++) {
      if (i >= wormCount) break;
      vec4 worm = worms[i];
      if (worm.w <= 0.) continue;
      vec2 q = p - worm.xy;
      float r = length(q) / worm.z;
      float wave = fract(r * 2. - eventTime * .63);
      float rings = 1. - smoothstep(.012,.065,abs(wave - .5));
      float wake = exp(-abs(q.y - q.x * .185) * 2.) * smoothstep(-.6,.4,q.x)
                 * (1. - smoothstep(0.,5.,q.x));
      float ripple = sin(q.x * 13. + eventTime * 9.) * wake;
      base *= 1. + .65 * ripple * worm.w;
      base = mix(base, vec3(1.,.09,.018), worm.w * (1. - smoothstep(.05,.23,r)));
      base = mix(base, vec3(1.,.29,.09), worm.w * rings * (1. - smoothstep(.55,1.,r)));
    }
    return base;
  }
`;
