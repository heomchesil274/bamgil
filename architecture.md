# 밤길 — 아키텍처

## 한 줄 정의
야간자율학습·학원 후 혼자 귀가하는 고등학생을 위한 **안전 시설 지도 + 안전 점수 경로 추천** 웹사이트.

## 스택
- React 18.3 + TypeScript 5.7 + Vite 6.1
- Leaflet 1.9.4 (react-leaflet 미사용, 명령형 지도 제어)
- 순수 CSS 디자인 시스템 (Pretendard Variable + Space Grotesk 로컬 서체)
- 정적 사이트. 서버·DB·로그인 없음. `dist` 정적 빌드.
- 테스트: Vitest (`src/tests/graph.test.ts`)

## 데이터
- `scripts/build_data.py`가 OpenStreetMap Overpass(maps.mail.ru 미러)에서 야탑동 일대 보행로를 받아 `src/data/network.json` 생성.
- 도로망: 약 3,278개 노드 / 3,671개 간선 / 108.6km. 각 간선은 `[a, b, 길이m, 도로등급]`.
- 시설: `src/data/facilities.json` 약 1,018개 (가로등 785, CCTV 197, 안전비상벨 22, 편의점 14). **CCTV·가로등·비상벨·대부분 편의점은 도로변에 생성한 예시 데이터**이며 실제 위치가 아님. OSM 편의점 3곳만 실제 등록 지점.
- 장소: `src/data/places.json` 9곳 (야탑역, 야탑 학원가, 매화마을 1단지, 야탑고, 아람고, 태원고, 야탑중, 중앙도서관, 야탑역 광장, 야탑초).
- 각 간선의 안전 점수는 반경 42m 내 시설 수로 사전 계산: `30 + CCTV×12 + 가로등×10 + 비상벨×13 + 편의점×8`, 최대 98.
- 데이터 고지: 지도·팝업·안내 페이지에 "예시 데이터, 실제 위치와 다를 수 있음" 명시.

## 경로 알고리즘 (`src/lib/graph.ts`)
- 인접 리스트 + 이진 힙 Dijkstra. 비용 = `길이 × (1 + alpha × (1 - 점수/100))`.
- 세 프로필: 최안전 alpha 4.0, 균형 1.15, 최단 0.
- 최안전 경로가 최단 대비 1.6배 + 120m를 넘으면 alpha 2.4 → 1.2로 완화.
- 중복 경로는 `safe > short > balanced` 우선순위로 제거, 표시는 `safe, balanced, short` 순.
- 경로 점수 = 길이 가중 평균. 예상 시간 = 길이 / 67m per min.
- 개선 구간: 점수 46 미만 연속 간선을 묶고 25m 이상만 표시. 50m 내 시설을 세어 부족 유형(CCTV/가로등/비상벨/편의점)과 보강 제안 생성. 가까운 장소명으로 "야탑중학교 인근" 라벨.
- 기본 시나리오(야탑 학원가 → 매화마을 1단지): 최안전 1,177m/18분/82.6점, 균형 1,009m/16분/65.9점, 최단 971m/15분/60.3점.

## 내 경로와 지원 범위
- 지도에서 출발 → 도착 → 경유지 순서로 클릭하면 가장 가까운 보행 노드에 스냅하고, 경유지를 순서대로 잇는 경로를 계산한다. `routeThrough`가 구간별 Dijkstra(alpha 0.9)를 연결하고 `computeCustomRoute`가 `id: "custom"` 경로를 만든다.
- 내 경로도 최안전·균형·최단과 같은 카드로 비교하며, 선택하면 민트색 선과 개선 구간을 표시한다. 경유지는 번호 마커(출발/경유 n/도착)로 보인다.
- 지도에는 네트워크 노드의 bounding box를 점선 사각형으로 그려 **경로 데이터 지원 범위(야탑동 일대)** 를 표시한다. 지도 자체는 자유롭게 이동·확대할 수 있지만, 지원 범위 밖에서는 경로를 계산하지 않는다.
- 데스크톱 지도 도구의 화살표 버튼으로 사이드바를 접어 전체 지도 모드로 전환한다. `ResizeObserver`가 지도 크기를 다시 계산한다.
- '지원 범위 보기' 버튼은 `AREA_BOUNDS`에 맞춰 지도를 이동한다.

