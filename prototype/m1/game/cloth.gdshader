shader_type spatial;
render_mode cull_disabled;
uniform vec4 dye : source_color = vec4(0.53,0.09,0.05,1.0);
void vertex() {
	VERTEX.z+=UV.y*(.08*sin(UV.x*9.+TIME*1.2)+.14*sin(TIME*2.1+UV.y*5.));
	VERTEX.x+=UV.y*.08*sin(TIME*1.6+UV.y*7.);
}
void fragment() {
	vec2 q=vec2(UV.x-.5,(UV.y-.42)*2.3);
	float d=length(q);
	float a=atan(q.y,q.x);
	float star=.199+.058*cos(a*8.);
	float edge=min(UV.x,1.-UV.x);
	bool gold=abs(edge-.075)<.018 || abs(UV.y-.91)<.011 || abs(d-star)<.022 || d<.078;
	ALBEDO=(gold?vec3(.95,.62,.19):dye.rgb)*(.87+.13*cos(19.*UV.x));
	ROUGHNESS=.87;
}
