# 화재 대피 체험

아파트와 숙박시설의 화재 대피를 휴대폰에서 1인칭 3D로 해 보는 체험입니다. `site` 폴더가 완성된 체험이고, `site/index.html`을 더블클릭하면 바로 열립니다.

## 맥북에서 시작하기

1. 이 폴더를 원하는 곳(예: 문서)에 옮깁니다. iCloud가 동기화하는 폴더보다는 홈 폴더 아래에 새 폴더를 만드는 편이 안정적입니다.
2. [claude.com/download](https://claude.com/download)에서 Claude 데스크톱 앱을 설치하고 로그인한 뒤 **Code** 탭을 엽니다.
3. 이 폴더(`fire-escape-sim`)를 고릅니다. `CLAUDE.md`는 자동으로 읽힙니다.
4. 첫 메시지로 아래 문장을 보냅니다.

> 이 폴더로 처음 작업해. Node.js가 있는지 확인하고, 없으면 설치 방법을 알려 줘. 있으면 `npm run setup`과 `npm test`를 실행하고, Git으로 첫 기록을 남겨 줘.

Node.js가 없다면 [nodejs.org](https://nodejs.org)에서 LTS 버전을 받아 설치합니다. 체험을 여는 데는 필요 없고 자동 검사와 휴대폰 미리보기에만 씁니다.

`.claude` 폴더는 Finder에서 숨겨져 있습니다. `Command + Shift + .`을 누르면 보입니다. 폴더를 통째로 옮기면 함께 옮겨집니다.

## 이렇게 부탁하면 됩니다

| 하고 싶은 일 | 보낼 말 |
|---|---|
| 문구 고치기 | "숙박 H3 두 번째 단계 설명을 ○○로 바꿔 줘" |
| 디자인 다듬기 | "숙박 객실을 이 사진 분위기로 바꿔 줘. 한 장면만 먼저 보여 줘" + 참고 이미지 |
| 새 테마 | "/add-theme 노래방 테마를 검토해 줘. 아직 구현하지 마" |
| 화면 확인 | "/visual-check H4 화면을 확인해 줘" |
| 휴대폰으로 보기 | "휴대폰에서 볼 수 있게 열어 줘" (같은 와이파이) |

**토큰 아끼기:** 한 가지 일이 끝나면 `/clear`로 대화를 비우고 다음 일을 시작하세요. 기준은 파일에 있으니 다시 설명하지 않아도 됩니다. 파일이나 상황 이름(H4, D2)을 말해 주면 더 적게 읽습니다.

## 인터넷에 올리기

전체 폴더는 GitHub 저장소의 `main`에, 체험 화면(`site` 폴더)은 `gh-pages` 브랜치에 올립니다. `main`에만 올리면 체험 페이지는 바뀌지 않습니다. Claude에게 "배포해 줘"라고 하면 됩니다. 직접 할 때는 고친 내용을 Git에 기록한 뒤 아래를 차례로 실행합니다.

```bash
npm run check
git push origin main
git subtree push --prefix site origin gh-pages
```

처음 한 번, 저장소의 Settings > Pages에서 Source를 **Deploy from a branch**, 브랜치를 `gh-pages`와 `/ (root)`로 정합니다. Cloudflare Pages는 빌드 명령 없이 출력 폴더를 `site`로 정하면 됩니다.

시설별 QR은 주소 끝에 `#home`(우리 집) 또는 `#lodging`(숙박시설)을 붙여 만듭니다.

## 폴더

| 위치 | 내용 |
|---|---|
| `site/` | 배포되는 체험 |
| `CLAUDE.md` | Claude가 매번 읽는 기준과 규칙 |
| `docs/decisions.md` | 확정한 교육 기준과 이유, 교관 감수 목록 |
| `docs/data-format.md` | 평면과 시나리오 데이터 형식 |
| `.claude/skills/` | 새 테마 추가, 화면 확인 절차 |
| `tests/` | 자동 검사 |

글꼴 Pretendard(SIL OFL 1.1), Three.js r170(MIT)을 포함합니다.
