/* 대피공간. 문구와 순서는 data 폴더의 시나리오가 정하고, 여기서는 모형과 동작만 만든다.
   act: { cam 카메라 [x,y,z, 보는x,y,z], at 표시 위치, tap(i) 누를 때, hold(k) 누르는 동안 0~1 } */
{
  const { PI, waver } = Rigs.tools;
  Rigs.shelter = (eng) => {
    eng.sign(eng.root, "대피공간", "화재 시 대피하는 곳", 9.525, 2.27, 8.7, 0.62, 0.21, -PI / 2);
    eng.sign(eng.root, "문을 닫고 구조를 기다리세요", "", 9.675, 2.27, 8.7, 0.8, 0.15, PI / 2);
    const w = waver(eng);
    return {
      start: () => eng.walk("shelter"),
      tick: w.tick,
      acts: {
        close: {
          cam: [10.85, 1.5, 8.7, 9.6, 1.25, 8.7],
          at: [9.7, 1.1, 8.75],
          async tap() {
            await eng.door("shelter", 0);
            eng.zone.balcony = 0;
          },
        },
        open: {
          cam: [10.55, 1.5, 8.45, 10.6, 1.45, 9.4],
          at: [10.75, 1.6, 9.4],
          tap: () => eng.door("signal", 1, 900),
        },
        wave: { cam: [10.65, 1.5, 8.75, 10.72, 1.5, 9.6], at: [10.72, 1.75, 9.5], tap: (i) => w.tap(i) },
      },
    };
  };
}