## 상태 (`src/state/PlannerContext.tsx`)
- 테마(다크 기본, localStorage `bamgil-theme`), 출발/도착, 경로 3개, 선택 경로.
- 장소 선택 모달, 지도 클릭 지정(가장 가까운 보행 노드로 스냅, 280m 초과 시 재요청).
- 위치 동의: 버튼 클릭 → 동의 모달 → `navigator.geolocation` 1회. 서버 전송·저장 없음. 서비스 지역(450m) 밖이면 안내만.
- 필터 4종, 개선 구간 지도 포커스, SOS 오버레이, 토스트.
- SOS: 1.5초 길게 누르면 `tel:112`, 보호자 문자(`sms:?body=`), 위치·상황 클립보드 복사.
- 내 경로: `customMode`, `customWaypoints`, `customRoute`. 완료하면 모드를 끄고 경로를 유지하며, "추천 경로로"를 누르면 같은 출발·도착의 추천 경로로 돌아간다.

## 화면
- `/` 지도: 데스크톱 430px 사이드바 + Leaflet 지도. 모바일은 전체 지도 + 하단 시트(peek 178px, 열면 84dvh) + 하단 고정 112 바.
- `/guide` 안내: 만든 과정, 점수 공식, 낙인 방지, 위치 보호, 데이터 한계.
- 지도 타일: OSM 독일 커뮤니티 서버(`tile.openstreetmap.de`). 다크 테마는 CSS `invert` 필터, 라이트 테마는 채도를 낮춘다. OSM 표기. 줌 12–19. OSMF 표준 타일은 이 환경에서 차단되어 사용하지 않는다.
- 마커: 가로등은 캔버스 원(성능), 나머지는 divIcon. 경로는 케이싱+본선, 선택 시 라임 글로우. 개선 구간은 앰버 점선.
- 접근성: 네이티브 `<dialog>` 모달, aria-pressed/aria-label, 44px 이상 터치, `prefers-reduced-motion` 대응.

## 디자인 — Night Transit Modernism
- **무드**: 서울 심야버스 노선도·지하철 안내표지·공항 활주로 불빛. 어둠 속에서 빛나는 길 안내.
- **원칙**: ① 어둠 속 한눈에 읽히는 대비 ② 한 손으로 닿는 큰 터치 영역 ③ 겁주지 않고 밝히는 말투 ④ 데이터의 한계를 숨기지 않음.
- **색**: 딥 잉크 네이비 `#070c15`, 패널 `#0c1424`, 시그니처 **밤길 라임 `#c9f26d`**, 앰버 `#ffbe55`(개선), 코랄 `#ff8a7a`(SOS). 라이트 테마는 종이빛 `#f2f0e8` + 진한 올리브 라임 `#4d7a00`.
- **레이아웃**: 지도 우선의 비대칭 구조. 데스크톱 왼쪽 430px 레일, 모바일 하단 시트. 중앙 정렬 그리드 지양.
- **시그니처**: ① 점선 '빛줄' 경로 모티프 ② 안전 점수 링의 은은한 글로우 ③ 노선도식 칩·헤어라인.
- **타이포**: Pretendard Variable(한글 UI, 800 디스플레이/650 본문), Space Grotesk(점수·시간·라벨, tabular). 헤드라인 자간 -0.05em.
- **보이스**: "오늘 밤, 조금 더 밝은 길로." / "무섭게 말하지 않을게요. 대신 같이 길을 찾을게요." / "동네를 평가하는 대신, 시설이 적은 구간을 찾아요."
- **워드마크**: '밤길' + 라임 마침표. 마크는 달과 점선 길이 들어간 라운드 사각형.
- **모션**: 모달 0.28s, 시트 0.38s, 점수 링 0.9s, SOS 링 3.2s의 느린 호흡. 과한 바운스 금지.

## 파일 지도
```
src/
  App.tsx, main.tsx
  state/PlannerContext.tsx
  lib/{types,geo,graph,format,constants,data}.ts
  components/{MapView,RoutePlanner,RouteResults,ScoreRing,ImprovementList,
    PlacePicker,ConsentDialog,SosButton,SosOverlay,Sidebar,TopBar,Brand,
    Icons,ThemeToggle,Modal,Toast,PickBanner}.tsx
  styles/{tokens,base,layout,planner,map,modals,guide}.css
  data/*.json, tests/graph.test.ts
scripts/build_data.py
public/{fonts,favicon.svg,manus-routes.json}
```

## 배포
- `pnpm build` → `dist`.
- SPA 라우트: `/`와 `/guide`. 정적 배포 시 `/*` → static + spaFallback 필요.
- 로고: `app.config.ts` → `./public/brand-logo.png` (1024×1024 PNG).
- GitHub 연결 요청 접수: **코드 이전 전에 사용자에게 목적지 저장소를 확인받아야 함.** 아직 연결하지 않음.
