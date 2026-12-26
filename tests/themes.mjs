// 검사할 테마 목록. 새 테마를 만들면 여기에 한 묶음을 추가한다.
//   variants: 상황 이름과 불이 난 곳(loc), facs: 고를 수 있는 피난시설, build: 시나리오를 만드는 방법
export const THEMES = {
  home: {
    plan: "3bay", data: "SCENARIOS", start: "start",
    variants: { S: "home", A: "home", B: "home", C: "above", D1: "above", D2: "below", D3: "below" },
    facs: ["shelter", "partition", "hatch", "descender", "none", "unknown"],
    build: (S, v, fac, loc) => [S.build(v, fac, loc)],
  },
  lodging: {
    plan: "hotel", data: "LODGING", start: "room",
    variants: { H1: "home", H2: "home", H3: "home", H4: "home" },
    facs: ["none", "first"], // first: 입실 단계부터 시작
    build: (S, v) => Object.keys(S.PLACES).flatMap((spot) => [S.build(v, false, spot), S.build(v, true, spot)]),
  },
  parking: {
    plan: "parking", data: "PARKING", start: "start",
    variants: { P1: "home", P2: "home", P3: "home", P4: "home" },
    alt: { P4: { plan: "3bay", start: "start" } }, // 집 안에서 시작하는 상황
    facs: ["none"],
    build: (S, v) => [S.build(v)],
  },
};
