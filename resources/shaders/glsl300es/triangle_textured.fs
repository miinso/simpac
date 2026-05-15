#version 300 es
precision mediump float;

in vec2 v_uv;
flat in float v_flags;

uniform sampler2D u_albedo;
uniform vec4 u_tint;

out vec4 fragColor;

void main() {
    vec4 c = texture(u_albedo, v_uv) * u_tint;

    // selection / hover overlay (matches strain renderer flag bits)
    if (v_flags >= 2.0) c.rgb = mix(c.rgb, vec3(1.0, 0.6, 0.0), 0.4); // selected
    else if (v_flags >= 1.0) c.rgb = mix(c.rgb, vec3(0.2, 0.8, 1.0), 0.3); // hovered

    fragColor = c;
}
