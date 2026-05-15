#version 300 es
precision mediump float;

// per-instance (divisor=1)
in vec3 a_p0;
in vec3 a_p1;
in vec3 a_p2;
in vec2 a_uv0;
in vec2 a_uv1;
in vec2 a_uv2;
in float a_flags;

uniform mat4 u_viewproj;

out vec2 v_uv;
flat out float v_flags;

void main() {
    vec3 pos = (gl_VertexID == 0) ? a_p0 : (gl_VertexID == 1) ? a_p1 : a_p2;
    v_uv     = (gl_VertexID == 0) ? a_uv0 : (gl_VertexID == 1) ? a_uv1 : a_uv2;
    v_flags  = a_flags;
    gl_Position = u_viewproj * vec4(pos, 1.0);
}
