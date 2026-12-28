// The neon style's backdrop, drawn on the phone's graphics chip. Every neon tube on the page is a real light here:
// it shines on raw steel, glints in the water on it, bends through the drops on the glass, and reflects in the wet floor.
const SHADER = `#version 300 es
precision highp float; out vec4 colour;
uniform vec2 res; uniform float dpr, floorY, time; uniform vec4 L[16], C[16], P[10]; uniform float I[16];
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f); return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 5; i++) { s += a*noise(p); p = p*2.03 + 17.1; a *= .5; } return s; }
float box(vec2 p, vec2 b, float r){ vec2 q = abs(p) - b + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
float lightAt(int i, vec2 p){ vec4 l = L[i]; return abs(box(p - l.xy, l.zw, min(C[i].a, min(l.z, l.w)))); }
vec2 toward(int i, vec2 p){ float d = lightAt(i, p); vec2 g = vec2(lightAt(i, p+vec2(1,0)) - d, lightAt(i, p+vec2(0,1)) - d); return -g * d; }

const vec2 PLATE = vec2(195., 236.);
float wetness(vec2 p){ float run = noise(vec2(p.x*.11, p.y*.006 + 3.)); return smoothstep(.42, .72, run*.75 + fbm(p*.017)*.45); }
float steel(vec2 p){ // height of the wall, in pixels
  float row = floor((p.y+34.)/PLATE.y); vec2 q = vec2(p.x + mod(row, 2.)*97., p.y+34.), c = mod(q, PLATE), e = min(c, PLATE-c); float edge = min(e.x, e.y);
  float h = fbm(p*.013)*15. + fbm(p*.09)*2.2 + noise(vec2(p.x*.05, p.y*1.7))*.42 + noise(p*.8)*.35;
  h -= 2.6*smoothstep(.6, .72, fbm(p*.05 + 40.));                       // rot and pits
  h -= 7.*(1.-smoothstep(1.2, 4., edge)); h += 1.4*smoothstep(12., 6., edge)*smoothstep(3., 5., edge); // seam, and its welded lip
  vec2 b = min(abs(c-vec2(17.)), min(abs(c-vec2(PLATE.x-17., 17.)), min(abs(c-vec2(17., PLATE.y-17.)), abs(c-PLATE+17.)))); // one bolt per corner
  vec2 k = vec2(min(c.x, PLATE.x-c.x), min(c.y, PLATE.y-c.y)) - 17.; float r = length(k); h += 5.*sqrt(max(0., 1.-r*r/42.)) - 1.6*smoothstep(3., 0., abs(r-8.));
  float w = wetness(p); h = mix(h, fbm(p*.013)*15. + noise(vec2(p.x*.16, p.y*.02))*3.4, w*.62);          // water fills the grain and runs in ribs
  return h;
}
vec3 lit(vec2 p, vec3 n, vec3 base, float gloss, float shine, float z){ // every tube, on one point of a surface
  vec3 sum = vec3(0.);
  for (int i = 0; i < 16; i++) { if (I[i] <= 0.) continue; vec2 t = toward(i, p); float d = length(t); vec3 l = normalize(vec3(t, z)); float fall = I[i] * (1. / (1. + d*d/2100.) + .075 / (1. + d*d/42000.));
    sum += C[i].rgb * fall * (base * max(dot(n, l), 0.) * 2.1 + shine * pow(max(dot(n, normalize(l + vec3(0,0,1))), 0.), gloss)); }
  return sum;
}
float panel(vec2 p){ float d = 1e4; for (int i = 0; i < 10; i++) if (P[i].z > 0.) d = min(d, box(p - P[i].xy, P[i].zw, 8.)); return d; }
vec3 glow(vec2 p){ vec3 s = vec3(0.); for (int i = 0; i < 16; i++) { if (I[i] <= 0.) continue; float d = lightAt(i, p); s += C[i].rgb * I[i] * (2.4*exp(-d*d/16.) + .42*exp(-d/20.)); } return s; }

vec3 wall(vec2 p){
  float h = steel(p); vec3 n = normalize(vec3(h - steel(p+vec2(1.,0)), h - steel(p+vec2(0,1.)), 1.15));
  float w = wetness(p), rot = smoothstep(.5, .74, fbm(p*.021 + 9.) + .25*noise(vec2(p.x*.09, p.y*.012))), soot = fbm(vec2(p.x*.02, p.y*.007) + 70.);
  vec3 base = mix(vec3(.2,.215,.23), vec3(.25,.105,.045), rot*.8) * (.35 + soot) * mix(1., .5, w);
  vec3 c = lit(p, n, base, mix(20., 120., w), mix(.38, 2.6, w) * (1. - rot*.6), 26.);
  // hard light through a slatted blind, from high on the right
  vec2 q = mat2(.94, .34, -.34, .94) * p; float slat = smoothstep(.1, .3, sin(q.y*.2)) * smoothstep(0., 90., q.x - 210. + 40.*noise(p*.01)) * smoothstep(640., 200., p.y);
  vec3 l = normalize(vec3(.75, -.7, .55)); c += slat * vec3(.62,.8,.95) * (base*1.9*max(dot(n,l), 0.) + mix(.05, .5, w)*pow(max(dot(n, normalize(l+vec3(0,0,1))), 0.), 40.));
  vec3 sky = normalize(vec3(-.35, -.8, .5)); c += vec3(.5,.66,.85) * (base * (.2 + 1.25*max(dot(n, sky), 0.)) + mix(.04, .3, w) * pow(max(dot(n, normalize(sky + vec3(0,0,1))), 0.), 26.)); // a cold sky, high up
  float s = panel(p - vec2(-3., 15.)); c *= 1. - .82*exp(-max(s, 0.)/15.);                                   // panels throw a shadow down the wall
  return c;
}
// Drops: x and y are the way the surface tilts, z is how much water is there.
vec3 drops(vec2 p, float size, float middle, float seed){
  vec2 g = floor(p/size), best = vec2(0.); float on = 0.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = g + vec2(x, y); float r = hash(c + seed); if (r > mix(middle, .62, smoothstep(46., 6., -panel((c+.5)*size)))) continue; vec2 at = (c + .5 + (vec2(hash(c+seed+3.), hash(c+seed+7.))-.5)*.75)*size; float rad = size*(.1 + .24*hash(c+seed+11.)*hash(c+seed+13.)); vec2 d = (p - at)/rad; d.y *= d.y < 0. ? .8 : 1.08; d.x *= 1. + .18*sin(at.y); float k = smoothstep(1.05, .85, length(d)); if (k > on) { on = k; best = d; } }
  return vec3(best, on);
}
vec3 glass(vec2 p, float inside){
  float smear = fbm(vec2(p.x*.012, p.y*.03) + 5.), film = fbm(p*.05 + 30.), haze = smoothstep(.45, .8, smear);
  vec3 c = vec3(.009,.012,.016) + .03*haze*vec3(.5,.66,.85) + lit(p, normalize(vec3(.1*(film-.5), .1*(smear-.5), 1.)), vec3(.018 + .07*haze), 12., .035 + .1*haze, 60.);
  float scratch = smoothstep(.985, 1., noise(vec2(p.x*.02 + p.y*.6, p.y*.004 - p.x*.09))) * .06; c += scratch * glow(p)*3. + scratch*.4;
  float edge = smoothstep(46., 6., inside);                                                                 // keep the middle clearer, for reading
  for (int k = 0; k < 3; k++) { float f = float(k); vec3 d = drops(p, 34. - 11.*f, .05 + .07*f, 5. + f*19.); if (d.z <= 0.) continue; vec3 n = normalize(vec3(d.xy*1.25, sqrt(max(.05, 1.-dot(d.xy, d.xy)))));
    vec3 through = lit(p - d.xy*70., vec3(0,0,1), vec3(.3), 6., .3, 70.) + lit(p, vec3(-n.xy, n.z), vec3(.05), 46., 2.2, 40.); c = mix(c, through*mix(.6, 1.15, edge) * (1.05 - .8*pow(length(d.xy), 3.)), d.z * mix(.5, 1., edge)); }
  float col = floor(p.x/47.), run = hash(vec2(col, 4.)), x = p.x - (col+.2+.6*hash(vec2(col, 8.)))*47. - 3.*sin(p.y*.05 + col) , top = hash(vec2(col, 6.))*500.; // water running down
  if (run > .45) { float t = smoothstep(2.6, .6, abs(x)) * smoothstep(top, top+90., p.y) * step(p.y, top+260.*run); vec3 n = normalize(vec3(x*.55, .1*sin(p.y*.3), 1.)); c += t * lit(p, n, vec3(.05), 60., 1.1, 34.) * mix(.35, 1., edge); }
  return c;
}
vec3 scene(vec2 p){ // a quick version, for the floor to reflect
  float d = panel(p); vec3 c = d < 0. ? vec3(.008,.01,.013) : vec3(.05,.062,.075)*(.4+fbm(p*.02)); return c + glow(p) + lit(p, vec3(0,0,1), vec3(d < 0. ? .015 : .09), 8., .02, 26.); }
vec3 ground(vec2 p){
  float t = (p.y - floorY)/(res.y - floorY), depth = 1./(.16 + t*1.1); vec2 g = vec2((p.x - res.x*.5)*depth*.35, depth*150.);
  float pool = smoothstep(.38, .56, fbm(g*.018 + 3.)), grit = fbm(g*.35); vec2 wave = (vec2(noise(g*.09 + time*.6), noise(g*.11 + 40. - time*.5)) - .5);
  for (int i = 0; i < 9; i++) { float f = float(i); vec2 at = vec2(hash(vec2(f, 1.))*res.x, floorY + (.12+.85*hash(vec2(f, 2.)))*(res.y-floorY)); vec2 q = (p-at)*vec2(1., 2.8); float r = length(q), R = 5. + 24.*fract(hash(vec2(f, 5.)) + time*.7); wave += pool * normalize(q+.01) * .55 * sin((r-R)*.9) * smoothstep(7., 0., abs(r-R)); } // rain rings
  vec3 sum = vec3(0.); float rough = mix(1., .13, pool);
  for (int i = 0; i < 14; i++) { float k = (float(i)+.5)/14. - .5; vec2 q = vec2(p.x + wave.x*mix(26., 13., pool) + (grit-.5)*34.*rough + k*7.*rough, floorY - (p.y-floorY)*1.75 + wave.y*34. + k*(170.*rough + 22.)*(.35+t)); sum += scene(q); }
  vec3 c = sum/14. * mix(.3, .92, pool) * (.55 + .45*smoothstep(1.1, 0., t));
  c += lit(p, normalize(vec3(wave*.25*pool + (grit-.5)*.7*(1.-pool), 1.)), vec3(.05)*(.4+grit)*(1.-.8*pool), 40., .22 + .5*pool, 30.);
  return c * smoothstep(-1., 9., p.y - floorY);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, res.y*dpr - gl_FragCoord.y)/dpr; float d = panel(p); vec3 c;
  if (d < 0.) c = glass(p, -d);
  else if (d < 7.) { // a worn steel frame, rounded over
    vec2 g = vec2(panel(p+vec2(1,0))-d, panel(p+vec2(0,1))-d); float a = d/7.; vec3 n = normalize(vec3(g*(a*2.-.7)*1.5 + (noise(p*.9)-.5)*.35, 1.)); float wear = fbm(p*.12);
    c = lit(p, n, vec3(.15,.16,.175)*(.3+wear), 34., 1.1*wear, 24.) + max(0., dot(n, normalize(vec3(.5,-.8,.6)))-.4)*vec3(.24,.29,.34)*(.35+wear); c *= smoothstep(0., 1.6, d)*smoothstep(7., 5.6, d); }
  else c = p.y > floorY ? ground(p) : wall(p);
  if (d > 7.) { float mist = fbm(p*.0075 + vec2(time*.02, 0.)); c += mist*mist*(glow(p)*.16 + lit(p, vec3(0,0,1), vec3(.05), 2., 0., 90.)); // steam, and rain in front of it
    vec2 q = vec2(p.x + p.y*.07, p.y); float col = floor(q.x/5.), v = fract(q.y/(90.+110.*hash(vec2(col, 1.))) + hash(vec2(col, 2.)) - time*3.), streak = step(.72, hash(vec2(col, floor(q.y/200.)+3.)))*smoothstep(.0, .16, v)*smoothstep(.3, .16, v)*smoothstep(.5, .0, abs(fract(q.x/5.)-.5)*3.); c += streak*(vec3(.02,.026,.032) + lit(p, vec3(0,0,1), vec3(.1), 2., 0., 60.)); }
  vec2 u = p/res - .5; c *= 1. - .75*dot(u, u); c = 1. - exp(-c*1.55); c = pow(c, vec3(.9)); c += (hash(p*dpr + time) - .5)*.02;
  colour = vec4(c, 1.);
}`;
const rgb = (hex) => [1, 3, 5].map((i) => (parseInt(hex.slice(i, i + 2), 16) / 255) ** 1.8);
const centre = (el, grow = 0) => { const b = el.getBoundingClientRect(); return [b.left + b.width / 2, b.top + b.height / 2, b.width / 2 + grow, b.height / 2 + grow]; };

