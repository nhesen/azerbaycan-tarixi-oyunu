extends RefCounted
## Per-instance daylight finishes. Keep the GLBs, their LODs and the collision tree intact.

const ASHLAR := """
shader_type spatial;
uniform sampler2D stone : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D arm : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D relief : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform float relief_depth;
varying vec3 p;
void vertex() {
	p = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz;
}
void fragment() {
	vec3 base = texture(stone, UV).rgb * COLOR.rgb;
	vec3 orm = texture(arm, UV).rgb;
	float along = p.x + 0.81 * p.z;
	float wave = sin(along * 2.7) + 0.4 * sin(along * 5.1);
	float dust = 1.0 - smoothstep(0.0, 1.24 + 0.22 * wave, p.y);
	float run = smoothstep(1.06, 1.79, sin(along * 11.1 + wave + p.y * 0.15) + wave);
	run *= 1.0 - smoothstep(0.45, 2.2, p.y);
	ALBEDO = base * (vec3(1.0) - vec3(0.05, 0.12, 0.20) * dust - 0.13 * run);
	AO = orm.r;
	ROUGHNESS = mix(orm.g, 0.93, 0.35 * dust);
	METALLIC = orm.b;
	NORMAL_MAP = texture(relief, UV).rgb;
	NORMAL_MAP_DEPTH = relief_depth;
}
"""

const BARLEY := """
shader_type spatial;
render_mode cull_disabled;
uniform sampler2D blade : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
void vertex() {
	float patchiness = 0.5 * sin(VERTEX.x * 1.75 + VERTEX.z) + 0.5 * sin(VERTEX.z * 2.5);
	// This GLB's blade roots sit at UV.y = 0.875. Keep them on the terrain.
	VERTEX.y += (0.12 * patchiness - 0.025) * (1.0 - smoothstep(0.25, 0.87, UV.y));
	COLOR.rgb *= mix(vec3(1.06, 0.85, 0.68), vec3(0.78, 0.99, 0.87), 0.5 + 0.5 * patchiness);
}
void fragment() {
	ALBEDO = texture(blade, UV).rgb * COLOR.rgb;
	ROUGHNESS = 0.76;
}
"""

static func apply(gate: Node3D, land: Node3D) -> void:
	if gate.has_meta(&"_daylight_detail"):
		return
	gate.set_meta(&"_daylight_detail", true)
	var stone_shader := Shader.new()
	stone_shader.code = ASHLAR
	var finishes := {}
	for part in gate.get_children():
		if not part is MeshInstance3D:
			continue
		for i in part.mesh.get_surface_count():
			var src := part.mesh.surface_get_material(i) as StandardMaterial3D
			if not src:
				continue
			if not finishes.has(src):
				match src.resource_name:
					"Lamp glass":
						var glass := src.duplicate() as StandardMaterial3D
						glass.emission_energy_multiplier = 0.12
						glass.roughness = 0.5
						finishes[src] = glass
					"Absheron ashlar", "Dressed arch stones":
						var stone := ShaderMaterial.new()
						stone.shader = stone_shader
						stone.set_shader_parameter("stone", src.albedo_texture)
						stone.set_shader_parameter("arm", src.roughness_texture)
						stone.set_shader_parameter("relief", src.normal_texture)
						stone.set_shader_parameter("relief_depth", src.normal_scale)
						finishes[src] = stone
					_:
						continue
			part.set_surface_override_material(i, finishes[src])
	for part in land.get_children():
		if not part is MeshInstance3D:
			continue
		if part.name.begins_with("Coastal scrub"):
			# Stems and their corresponding leaves share the same origin.
			var p: Vector3 = part.position
			var width := 0.94 + 0.16 * sin(p.x + 1.43 * p.z)
			part.scale *= Vector3(width, 0.95 + 0.24 * sin(2.62 * p.x - p.z), width)
		elif part.name.begins_with("Foxtail"):
			var grass := ShaderMaterial.new()
			grass.shader = Shader.new()
			grass.shader.code = BARLEY
			grass.set_shader_parameter("blade", part.mesh.surface_get_material(0).albedo_texture)
			part.set_surface_override_material(0, grass)
			part.extra_cull_margin = 0.15
