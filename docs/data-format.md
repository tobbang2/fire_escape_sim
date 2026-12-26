# 데이터 형식

## 평면 `site/data/plan-*.js` (단위 m, x는 오른쪽, z는 앞쪽)
- `rooms[]`: `id, name, box[x0,z0,x1,z1], floor`
- `walls[]`: `id, axis("x"|"z"), at, from, to, shared, openings[]`
- `openings[]`: `id, type, from, to, sill, head, swing, steel`. type은 `door, window, slide, slidewin, partition, elevator, room`
- `stairs[]`: `box, steps, drop, land, door`. `drop`이 음수면 올라가는 계단
- `lamps[]`: `[x, z, 종류]`. `emg`는 비상조명등
- `furniture[]`: `type, box`. 모형은 `engine/furniture.js` 또는 장면 파일의 `furniture`
- `decor[]`: 커튼, 액자, 표지
- `nav`: `nodes{이름:[x,z]}`, `edges[[출발, 도착, 지나는 문 id]]`
- `when` / `unless`: 그 피난시설을 골랐을 때만 생기거나 사라지는 요소

`npm run check`가 모든 이동 경로가 벽, 가구, 닫힌 문을 피하는지 검사한다.

## 시나리오 `site/data/scenarios.js`, `lodging.js`
`build(...)`가 단계 목록을 돌려준다. 한 단계는 세 가지 중 하나다.

**고르기**: `opts`가 있는 단계. 정답(`ok: true`)은 하나만.

| 이름 | 뜻 |
|---|---|
| `t` / `at` | 버튼 글 / 3D 위치 `[x, y, z]` |
| `go` | 고르면 걸어갈 이동 지점 |
| `ok` / `note` | 정답 / 틀리진 않지만 1순위가 아님 |
| `why` | 고른 뒤 나오는 설명. 반드시 쓴다 |
| `pre` / `fx` | 걷기 전 / 도착 후 연출. 장면 파일의 `fx`에 있는 이름 |
| `img` | 설명과 함께 크게 보여 줄 그림. 장면 파일의 `img` |

**순서대로 누르기**: `order`(119 신고 등)와 `why`

**장비 쓰기**: `rig`(장비 이름), `proc[]`, `end`(마무리 설명)

| `proc` 이름 | 뜻 |
|---|---|
| `act` | 장비 파일의 `acts`에 있는 동작 이름 |
| `t` / `d` | 버튼 글 / 설명 |
| `taps` | 눌러야 하는 횟수(기본 1) |
| `hold` | 누르고 있는 시간(1000 = 1초) |

단계 공통: `id, title`(결과 화면 이름), `node`(서 있는 지점), `look`(보는 곳), `say`(질문), `crew`(함께 있는 가족의 `[x, z, 방향]`), `night`(밤으로 전환), `sleep`(자는 모습), `enter`(시작 연출)
