/* TON 618: the galaxy. Raw WebGL2, no library.
   Pass 1  the black hole: every pixel follows a light ray bent by gravity.
   Pass 2  one star per note, bent around the hole as well.
   Pass 3  bloom, tone mapping, grain. */
'use strict';

/* name, colour, notes in Free / Premium / Premium Plus. Taken from the vault. */
const SUBJECTS = [
  ['Roblox notes', 'Notes Roblox', '#fbbf24', 14267, 14267, 14267],
  ['Roblox code', 'Code Roblox', '#38bdf8', 13059, 61654, 115379],
  ['Roblox projects', 'Projets Roblox', '#5eead4', 815, 3947, 5965],
  ['Roblox reference', 'Référence Roblox', '#a78bfa', 6834, 6834, 6834],
  ['Roblox answers', 'Réponses Roblox', '#f472b6', 1772, 8347, 15619],
  ['Game making answers', 'Réponses création de jeux', '#4ade80', 4904, 23094, 43215],
  ['Blender answers', 'Réponses Blender', '#fb923c', 7970, 37547, 70260],
  ['3D graphics answers', 'Réponses graphismes 3D', '#818cf8', 348, 1639, 3067],
  ['Sound answers', 'Réponses son', '#e879f9', 981, 4626, 8659],
  ['Blender manual', 'Manuel de Blender', '#fde68a', 352, 1653, 3093],
  ['Blender code', 'Scripts Blender', '#ff6b57', 2755, 10906, 21395],
  ['Effects and shaders', 'Effets et shaders', '#bef264', 665, 2270, 4881],
  ['Design answers', 'Réponses design', '#fb7185', 2482, 11688, 21873],
  ['Interface answers', 'Réponses interface', '#22d3ee', 2562, 12072, 22589],
  ['Photo and video', 'Photo et vidéo', '#fcd34d', 2592, 12207, 22844],
  ['Worlds and stories', 'Mondes et histoires', '#c084fc', 3414, 16088, 30106],
  ['Programming answers', 'Réponses programmation', '#93c5fd', 4570, 21517, 40266],
].map(([en, fr, color, free, premium, plus]) => ({ en, fr, color, n: [free, premium, plus] }));
const TOTALS = [0, 1, 2].map(v => SUBJECTS.reduce((a, s) => a + s.n[v], 0)); // 70342, 250356, 450312

