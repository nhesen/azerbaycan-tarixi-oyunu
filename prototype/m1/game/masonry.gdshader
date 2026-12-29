shader_type spatial;
render_mode diffuse_burley, specular_schlick_ggx;
uniform bool road = false;
varying vec3 p;
varying vec3 n;
float hash21(vec2 v) {
	vec3 q=fract(vec3(v.xyx)*vec3(.1321,.1193,.145));
	q+=dot(q,q.yzx+33.33);
	return fract((q.x+q.y)*q.z);
}
float grain(vec2 v) {
	vec2 i=floor(v);
	vec2 u=fract(v);
	u=u*u*(3.-2.*u);
	return mix(mix(hash21(i),hash21(i+vec2(1,0)),u.x),
	           mix(hash21(i+vec2(0,1)),hash21(i+1.),u.x),u.y);
}
void vertex() {
	p=(MODEL_MATRIX*vec4(VERTEX,1.)).xyz;
	n=normalize(MODEL_NORMAL_MATRIX*NORMAL);
}
void fragment() {
	vec2 uv = abs(n.y)>.58 ? p.xz : (abs(n.x)>.6 ? p.zy : p.xy);
	float wear=grain(uv*1.45)*.6+grain(uv*6.)*.25+grain(uv*26.)*.15;
	vec2 block=uv*(road ? vec2(1.48,2.4) : vec2(1.14,2.24));
	block.x+=floor(block.y)*.5;
	block+=.055*(wear-.5);
	vec2 seam = abs(fract(block)-.5);
	float edge = max(seam.x, seam.y);
	float joint = smoothstep(.443,.51,edge);
	float variation=hash21(floor(block));
	vec3 base=mix(vec3(.34,.279,.217),vec3(.69,.558,.411),variation*.54+wear*.46);
	base *= 1.-.37*joint;
	if (road) {
		float sand=grain(uv*.21);
		float path=1.-smoothstep(1.35,3.5,abs(p.x)+sand*.98+wear*.7);
		vec3 dirt=mix(vec3(.25,.203,.12),vec3(.60,.444,.277),sand*.53+wear*.47);
		base=mix(dirt,base*.92,path*(.62+.38*wear));
		base*=.79+.24*wear;
	} else {
		base*=mix(.61,1.,smoothstep(0.,1.3,p.y));
	}
	ALBEDO=base;
	ROUGHNESS=.93;
	SPECULAR=.2;
}
