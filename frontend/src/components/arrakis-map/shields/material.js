export const vertexShader = /* glsl */ `
  varying vec3 local;
  varying vec3 facing;
  void main() {
    local = position;
    facing = normalMatrix * normal;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.);
  }
`;

export const fragmentShader = /* glsl */ `
  varying vec3 local;
  varying vec3 facing;
  uniform float seconds;
  uniform float charge;
  uniform float integrity;
  uniform float activation;
  uniform float impact;
  uniform float bearing;

  float cells(vec2 p) {
    vec2 spacing = vec2(1.73205, 1.);
    vec2 a = mod(p, spacing) - spacing * .5;
    vec2 b = mod(p + spacing * .5, spacing) - spacing * .5;
    vec2 q = abs(dot(a,a) < dot(b,b) ? a : b);
    float edge = max(q.y, dot(q, vec2(.866025,.5)));
    float aa = max(.01, fwidth(edge));
    return smoothstep(.48 - aa, .48 + aa, edge);
  }

  void main() {
    vec3 n = normalize(local);
    float rim = pow(1. - abs(normalize(facing).z), 2.4);
    float pulse = .5 + .5 * sin(seconds * 2.7);
    float apron = 1. - smoothstep(.01,.065,abs(n.y));
    vec3 hit = vec3(cos(bearing)*.8, .6, sin(bearing)*.8);
    float d = distance(n, hit);
    float ripple = impact * (1. - smoothstep(.05,1.3,d))
                   * pow(.5 + .5 * cos(22.*d - seconds*9.), 4.);
    float mesh = cells(n.xz * 5.5 / (1. + max(n.y,0.)));
    float alpha = .07 + .73 * rim + .45 * apron + .17 * mesh * integrity + .65 * ripple;
    vec3 tint = mix(vec3(.04,.48,.74),vec3(.24,.93,1.), charge);
    tint = mix(vec3(.98,.43,.19), tint, integrity);
    tint = mix(tint,vec3(.9,1.,1.),clamp(ripple + rim * .55,0.,1.));
    gl_FragColor = vec4(tint, min(.95, alpha * activation * (.58 + .42*charge + .08*pulse)));
    #include <colorspace_fragment>
  }
`;
