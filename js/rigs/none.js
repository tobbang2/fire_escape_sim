/* 피난시설 없음: 문 닫고 틈 막기. 문구와 순서는 data 폴더의 시나리오가 정하고, 여기서는 모형과 동작만 만든다.
   act: { cam 카메라 [x,y,z, 보는x,y,z], at 표시 위치, tap(i) 누를 때, hold(k) 누르는 동안 0~1 } */
{
  const { mat, add, cap, PI, lerp, waver } = Rigs.tools;
  Rigs.none = (eng) => {
    const w = waver(eng),
      tw = new THREE.Group();
    for (let i = 0; i < 3; i++)
      add(
        tw,
        cap(0.042, 0.8),
        mat([0x7fb0c9, 0x8dbbd2, 0x75a7c1][i]),
        [-0.02, 0.035, 0.01][i],
        0.035 + (i === 2 ? 0.045 : 0),
        0,
        PI / 2,
        0,
        0,
      );
    tw.visible = false;
    eng.root.add(tw);
    return {
      tick: w.tick,
      acts: {
        close: {
          cam: [2.95, 1.5, 5.4, 4, 1.2, 5.15],
          at: [3.95, 1.1, 5.2],
          async tap() {
            await eng.door("bed", 0);
            eng.zone.bed = 0;
          },
        },
        seal: {
          cam: [2.95, 1.25, 5.2, 3.95, 0.15, 5.15],
          at: [3.9, 0.22, 5.15],
          async tap() {
            tw.visible = true;
            await eng.tween(800, (k) => {
              tw.position.set(lerp(3.3, 3.87, k), lerp(0.75, 0, k * k), 5.15);
              tw.rotation.x = 0;
            });
          },
        },
        wave: { cam: [2.75, 1.5, 7.05, 2.55, 1.5, 8.2], at: [2.6, 1.75, 8], tap: (i) => w.tap(i) },
      },
    };
  };
}