function createGalaxy(canvas, { still = false } = {}) {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' });
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) return null;
  gl.getExtension('OES_texture_float_linear');
  const TAN = Math.tan(45 * Math.PI / 360), TAU = Math.PI * 2, K = SUBJECTS.length;

  /* ---------- shaders ---------- */
  const QUAD = `#version 300 es
  out vec2 uv;void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(uv*2.-1.,0,1);}`;

  const HOLE = `#version 300 es
  precision highp float;in vec2 uv;out vec4 o;
  uniform vec3 uEye,uR,uU,uF;uniform vec2 uOff;uniform float uTan,uAspect,uT;
  float h(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
  float n(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
    return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1)),f.x),f.y),f.z);}
  const float IN=2.7,OUT=11.8;
  float streak(float a,float r){vec2 c=vec2(cos(a),sin(a));
    float w=n(vec3(c*1.3,r*2.1))*.42+n(vec3(c*2.6+9.,r*6.))*.33+n(vec3(c*4.5+3.,r*17.))*.25;
    float g=pow(n(vec3(c*13.+5.,r*26.)),14.)*2.2;           /* grains of hot matter */
    return smoothstep(.24,.82,w)+g;}
  vec4 disk(vec3 q,vec3 d){
    float r=length(q.xz);if(r<IN||r>OUT)return vec4(0);
    float a=atan(q.z,q.x),w=2.6/pow(r,1.5),P=26.;
    float c1=fract(uT/P),c2=fract(uT/P+.5);
    float s=mix(streak(a+w*P*(c1-.5),r),streak(a+w*P*(c2-.5)+2.,r),abs(2.*c1-1.));
    float u=(r-IN)/(OUT-IN);
    vec3 c=mix(vec3(1.,.72,.40)*1.5,vec3(1.,.40,.11)*.85,smoothstep(0.,.24,u));
    c=mix(c,vec3(.62,.1,.09)*.62,smoothstep(.2,.52,u));
    c=mix(c,vec3(.26,.035,.2)*.42,smoothstep(.5,.95,u));
    vec3 v=normalize(vec3(q.z,0,-q.x));float b=sqrt(.5/r);
    float g=sqrt(1.-b*b)/(1.+b*dot(v,normalize(d)));          /* side coming at us is brighter */
    float e=smoothstep(0.,.05,u)*smoothstep(1.,.62,u);
    c=c*(.1+s*1.25)*pow(g,3.6);
    c=mix(c,vec3(dot(c,vec3(.33)))*vec3(1.1,1.,.9),smoothstep(1.5,5.,c.r)*.6);
    return vec4(c*e,clamp((.35+s*.75)*e*mix(1.,.6,u),0.,1.));}
  void main(){
    vec2 p2=uv*2.-1.-uOff;
    vec3 d=normalize(uF+uR*p2.x*uTan*uAspect+uU*p2.y*uTan),p=uEye,col=vec3(0);
    float R=14.,T=1.,near=99.,b=dot(p,d),c=dot(p,p)-R*R,D=b*b-c;bool hole=false;
    if(!(c>0.&&(D<0.||b>0.))){
      if(c>0.)p+=d*(-b-sqrt(D));
      vec3 L=cross(p,d);float h2=dot(L,L);
      for(int i=0;i<130;i++){
        float r=length(p);near=min(near,r);
        if(r<1.02){hole=true;break;}
        if(r>R+.3&&dot(p,d)>0.)break;
        float dt=clamp(r*.12-.03,.05,1.3);
        vec3 q=p;d+=-1.5*h2*p/(r*r*r*r*r)*dt;p+=d*dt;
        if(q.y*p.y<0.){vec4 s=disk(mix(q,p,q.y/(q.y-p.y)),d);col+=s.rgb*T;T*=1.-s.a;if(T<.02)break;}
        vec2 g=p.xz-q.xz;float t=-dot(q.xz,g)/max(dot(g,g),1e-5);
        if(t>0.&&t<1.){vec3 m=mix(q,p,t);float y=abs(m.y),k=.1+.035*y,l=length(m.xz);
          col+=vec3(.3,.34,1.)*.3*exp(-l*l/(k*k))*smoothstep(1.,2.2,y)*smoothstep(13.5,3.,y)*(.7+.3*n(vec3(0,y*2.-uT*2.,0)))*T;}
      }
      float x=(near-1.5)/.045;if(!hole)col+=vec3(1.,.62,.34)*.55*exp(-x*x)*T;
    }
    if(!hole){d=normalize(d);                                  /* faint gas, bent too */
      float a=n(d*2.3+4.)*.6+n(d*5.1)*.4,z=n(d*3.1+20.);
      col+=T*(vec3(.012,.008,.026)*smoothstep(.35,.9,a)+vec3(.020,.005,.010)*smoothstep(.55,.95,z)+vec3(.002,.010,.013)*smoothstep(.5,.9,n(d*2.7-9.)));}
    o=vec4(col,1.);}`;

  const STAR_V = `#version 300 es
  precision highp float;layout(location=0)in vec4 a;layout(location=1)in uint k;
  uniform vec3 uEye,uR,uU,uF,uCol[${K}];uniform ivec2 uPick;uniform vec2 uOff;uniform float uTan,uAspect,uT,uW[${K}],uIntro,uPull,uPx,uH,uLum,uFar;
  out vec3 c;flat out float big;
  float h(float x){return fract(sin(x*127.1)*43758.5453);}
  void main(){
    float s1=a.w,s2=h(a.w+.31),s3=h(a.w+.77),w=uFar>.5?1.:uW[k];
    float r=a.x,th=a.y-uT*.012,y=a.z,tail=1.;
    float hot=0.;
    if(uFar<.5){
      float i=clamp(uIntro*1.7-s2*.7,0.,1.);i=1.-pow(1.-i,4.);
      th+=(1.-i)*4.5;r=mix(1.5+s1*2.,r,i);y*=i;
    }
    if(uFar>1.5){                                              /* a note Claude opens: a comet that spirals into the hole */
      float j=float(gl_VertexID%240)/240.,q=uPull*.15-a.w*1.1;
      if(q<0.){gl_Position=vec4(9,9,9,1);c=vec3(0);big=0.;gl_PointSize=1.;return;}
      q=fract(q)*1.16-j*.16;
      float e=pow(clamp(q,0.,1.),1.5),L=log(a.x/2.3);
      r=a.x*exp(-L*e);th=a.y-uT*.012-L*e*2.3;y=a.z*(1.-e)+.06;
      tail=step(0.,q)*step(q,1.)*smoothstep(0.,.1,q)*pow(1.-j,2.2);hot=1.-smoothstep(0.,.05,j);
    }
    vec3 v=vec3(cos(th)*r,y,sin(th)*r)-(uFar>.5&&uFar<1.5?vec3(0):uEye);
    v=vec3(dot(v,uR),dot(v,uU),dot(v,uF));
    /* gravitational lens around the hole */
    vec3 C=vec3(dot(-uEye,uR),dot(-uEye,uU),dot(-uEye,uF));float Dl=length(C);vec3 H=C/Dl;
    float z=dot(v,H);
    if(z>Dl){vec3 q=(v-H*z)*Dl/z;float b=max(length(q),1e-4),E=2.*Dl*(z-Dl)/z;
      float B=.5*(b+sqrt(b*b+4.*E));v=H*z+q/b*max(B,2.75*smoothstep(0.,3.,z-Dl))*z/Dl;}
    float dep=v.z;
    if(dep<.6){gl_Position=vec4(9,9,9,1);c=vec3(0);big=0.;gl_PointSize=1.;return;}
    gl_Position=vec4(v.x/(uTan*uAspect)+uOff.x*dep,v.y/uTan+uOff.y*dep,0,dep);
    float m=pow(s2,18.);                                       /* a few giants, many small */
    float wd=(.024+.035*s3*s3+.15*m);
    if(uFar>1.5)wd=.035+.03*hot+.02*tail;else if(uFar>.5)wd=(.0011+.0035*m)*dep;
    float px=wd/dep*uH/uTan*.5;
    float ps=clamp(px,1.25*uPx,15.*uPx);
    float lum=min(px*px/(ps*ps),1.)*(.55+.9*s1+m*2.5);
    if(uFar<1.5)lum*=.82+.18*sin(uT*(.6+2.*s3)+s1*60.);else lum=min(px*px/(ps*ps),1.)*tail*(.9+2.6*hot);
    lum*=smoothstep(.6,5.,dep);
    vec3 b=uFar>1.5?mix(uCol[int(a.w*977.)%2==0?uPick.x:uPick.y],vec3(1.,.96,.9),.25+.6*hot):uFar>.5?mix(vec3(.75,.82,1.),vec3(1.,.84,.7),s3):mix(uCol[k],vec3(1.,.95,.92),s3*s3*.62);
    lum*=uFar>1.5?1.:uFar>.5?1.2:w*uLum;
    big=smoothstep(3.*uPx,6.*uPx,ps);gl_PointSize=ps*(1.+big*.8);
    c=b*lum;}`;
  const STAR_F = `#version 300 es
  precision mediump float;in vec3 c;flat in float big;out vec4 o;
  void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;
    float a=mix(1.-d*d*.6,exp(-d*d*16.)*1.7+.22*pow(1.-d,2.),big);o=vec4(c*a,1.);}`;

  const DOWN = `#version 300 es
  precision highp float;in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 p;uniform float first;
  vec3 s(float x,float y){vec3 c=min(texture(t,uv+vec2(x,y)*p).rgb,vec3(14));return first>.5?c*smoothstep(.5,2.2,max(c.r,max(c.g,c.b))):c;}
  void main(){o=vec4(s(0.,0.)*.25+(s(-1.,-1.)+s(1.,-1.)+s(-1.,1.)+s(1.,1.))*.125+(s(-2.,0.)+s(2.,0.)+s(0.,2.)+s(0.,-2.))*.0625,1.);}`;
  const UP = `#version 300 es
  precision highp float;in vec2 uv;out vec4 o;uniform sampler2D t;uniform vec2 p;
  void main(){vec3 c=texture(t,uv).rgb*4.;
    for(int i=0;i<4;i++){float s=i<2?-1.:1.;c+=texture(t,uv+p*(i%2==0?vec2(s,0):vec2(0,s))).rgb*2.;c+=texture(t,uv+p*vec2(i%2==0?1.:-1.,s)).rgb;}
    o=vec4(c/16.,1.);}`;
  const COPY = `#version 300 es
  precision highp float;in vec2 uv;out vec4 o;uniform sampler2D t;void main(){o=vec4(texture(t,uv).rgb,1.);}`;
  const FINAL = `#version 300 es
  precision highp float;in vec2 uv;out vec4 o;uniform sampler2D t,b;uniform float uGain,uT;
  vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
  void main(){vec3 c=texture(t,uv).rgb+texture(b,uv).rgb*.05;
    vec2 q=uv-.5;c*=uGain*(1.-dot(q,q)*.75);c=aces(c*1.05);c=pow(c,vec3(1./2.2));
    c+=vec3(.012,.010,.020)*(1.-c);                            /* page black, never dead black */
    c+=(fract(sin(dot(gl_FragCoord.xy+fract(uT)*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.016;o=vec4(c,1.);}`;

  const prog = (v, f) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x);
      if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(x));
      gl.attachShader(p, x);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  let P;
  try { P = { hole: prog(QUAD, HOLE), star: prog(STAR_V, STAR_F), down: prog(QUAD, DOWN), up: prog(QUAD, UP), copy: prog(QUAD, COPY), final: prog(QUAD, FINAL) }; }
  catch (e) { console.error(e); return null; }

  /* ---------- one star per note ---------- */
  let seed = 618;
  const rnd = () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  const gauss = () => (rnd() + rnd() + rnd() + rnd() - 2) * 1.2;
  const TWIST = 1.75, share = SUBJECTS.map(s => Math.pow(s.n[2], .55)), sum = share.reduce((a, b) => a + b);
  const arms = []; let at = 0;
  share.forEach(w => { const width = w / sum * TAU; arms.push({ mid: at + width / 2, width }); at += width; });
  const N = TOTALS[2], stars = new Float32Array(N * 4), kinds = new Uint8Array(N);
  const clumps = SUBJECTS.map((s, k) => Array.from({ length: 6 + (s.n[2] / 900 | 0) }, () => { const r = 11 + 19 * Math.pow(rnd(), .8); return [r, arms[k].mid + (rnd() - .5) * arms[k].width, .25 + rnd() * .8]; }));
  let i = 0;
  /* the first 70,342 stars are the Free version, the next ones Premium, then Premium Plus */
  for (let tier = 0; tier < 3; tier++) {
    const from = i;
    SUBJECTS.forEach((s, k) => { for (let j = s.n[tier] - (tier ? s.n[tier - 1] : 0); j--;) kinds[i++] = k; });
    for (let j = i - 1; j > from; j--) { const q = from + (rnd() * (j - from + 1) | 0), t = kinds[j]; kinds[j] = kinds[q]; kinds[q] = t; }
  }
  for (i = 0; i < N; i++) {
    const k = kinds[i], a = arms[k]; let r, t, y;
    const roll = rnd();
    if (roll < .2) { const c = clumps[k][rnd() * clumps[k].length | 0]; r = c[0] + gauss() * c[2]; t = c[1] + gauss() * c[2] / c[0]; y = gauss() * .35; }
    else if (roll < .965) { r = 10.4 + 20.5 * Math.pow(rnd(), .78) + gauss() * .9; t = a.mid + (rnd() - .5) * a.width + gauss() * .045; y = gauss() * (.22 + r * .012); }
    else { r = 11 + 32 * rnd(); t = a.mid + gauss() * .5; y = gauss() * 1.8; }
    r = Math.max(r, 9.6 + rnd());
    stars.set([r, t + TWIST * Math.log(r / 10), y, rnd()], i * 4);
  }
  const FAR = 5000, far = new Float32Array(FAR * 4);
  for (i = 0; i < FAR; i++) { const u = rnd() * 2 - 1; far.set([Math.sqrt(1 - u * u) * 400, rnd() * TAU, u * 400, rnd()], i * 4); }
  const FALL = 34, TAIL = 240, fall = new Float32Array(FALL * TAIL * 4);
  for (i = 0; i < FALL; i++) { const c = [15 + rnd() * 13, rnd() * TAU, gauss() * .5, i / FALL]; for (let j = 0; j < TAIL; j++) fall.set(c, (i * TAIL + j) * 4); }
  const vao = (data, k) => {
    const v = gl.createVertexArray(); gl.bindVertexArray(v);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 0, 0);
    if (k) { gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, k, gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribIPointer(1, 1, gl.UNSIGNED_BYTE, 0, 0); }
    return v;
  };
  const starVao = vao(stars, kinds), farVao = vao(far), fallVao = vao(fall), quad = gl.createVertexArray();
  const lin = c => { c /= 255; return c <= .04045 ? c / 12.92 : ((c + .055) / 1.055) ** 2.4; };
  const colors = new Float32Array(SUBJECTS.flatMap(s => [1, 3, 5].map(o => lin(parseInt(s.color.slice(o, o + 2), 16)))));

  /* ---------- buffers ---------- */
  const target = () => ({ t: gl.createTexture(), f: gl.createFramebuffer(), w: 0, h: 0 });
  const size = (b, w, h) => {
    if (b.w === w && b.h === h) return; b.w = w; b.h = h;
    gl.bindTexture(gl.TEXTURE_2D, b.t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    for (const [a, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, a, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, b.f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, b.t, 0);
  };
  const hole = target(), main = target(), mips = Array.from({ length: 6 }, target);
  const LEVELS = [[2, 1], [1.5, .8], [1.25, .6], [1, .5], [.8, .4]]; // pixel ratio, scale of the hole
  let level = innerWidth < 800 ? 1 : 0, W = 1, H = 1;
  const resize = () => {
    const w = canvas.clientWidth || innerWidth, h = canvas.clientHeight || innerHeight;
    let q = Math.min(devicePixelRatio || 1, LEVELS[level][0]); if (LEVELS[level][0] < 1) q = LEVELS[level][0];
    q = Math.min(q, Math.sqrt(4.2e6 / (w * h)));
    W = Math.max(2, w * q | 0); H = Math.max(2, h * q | 0);
    if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    size(main, W, H); size(hole, Math.max(2, W * LEVELS[level][1] | 0), Math.max(2, H * LEVELS[level][1] | 0));
    let x = W, y = H; mips.forEach(m => { x = Math.max(2, x >> 1); y = Math.max(2, y >> 1); size(m, x, y); });
  };

  /* ---------- camera ---------- */
  const api = {
    cam: { dist: 60, elev: 40, azim: 0, ox: 0, oy: 0, roll: 0, gain: 1 },
    weights: new Float32Array(K).fill(1), count: N, pull: 0, pick: [0, 1], intro: still ? 1 : 0, time: 40, subjects: SUBJECTS, onframe: null, drawn: N,
  };
  const now = { ...api.cam }, w = new Float32Array(K).fill(1); let shown = still ? N : 0, first = true;
  let eye, R, U, F, aspect;
  const basis = () => {
    const e = now.elev * Math.PI / 180, a = now.azim * Math.PI / 180, r = now.roll * Math.PI / 180, ce = Math.cos(e), se = Math.sin(e), ca = Math.cos(a), sa = Math.sin(a);
    eye = [sa * ce * now.dist, se * now.dist, ca * ce * now.dist]; F = [-sa * ce, -se, -ca * ce];
    const r0 = [ca, 0, -sa], u0 = [-sa * se, ce, -ca * se], c = Math.cos(r), s = Math.sin(r);
    R = r0.map((v, j) => v * c + u0[j] * s); U = r0.map((v, j) => u0[j] * c - v * s);
  };
  const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /* where the name of a subject sits on screen, in CSS pixels */
  api.place = k => {
    const r = 21, t = arms[k].mid + TWIST * Math.log(r / 10) - api.time * .012, v = [Math.cos(t) * r - eye[0], -eye[1], Math.sin(t) * r - eye[2]], z = dot(v, F);
    if (z < 2) return null;
    return [((dot(v, R) / z / TAN / aspect + now.ox) * .5 + .5) * canvas.clientWidth, (.5 - (dot(v, U) / z / TAN + now.oy) * .5) * canvas.clientHeight];
  };
  /* camera distance that gives the shadow of the hole this radius, in CSS pixels */
  api.distFor = px => 2.6 / px * canvas.clientHeight / 2 / TAN;

  const common = u => {
    gl.uniform3fv(u.uEye, eye); gl.uniform3fv(u.uR, R); gl.uniform3fv(u.uU, U); gl.uniform3fv(u.uF, F);
    gl.uniform2f(u.uOff, now.ox, now.oy); gl.uniform1f(u.uTan, TAN); gl.uniform1f(u.uAspect, aspect); gl.uniform1f(u.uT, api.time);
  };
  const into = (b, W, H) => { gl.bindFramebuffer(gl.FRAMEBUFFER, b); gl.viewport(0, 0, W, H); };
  const tex = (t, n = 0) => { gl.activeTexture(gl.TEXTURE0 + n); gl.bindTexture(gl.TEXTURE_2D, t); };
  const tri = () => { gl.bindVertexArray(quad); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  const draw = (dt, raw) => {
    const k = first || still ? 1 : 1 - Math.exp(-dt * 4.2); first = false;
    for (const x in now) now[x] += (api.cam[x] - now[x]) * k;
    for (let j = 0; j < K; j++) w[j] += (api.weights[j] - w[j]) * (still ? 1 : 1 - Math.exp(-dt * 6));
    if (!still) { api.time += dt; api.intro = Math.min(1, api.intro + Math.min(raw, .5) / 3.4); if (api.pull) api.pull += dt; }
    shown += (api.count - shown) * (still ? 1 : 1 - Math.exp(-dt * 5)); if (Math.abs(shown - api.count) < 60) shown = api.count;
    api.drawn = Math.round(shown);
    resize(); aspect = W / H; basis();

    gl.disable(gl.BLEND);
    into(hole.f, hole.w, hole.h); gl.useProgram(P.hole.p); common(P.hole.u); tri();
    into(main.f, W, H); gl.useProgram(P.copy.p); tex(hole.t); tri();
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE);
    const s = P.star; gl.useProgram(s.p); common(s.u);
    gl.uniform3fv(s.u.uCol, colors); gl.uniform1fv(s.u.uW, w); gl.uniform1f(s.u.uIntro, api.intro); gl.uniform1f(s.u.uPull, api.pull);
    gl.uniform1f(s.u.uPx, Math.max(.8, H / (canvas.clientHeight || H))); gl.uniform1f(s.u.uH, H); gl.uniform1f(s.u.uLum, .62 * Math.min(1, Math.max(.3, now.dist / 48)));
    gl.uniform1f(s.u.uFar, 1); gl.bindVertexArray(farVao); gl.vertexAttribI4ui(1, 0, 0, 0, 0); gl.drawArrays(gl.POINTS, 0, FAR);
    gl.uniform1f(s.u.uFar, 0); gl.bindVertexArray(starVao); gl.drawArrays(gl.POINTS, 0, api.drawn);
    if (api.pull) { gl.uniform1f(s.u.uFar, 2); gl.uniform2i(s.u.uPick, ...api.pick); gl.bindVertexArray(fallVao); gl.vertexAttribI4ui(1, 0, 0, 0, 0); gl.drawArrays(gl.POINTS, 0, FALL * TAIL); }
    gl.disable(gl.BLEND);

    gl.useProgram(P.down.p); let src = main;
    mips.forEach((m, j) => { into(m.f, m.w, m.h); tex(src.t); gl.uniform2f(P.down.u.p, 1 / src.w, 1 / src.h); gl.uniform1f(P.down.u.first, j ? 0 : 1); tri(); src = m; });
    gl.useProgram(P.up.p); gl.enable(gl.BLEND);
    for (let j = mips.length - 1; j > 0; j--) { const m = mips[j - 1]; into(m.f, m.w, m.h); tex(mips[j].t); gl.uniform2f(P.up.u.p, 1 / mips[j].w, 1 / mips[j].h); tri(); }
    gl.disable(gl.BLEND);
    into(null, W, H); gl.useProgram(P.final.p); tex(main.t, 0); tex(mips[0].t, 1);
    gl.uniform1i(P.final.u.t, 0); gl.uniform1i(P.final.u.b, 1); gl.uniform1f(P.final.u.uGain, now.gain); gl.uniform1f(P.final.u.uT, api.time); tri();
  };

  /* ---------- loop: quality follows the speed of the computer ---------- */
  let last = 0, slow = 0, seen = 0;
  const frame = t => {
    const raw = (t - last) / 1000 || .016; last = t;
    draw(Math.min(raw, .1), raw); api.onframe && api.onframe(now);
    if (raw < .25 && ++seen > 30) { slow = slow * .95 + raw * .05; if (seen > 90 && slow > .024 && level < LEVELS.length - 1) { level++; seen = 0; slow = .016; } }
    if (!still) requestAnimationFrame(frame);
  };
  api.render = () => requestAnimationFrame(frame);
  api.level = () => level;
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); canvas.remove(); document.documentElement.classList.add('no-gl'); });
  api.render();
  if (still) addEventListener('resize', api.render);
  return api;
}
