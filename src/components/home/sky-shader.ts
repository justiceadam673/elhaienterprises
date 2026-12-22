export const VERTEX = `#version 300 es
in vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }`;

/**
 * One full-screen picture: a sky lit by the sun's real height, and a solar farm running to the horizon.
 * uSun is the sun's elevation in degrees, uTrack how far through the daylight it is (0 sunrise, 1 sunset).
 */
export const FRAGMENT = `#version 300 es
precision highp float;
out vec4 frag;
uniform vec2 uRes;
uniform float uTime, uSun, uTrack, uScroll;
uniform vec2 uMouse;

float hash(vec2 p) { p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
float fbm(vec2 p) { return noise(p) * .55 + noise(p * 2.1 + 7.0) * .3 + noise(p * 4.3 + 3.0) * .15; }

vec3 skyColor(float y, float dx, float day, float glow) {
  vec3 night = mix(vec3(.040, .150, .165), vec3(.006, .026, .052), smoothstep(0.0, .50, y));
  vec3 noon = mix(vec3(.62, .82, .84), vec3(.015, .215, .335), smoothstep(-.06, .56, y));
  vec3 c = mix(night, noon, day);
  float near = exp(-dx * dx * 1.6);
  vec3 low = mix(vec3(.55, .13, .05), vec3(1.0, .62, .20), near);
  c = mix(c, low, glow * exp(-max(y, 0.0) * mix(6.5, 3.0, near)) * (.45 + .55 * near));
  return c;
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  float aspect = uRes.x / uRes.y;
  vec2 q = vec2((uv.x - .5) * aspect, uv.y);
  q += vec2(uMouse.x * .018, uMouse.y * .010);
  float horizon = .36 + uScroll * .16;

  float day = smoothstep(-4.0, 24.0, uSun);
  float glow = smoothstep(-15.0, -1.0, uSun) * (1.0 - .82 * smoothstep(8.0, 34.0, uSun));
  float narrow = smoothstep(1.3, .7, aspect);
  vec2 sun = vec2(mix(mix(.05, .47, uTrack), mix(-.36, .36, uTrack), narrow) * aspect, horizon + uSun / 90.0 * mix(.62, .72, narrow));
  float r = mix(.075, .058, narrow);
  float d = length(q - sun);
  vec3 sunCol = mix(vec3(1.0, .68, .22), vec3(1.0, .77, .27), smoothstep(0.0, 25.0, uSun));

  float y = q.y - horizon;
  vec3 col;
  // far hills, a little higher away from the middle
  float hill = (fbm(vec2(q.x * 2.2 + 4.0, 1.0)) - .30) * .085;
  if (y > hill) {
    col = skyColor(y, q.x - sun.x, day, glow);
    // stars
    vec2 sp = q * 150.0; vec2 id = floor(sp);
    float h = hash(id);
    float star = step(.988, h) * smoothstep(.42, .0, length(fract(sp) - .5));
    col += star * (1.0 - day) * (1.0 - glow * .7) * smoothstep(.04, .3, y) * (.45 + .55 * sin(uTime * 1.4 + h * 900.0));
    // thin high cloud
    float cl = smoothstep(.52, .86, fbm(vec2(q.x * 1.5 + uTime * .010, y * 7.0 + 2.0)));
    col = mix(col, mix(col * 1.35 + .02, sunCol, glow * exp(-abs(q.x - sun.x) * 1.4)), cl * .40 * (.25 + day * .75 + glow) * smoothstep(.0, .12, y));
    // sun
    float up = smoothstep(-6.0, -1.0, uSun);
    col += sunCol * up * (.030 / (d * d + .030)) * mix(.42, .26, day);
    col = mix(col, sunCol * 1.05 + .02, smoothstep(r + 1.6 / uRes.y, r - 1.6 / uRes.y, d));
  } else {
    vec3 far = skyColor(.02, q.x - sun.x, day, glow);
    vec3 land = mix(vec3(.010, .034, .030), vec3(.055, .175, .125), day);
    col = mix(land, far, .34);
    col = mix(skyColor(max(y, 0.0), q.x - sun.x, day, glow), col, smoothstep(0.0, 1.8 / uRes.y, hill - y));
    if (y < 0.0) {
      float z = .30 / (-y + .0025);
      vec2 w = vec2(q.x * z * 1.35, z + uTime * .28 + uScroll * 4.0);
      vec2 fw = fwidth(w);
      float fade = exp(-z * .034);
      // blocks of panels, with an access lane every fourth row
      vec2 cell = vec2(w.x / 1.5, w.y / 1.05);
      vec2 g = abs(fract(cell) - .5);
      vec2 aa = fw / vec2(1.5, 1.05);
      float panel = (1.0 - smoothstep(.465 - aa.x, .465 + aa.x, g.x)) * (1.0 - smoothstep(.40 - aa.y, .40 + aa.y, g.y));
      vec2 fine = abs(fract(cell * vec2(6.0, 4.0)) - .5);
      float lines = max(smoothstep(.46 - aa.x * 6.0, .5, fine.x), smoothstep(.45 - aa.y * 4.0, .5, fine.y));
      lines *= 1.0 - smoothstep(.10, .32, max(aa.x * 6.0, aa.y * 4.0) * .5);
      // glass: reflects the sky, with the sun smeared down the field
      vec3 refl = skyColor(.10 + .30 * min(1.0, -y * 2.4), q.x - sun.x, day, glow);
      vec3 glass = mix(vec3(.012, .045, .070), refl, .42 + .20 * fade);
      float streak = exp(-pow((q.x - sun.x) / (.05 + -y * .42), 2.0)) * smoothstep(-5.0, 3.0, uSun);
      float tilt = .55 + .45 * hash(floor(cell) + 11.0);
      glass += sunCol * streak * tilt * mix(1.05, .42, day);
      glass = mix(glass, glass * 1.5 + vec3(.02, .05, .045), lines * .5);
      vec3 ground = land * .7;
      // current running along the cable lanes towards you
      float lane = abs(fract(cell.x) - .5);
      float cable = 1.0 - smoothstep(.0, aa.x * 1.6 + .007, .5 - lane);
      float id = floor(cell.x + .5);
      float run = fract(w.y * .085 + uTime * (.14 + .1 * hash(vec2(id, 2.0))) + hash(vec2(id, 9.0)));
      float pulse = smoothstep(.80, 1.0, run) * step(.22, hash(vec2(id, 5.0)));
      vec3 lit = mix(ground, glass, panel);
      // light the pulses throw on the glass beside them
      lit += vec3(1.0, .66, .18) * pulse * exp(-(.5 - lane) * 9.0) * panel * fade * .30 * (1.0 - day * .7);
      lit += vec3(1.0, .74, .22) * cable * (pulse * 2.2 + .10) * sqrt(fade) * mix(1.0, .55, day);
      col = mix(col, lit, fade);
    }
  }
  // haze where land meets sky
  col += sunCol * glow * exp(-abs(y) * 34.0) * exp(-pow((q.x - sun.x) * 1.5, 2.0)) * .42;
  col += (hash(gl_FragCoord.xy + fract(uTime)) - .5) * .018;
  frag = vec4(pow(max(col, 0.0), vec3(.92)), 1.0);
}`;
