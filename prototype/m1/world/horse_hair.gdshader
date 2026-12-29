shader_type spatial;
render_mode cull_disabled;
uniform vec4 hair_color : source_color;
uniform float lock_index;
uniform vec4 movement;
void vertex() {
	// The Chestnut materials are shared by the mane and the tail.
	if (VERTEX.z > 0.55) {
		float u = clamp((1.34 - VERTEX.y) * 0.83, 0.0, 1.0);
		float root = smoothstep(0.0, 0.42, u);
		float tip = smoothstep(0.57, 1.0, u);
		float seed = lock_index * 2.4;
		float wave = sin(6.0 * u + seed * 0.27 + movement.x * 1.8);
		float trail = mix(movement.y, movement.z, u);
		// Gather the roots into a dense fall, feather the tips at varied lengths.
		VERTEX.x *= 1.0 - root * 0.23 - tip * 0.38;
		VERTEX.x += root * (0.013 * wave + 0.006 * sin(seed + 10.0 * u));
		VERTEX.x += u*u * (trail + 0.024 * sin(2.4 * movement.x - 3.5 * u));
		VERTEX.y += tip * (0.09 + 0.056 * sin(seed));
		VERTEX.z += root * (0.047 + 0.018 * wave + 0.043 * movement.w);
	}
}
void fragment() {
	ALBEDO = mix(hair_color.rgb, vec3(0.024,0.010,0.007), 0.48);
	ROUGHNESS = 0.80;
	SPECULAR = 0.18;
}
