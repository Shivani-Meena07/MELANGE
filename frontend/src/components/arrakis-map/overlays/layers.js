export const layers = /* glsl */ `
  uniform vec4 visibility;
  float contour(float value, float level) {
    float width = max(.001, fwidth(value));
    return 1. - smoothstep(.25, 1.25, abs(value - level) / width);
  }

  vec3 applyLayers(vec3 base, vec2 p) {
    float spice = resources.x;
    vec3 amber = mix(vec3(.86,.21,.012), vec3(1.,.79,.18), smoothstep(.24,.93,spice));
    vec3 color = mix(base, amber, visibility.x * .72 * smoothstep(0.,.92,spice));
    float seams = contour(spice,.24) + contour(spice,.61);
    color = mix(color, vec3(1.,.72,.12), visibility.x * .74 * min(1.,seams));

    // The three risk colours match the dashboard legend, converted to linear RGB.
    float level = max(max(hazard.r, hazard.g), hazard.b);
    vec3 tone = hazard.r >= level ? vec3(.178,.397,.107)
              : hazard.g >= level ? vec3(.863,.397,.018) : vec3(.597,.068,.034);
    float zone = .54 * smoothstep(.02,.42,level) + .68 * contour(level,.16);
    color = mix(color, tone, visibility.y * min(zone, .95));

    float activeRing = contour(resources.y,.34) + .5 * contour(resources.y,.46);
    color = mix(color, vec3(1.,.84,.42), visibility.z * min(1.,activeRing));

    float restricted = resources.z;
    float stripe = smoothstep(.25,.65,sin((p.x - p.y) * 8.));
    float boundary = contour(restricted,.28);
    float fill = smoothstep(.27,.32,restricted) * (.13 + .31 * stripe);
    return mix(color, vec3(1.,.052,.015), visibility.w * min(1.,boundary + fill));
  }
`;
