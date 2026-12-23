/* 효과음(Web Audio). 대기 공간에서 실제 경보로 오인되지 않도록 기본값은 꺼짐. */
window.Sound = (() => {
  let c,
    out,
    bell,
    on = false;
  const init = () => {
    if (c) return c.resume();
    const A = window.AudioContext || window.webkitAudioContext;
    if (!A) return;
    c = new A();
    out = c.createGain();
    out.gain.value = 0;
    out.connect(c.destination);
  };
  const tone = (f, t, d, g = 0.2, type = "sine") => {
    const o = c.createOscillator(),
      v = c.createGain(),
      s = c.currentTime + t;
    o.type = type;
    o.frequency.value = f;
    v.gain.setValueAtTime(0, s);
    v.gain.linearRampToValueAtTime(g, s + 0.01);
    v.gain.exponentialRampToValueAtTime(0.001, s + d);
    o.connect(v).connect(out);
    o.start(s);
    o.stop(s + d + 0.05);
  };
  const noise = (d, f, g) => {
    const b = c.createBuffer(1, c.sampleRate * d, c.sampleRate),
      a = b.getChannelData(0);
    for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 2;
    const s = c.createBufferSource(),
      l = c.createBiquadFilter(),
      v = c.createGain();
    s.buffer = b;
    l.type = "lowpass";
    l.frequency.value = f;
    v.gain.value = g;
    s.connect(l).connect(v).connect(out);
    s.start();
  };
  const play = (n) => {
    if (!c || !on) return;
    ({
      ok() {
        tone(660, 0, 0.18);
        tone(880, 0.12, 0.35);
      },
      no() {
        tone(220, 0, 0.3, 0.2, "triangle");
        tone(175, 0.16, 0.4, 0.2, "triangle");
      },
      kick() {
        noise(0.35, 500, 0.9);
      },
      door() {
        noise(0.22, 260, 0.7);
      },
      step() {
        noise(0.09, 320, 0.25);
      },
      end() {
        [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.5));
      },
    })[n]();
  };
  const alarm = (v) => {
    clearInterval(bell);
    if (v) {
      let i = 0;
      bell = setInterval(() => {
        if (on && c && !document.hidden && i++ % 8 < 6) {
          tone(1480, 0, 0.13, 0.035, "square");
          tone(1860, 0.02, 0.1, 0.02, "square");
        }
      }, 170);
    }
  };
  return {
    init,
    play,
    alarm,
    get on() {
      return on;
    },
    set(v) {
      on = v;
      if (v) init();
      if (c) out.gain.setTargetAtTime(v ? 0.7 : 0, c.currentTime, 0.05);
    },
  };
})();