/** Draws the scene behind `screen`. tubes: [selector, colour, strength, corner, inset]. floorY is where the wall meets the ground. */
export function neonScene(screen, tubes, floorY, time = 1.3) {
  const canvas = document.createElement('canvas'), dpr = devicePixelRatio, w = screen.clientWidth, h = screen.clientHeight;
  Object.assign(canvas, { className: 'scene', width: w * dpr, height: h * dpr }); screen.prepend(canvas);
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false }), program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, '#version 300 es\nin vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }'], [gl.FRAGMENT_SHADER, SHADER]]) { const s = gl.createShader(type); gl.shaderSource(s, source); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(program, s); }
  gl.linkProgram(program); if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program)); gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.bindAttribLocation(program, 0, 'a'); gl.vertexAttribPointer(gl.getAttribLocation(program, 'a'), 2, gl.FLOAT, false, 0, 0);
  const at = (name) => gl.getUniformLocation(program, name), L = new Float32Array(64), C = new Float32Array(64), I = new Float32Array(16), P = new Float32Array(40); let n = 0;
  for (const [query, colour, strength, corner = 12, inset = 0] of tubes) for (const el of screen.querySelectorAll(query)) { if (n > 15) break; const own = getComputedStyle(el).getPropertyValue('--own').trim(); L.set(centre(el, -inset), n * 4); C.set([...rgb(colour === 'own' ? own : colour), corner], n * 4); I[n++] = strength; }
  [...screen.querySelectorAll('.face, .btn')].slice(0, 10).forEach((el, i) => P.set(centre(el), i * 4));
  gl.uniform4fv(at('L'), L); gl.uniform4fv(at('C'), C); gl.uniform1fv(at('I'), I); gl.uniform4fv(at('P'), P); gl.uniform2f(at('res'), w, h); gl.uniform1f(at('dpr'), dpr); gl.uniform1f(at('floorY'), floorY); gl.uniform1f(at('time'), time);
  gl.viewport(0, 0, canvas.width, canvas.height); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.finish();
}
/** A tube bent round a sign, with blacked-out ends where the wire goes in, and clips holding it off the wall. */
export function tubeFrame(el, colour) {
  const { width: w, height: h } = el.getBoundingClientRect(), r = 18, m = 5, gap = w * 0.09, mid = w * 0.5;
  const d = `M${mid - gap} ${h - m}H${m + r}Q${m} ${h - m} ${m} ${h - m - r}V${m + r}Q${m} ${m} ${m + r} ${m}H${w - m - r}Q${w - m} ${m} ${w - m} ${m + r}V${h - m - r}Q${w - m} ${h - m} ${w - m - r} ${h - m}H${mid + gap}`;
  const line = (width, stroke, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" ${more}/>`;
  el.insertAdjacentHTML('beforeend', `<svg class="tube" width="${w}" height="${h}">${line(6, '#000', 'opacity=".7" transform="translate(2 8)" style="filter:blur(2px)"')}${line(22, colour, 'opacity=".28" style="filter:blur(8px)"')}${line(10, colour, 'opacity=".75" style="filter:blur(2px)"')}${line(6.5, colour)}${line(3, '#fff')}
    ${[mid - gap, mid + gap].map((x) => `<rect x="${x - 7}" y="${h - m - 5}" width="14" height="10" rx="3" fill="#0a0c0e" stroke="#4b555d"/>`).join('')}<path d="M${mid - gap + 7} ${h - m}Q${mid} ${h + 9} ${mid + gap - 7} ${h - m}" fill="none" stroke="#050607" stroke-width="3"/>
    ${[[w * 0.22, m], [w * 0.78, m], [w * 0.22, h - m], [w * 0.78, h - m]].map(([x, y]) => `<rect x="${x - 3}" y="${y - 6}" width="6" height="12" rx="2" fill="#aab6bf" stroke="#0a0c0e"/>`).join('')}</svg>`);
}
