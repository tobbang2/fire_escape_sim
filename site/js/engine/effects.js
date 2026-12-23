/* 불, 연기 입자, 천장 연기층 */
Engine.noise =
  "float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.55);}float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return n2(p)*.55+n2(p*2.1+3.7)*.29+n2(p*4.3+9.1)*.16;}";
Object.assign(Engine.prototype, {
  fire(x, y, z, size = 1) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    this.flames = [];
    this.flame = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      uniforms: { t: { value: 0 }, p: { value: 1 } },
      vertexShader:
        "varying vec2 u;varying float s;void main(){u=uv;s=modelMatrix[3][0]*7.+modelMatrix[3][2]*13.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader:
        "precision highp float;varying vec2 u;varying float s;uniform float t,p;" +
        Engine.noise +
        "void main(){float y=u.y,x=(u.x-.5)*2.;float n=fb(vec2(u.x*3.+s,y*2.2-t*1.7));float m=fb(vec2(u.x*6.-s,y*4.-t*2.9));x+=(n-.5)*1.1*y+(m-.5)*.25;float w=mix(.8,.05,pow(y,.75));float b=1.-smoothstep(.15,1.,abs(x)/w);float v=b*(1.25-y)*(.55+n*.95);v*=smoothstep(0.,.06,y);float a=smoothstep(.2,.55,v)*p;vec3 c=mix(vec3(.75,.08,.01),vec3(1.,.36,.04),smoothstep(.2,.55,v));c=mix(c,vec3(1.,.78,.25),smoothstep(.55,.85,v));c=mix(c,vec3(1.,.96,.75),smoothstep(.9,1.2,v));gl_FragColor=vec4(c*a*1.25,a);}",
    });
    for (const [dx, dz, w, h] of [
      [0, 0, 1.15, 1.5],
      [-0.24, 0.07, 0.75, 1.0],
      [0.26, 0.1, 0.8, 0.9],
    ]) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(w * size, h * size).translate(0, (h * size) / 2, 0), this.flame);
      m.position.set(dx * size, 0, dz * size);
      g.add(m);
      this.flames.push(m);
    }
    this.glow = this.halo(0, 0.5 * size, 0, 3.4 * size, 0xff7a2a, 0.5, g);
    this.fl = new THREE.PointLight(0xff8a3c, 9, 9, 1.5);
    this.fl.position.set(0, 0.75 * size, 0.25);
    g.add(this.fl);
    this.root.add(g);
    this.fireObj = g;
    this.fsize = size;
    this.fpow = 1;
    this.emit.fire = { p: [x, y + 0.85 * size, z], rate: 13 * size, s: 0.42 * size, o: 0.5, spread: 0.2 * size };
  },

  setFire(k) {
    this.fpow = k;
    if (this.emit.fire) this.emit.fire.rate = 13 * this.fsize * k;
    if (this.fireObj) this.fireObj.scale.setScalar(Math.max(0.001, 0.25 + k * 0.75) * (k > 0.01 ? 1 : 0.001));
  },

  particles() {
    const N = (this.N = 260),
      geo = new THREE.BufferGeometry();
    this.pp = new Float32Array(N * 3).fill(-99);
    this.pa = new Float32Array(N * 4);
    this.pv = Array.from({ length: N }, () => ({ life: 0 }));
    geo.setAttribute("position", new THREE.BufferAttribute(this.pp, 3));
    geo.setAttribute("a", new THREE.BufferAttribute(this.pa, 4));
    this.pm = new THREE.Points(
      geo,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        uniforms: { k: { value: 600 } },
        vertexShader:
          "attribute vec4 a;varying vec3 o;uniform float k;void main(){vec4 m=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;gl_PointSize=min(460.,a.x*k/max(.3,-m.z));o=vec3(a.y*smoothstep(.25,1.1,-m.z),a.z,a.w);}",
        fragmentShader:
          "precision highp float;varying vec3 o;" +
          Engine.noise +
          "void main(){vec2 q=gl_PointCoord-.5;float d=length(q)*2.;float n=fb(gl_PointCoord*2.6+o.y*17.);float s=(1.-smoothstep(.1,1.,d+(.5-n)*.7))*o.x;vec3 c=mix(vec3(.30,.275,.26),vec3(.62,.58,.54),n);c=mix(c,vec3(.97,.96,.93),o.z);gl_FragColor=vec4(c,s*.85);}",
      }),
    );
    this.pm.frustumCulled = false;
    this.pm.renderOrder = 5;
    this.root.add(this.pm);
    this.pi = 0;
  },

  ceilingSmoke() {
    const g = new THREE.PlaneGeometry(this.scn.smoke[2], this.scn.smoke[3]);
    g.rotateX(Math.PI / 2);
    this.cs = new THREE.Mesh(
      g,
      new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: THREE.DoubleSide,
        uniforms: { t: { value: 0 }, a: { value: 0 } },
        vertexShader:
          "varying vec2 u;varying float d;void main(){u=position.xz;vec4 m=modelViewMatrix*vec4(position,1.);d=-m.z;gl_Position=projectionMatrix*m;}",
        fragmentShader:
          "precision highp float;varying vec2 u;varying float d;uniform float t,a;" +
          Engine.noise +
          "void main(){float n=fb(u*.75+vec2(t*.13,t*.07))*.6+fb(u*1.7-vec2(t*.1,t*.16))*.55;gl_FragColor=vec4(mix(vec3(.20,.18,.17),vec3(.45,.41,.38),n),smoothstep(.3,.85,n)*a*smoothstep(.2,1.2,d));}",
      }),
    );
    this.cs.position.set(this.scn.smoke[0], 2.14, this.scn.smoke[1]);
    this.cs.renderOrder = 4;
    this.root.add(this.cs);
  },

  puff(e, dt) {
    e.acc = (e.acc || 0) + e.rate * dt;
    while (e.acc > 1) {
      e.acc--;
      const i = (this.pi = (this.pi + 1) % this.N),
        r = () => (Math.random() - 0.5) * 2 * (e.spread || 0.1),
        d = e.d || [0, 0.55, 0],
        j = e.j || 0.3;
      this.pp.set([e.p[0] + r() * (e.wx || 1), e.p[1] + r() * 0.3, e.p[2] + r() * (e.wz || 1)], i * 3);
      this.pa[i * 4 + 2] = Math.random();
      this.pa[i * 4 + 3] = e.white || 0;
      this.pv[i] = {
        life: 1,
        t: e.t || 0.24,
        s: e.s || 0.4,
        o: e.o || 0.5,
        g: e.grow || 2.4,
        v: [
          d[0] + (Math.random() - 0.5) * j,
          d[1] + (e.white ? (Math.random() - 0.5) * j : 0),
          d[2] + (Math.random() - 0.5) * j,
        ],
      };
    }
  },
});
