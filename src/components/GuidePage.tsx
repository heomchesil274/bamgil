import { Link } from "react-router-dom";
import { FACILITY_META, FACILITY_TYPES, SCORE_WEIGHTS } from "../lib/constants";
import { meta } from "../lib/data";
import { Brand } from "./Brand";
import { Icon } from "./Icons";
import { ThemeToggle } from "./ThemeToggle";

function MapArt() {
  return (
    <div className="guide-art" aria-hidden="true">
      <div className="guide-art__top">
        <span>야탑동 · 22:40</span>
        <span className="guide-art__live">
          <span /> DEMO ROUTE
        </span>
      </div>
      <svg viewBox="0 0 440 380" className="guide-art__map">
        <defs>
          <linearGradient id="art-route" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="#c9f26d" stopOpacity="0.25" />
            <stop offset="45%" stopColor="#c9f26d" />
            <stop offset="100%" stopColor="#66e3b4" />
          </linearGradient>
          <filter id="art-glow">
            <feGaussianBlur stdDeviation="5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>
        <g className="art-blocks">
          <path d="M28 24h78v54H28zM132 18h96v70h-96zM252 26h68v48h-68zM350 16h64v66h-64z" />
          <path d="M22 112h64v48H22zM112 116h74v40h-74zM216 104h82v62h-82zM326 108h90v50h-90z" />
          <path d="M24 226h88v58H24zM140 216h74v74h-74zM244 224h62v52h-62zM336 212h80v66h-80z" />
          <path d="M30 320h98v42H30zM154 310h90v50h-90zM272 318h70v46h-70zM366 306h56v58h-56z" />
        </g>
        <g className="art-streets">
          <path d="M0 96h440M0 184h440M0 292h440" />
          <path d="M106 0v380M206 0v380M312 0v380M398 0v380" />
          <path d="M0 32 106 96 206 48 312 96 440 40" />
          <path d="M0 342 106 292 206 330 312 292 440 350" />
        </g>
        <g className="art-minor">
          <path d="M0 140h440M0 248h440M56 0v380M160 0v380M258 0v380M356 0v380" />
        </g>
        <g className="art-dots">
          <circle cx="78" cy="150" r="3" fill="#78a9ff" />
          <circle cx="146" cy="196" r="3" fill="#ffc861" />
          <circle cx="174" cy="128" r="3" fill="#ffc861" />
          <circle cx="238" cy="176" r="3" fill="#ff8a9a" />
          <circle cx="278" cy="120" r="3" fill="#ffc861" />
          <circle cx="336" cy="164" r="3" fill="#66e3b4" />
          <circle cx="362" cy="244" r="3" fill="#78a9ff" />
          <circle cx="286" cy="270" r="3" fill="#ffc861" />
          <circle cx="132" cy="276" r="3" fill="#ffc861" />
          <circle cx="212" cy="248" r="3" fill="#ff8a9a" />
        </g>
        <path
          className="art-route-casing"
          d="M84 330 C120 318 132 286 160 276 S214 288 238 254 S260 206 286 190 S330 178 344 138 S356 96 376 70"
        />
        <path
          className="art-route"
          d="M84 330 C120 318 132 286 160 276 S214 288 238 254 S260 206 286 190 S330 178 344 138 S356 96 376 70"
        />
        <g className="art-pins">
          <circle cx="84" cy="330" r="9" />
          <circle cx="84" cy="330" r="3.5" className="art-pin-start" />
          <circle cx="376" cy="70" r="9" />
          <circle cx="376" cy="70" r="3.5" className="art-pin-end" />
        </g>
      </svg>
      <div className="guide-art__score">
        <span>안전 점수</span>
        <strong>86</strong>
        <small>최안전 경로 · 18분</small>
      </div>
      <div className="guide-art__legend">
        {FACILITY_TYPES.map((type) => (
          <span key={type}>
            <i style={{ background: FACILITY_META[type].color }} />
            {FACILITY_META[type].short}
          </span>
        ))}
      </div>
    </div>
  );
}

const STEPS = [
  {
    no: "01",
    title: "문제를 정의했어요",
    body: "야간자율학습이나 학원이 끝난 뒤, 혼자 귀가하는 고등학생의 상황을 적었어요. 어둡고 익숙하지 않은 길, 갑자기 배터리가 줄어드는 휴대폰, 함께 갈 사람이 없는 시간이 출발점이었어요.",
  },
  {
    no: "02",
    title: "AI와 결과물의 형태를 정했어요",
    body: "AI에게 문제와 대상 상황을 설명하고 만들 수 있는 형태를 추천받았어요. 경로 추천 앱, 위험도 지도, 안내 챗봇 중에서 '지도 위에서 안전 시설을 보고, 점수가 높은 길을 고른다'는 지도+경로 추천 웹사이트로 결정했어요.",
  },
  {
    no: "03",
    title: "세 가지 조건을 세웠어요",
    body: "위급할 때도 쉽게 쓸 수 있는 단순한 화면, 위치 정보 보호, 특정 동네를 위험 지역으로 낙인찍지 않는 표현. 특히 낙인 문제는 행정안전부 생활안전지도가 범죄 발생 지점을 그대로 보여주기보다 밀도분석 등급으로 표현하는 방식을 확인한 뒤 조건에 반영했어요.",
  },
  {
    no: "04",
    title: "AI에 요청문을 쓰고 웹으로 만들었어요",
    body: "안전 시설 표시, 안전 점수 경로 추천, 112 버튼, 모바일 최적화, 다크 모드, 동의 시에만 위치 사용, '시설 개선이 필요한 구간'이라는 표현까지 요청문에 담았어요. 코딩 경험이 적어도 기획을 실제로 작동하는 화면으로 옮길 수 있었어요.",
  },
];

export function GuidePage() {
  return (
    <div className="guide">
      <header className="guide-nav">
        <Brand />
        <div className="guide-nav__actions">
          <ThemeToggle />
          <Link to="/" className="button button--primary guide-nav__cta">
            <Icon name="pin" size={17} />
            지도로 돌아가기
          </Link>
        </div>
      </header>

      <main>
        <section className="guide-hero">
          <div className="guide-hero__copy">
            <span className="hero-eyebrow">
              <span className="hero-eyebrow__dot" />
              ABOUT BAMGIL · 만든 과정
            </span>
            <h1>
              밤길은,
              <br />
              누군가의
              <br />
              <em>하교길</em>입니다.
            </h1>
            <p>
              고등학생의 밤은 길어집니다. 야자가 끝나고, 학원을 나오고, 마지막 버스를 놓친
              뒤에도 집까지는 걸어가야 하니까요. 밤길은 그 마지막 구간을 조금 더 밝게
              만들고 싶어서 시작한 프로젝트입니다.
            </p>
            <div className="guide-hero__chips">
              <span>
                <Icon name="clock" size={14} /> 야자·학원 후 귀가
              </span>
              <span>
                <Icon name="route" size={14} /> 안전 시설 기반 경로
              </span>
              <span>
                <Icon name="shield" size={14} /> 낙인 없는 표현
              </span>
            </div>
          </div>
          <MapArt />
        </section>

        <section className="guide-section" id="why">
          <div className="guide-section__label">
            <span>01</span>
            <h2>왜 만들었나요</h2>
          </div>
          <div className="guide-section__content">
            <p className="guide-lead">
              범죄율을 보여주는 지도는 이미 많습니다. 하지만 "이 동네는 위험하다"는 문장은
              정작 그 동네에 사는 사람을 겨냥하게 됩니다. 필요한 것은 겁을 주는 지도가 아니라,
              오늘 밤 어디를 지나면 더 밝은지 알려주는 지도라고 생각했어요.
            </p>
            <div className="timeline">
              {STEPS.map((step) => (
                <article className="timeline__item" key={step.no}>
                  <span className="timeline__no">{step.no}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <p>{step.body}</p>
                  </div>
                </article>
              ))}
            </div>
            <blockquote className="guide-quote">
              <p>
                "무섭게 말하는 지도보다, 어디를 밝히면 되는지 알려주는 지도가 필요했습니다."
              </p>
              <cite>밤길 기획 노트</cite>
            </blockquote>
          </div>
        </section>

        <section className="guide-section" id="score">
          <div className="guide-section__label">
            <span>02</span>
            <h2>어떻게 안전을 계산하나요</h2>
          </div>
          <div className="guide-section__content">
            <p className="guide-lead">
              경로를 따라 걸을 때 반경 42m 안에 있는 안전 시설 수를 세고, 시설 종류별로
              가중치를 더합니다. 범죄율이나 범죄 발생 지점은 사용하지 않습니다. 시설이 많다는
              것은 밝고, 눈에 띄고, 도움을 요청할 지점이 많다는 뜻이기 때문이에요.
            </p>
            <div className="formula-card">
              <div className="formula-card__top">
                <span>SAFETY SCORE</span>
                <span>0 — 100</span>
              </div>
              <div className="formula">
                <span className="formula__base">{SCORE_WEIGHTS.base}</span>
                <span>+</span>
                <span className="formula__term">
                  CCTV × {SCORE_WEIGHTS.cctv}
                </span>
                <span>+</span>
                <span className="formula__term">가로등 × {SCORE_WEIGHTS.lamp}</span>
                <span>+</span>
                <span className="formula__term">비상벨 × {SCORE_WEIGHTS.bell}</span>
                <span>+</span>
                <span className="formula__term">편의점 × {SCORE_WEIGHTS.store}</span>
              </div>
              <p>경로 전체는 길이로 가중 평균하고, 너무 높은 점수는 98점에서 멈춥니다.</p>
            </div>
            <div className="weight-table">
              {FACILITY_TYPES.map((type) => (
                <div className="weight-table__row" key={type}>
                  <span
                    className="weight-table__icon"
                    style={{ color: FACILITY_META[type].color }}
                  >
                    <Icon name={type} size={18} strokeWidth={2} />
                  </span>
                  <div>
                    <strong>{FACILITY_META[type].label}</strong>
                    <p>{FACILITY_META[type].description}</p>
                  </div>
                  <span className="weight-table__value">+{FACILITY_META[type].weight}</span>
                </div>
              ))}
            </div>
            <div className="guide-note">
              <Icon name="info" size={17} />
              <p>
                안전 점수는 <strong>참고 지표</strong>입니다. 시설이 많은 길이 항상 더
                안전하다고 단정하지 않아요. 사람이 많은 시간, 가게 영업 여부, 현장 상황은
                점수에 담기지 않습니다.
              </p>
            </div>
          </div>
        </section>

        <section className="guide-section" id="stigma">
          <div className="guide-section__label">
            <span>03</span>
            <h2>왜 '위험 지역'이라고 하지 않나요</h2>
          </div>
          <div className="guide-section__content">
            <h3 className="guide-statement">
              이 지도에는
              <br />
              <em>'위험 지역'</em>이 없습니다.
            </h3>
            <p className="guide-lead">
              같은 동네에 살아도 어느 골목을 지나느냐에 따라 체감은 달라집니다. 동네 전체에
              이름표를 붙이면, 그곳에 사는 사람들의 일상까지 평가하게 됩니다. 그래서 밤길은
              사람이 아니라 시설을, 동네가 아니라 구간을, 판정이 아니라 제안을 말합니다.
            </p>

            <div className="case-card">
              <div className="case-card__head">
                <span className="case-card__icon">
                  <Icon name="library" size={20} />
                </span>
                <div>
                  <span>공공 지도의 사례</span>
                  <h3>행정안전부 생활안전지도</h3>
                </div>
              </div>
              <p>
                생활안전지도는 범죄 발생 지점을 그대로 공개하기보다, 경찰청의 밀도분석
                자료를 도로 구간 10등급으로 표현합니다. 도입 당시에도 특정 지역에 대한
                낙인과 주민 갈등, 피해자 정보 노출 우려가 제기되어 정보의 정밀도와 표현
                방식을 신중히 설계해야 한다는 논의가 있었어요.
              </p>
              <div className="case-card__links">
                <a href="https://www.safemap.go.kr/" target="_blank" rel="noreferrer">
                  생활안전지도 바로가기
                  <Icon name="arrow-right" size={14} />
                </a>
                <a
                  href="https://www.khan.co.kr/article/201304112131525"
                  target="_blank"
                  rel="noreferrer"
                >
                  도입 당시 낙인 우려 논의
                  <Icon name="arrow-right" size={14} />
                </a>
              </div>
            </div>

            <div className="principle-grid">
              <article>
                <span>01</span>
                <h3>사람이 아니라 시설을 말합니다</h3>
                <p>범죄율 대신 CCTV·가로등·비상벨·편의점의 수를 셉니다.</p>
              </article>
              <article>
                <span>02</span>
                <h3>동네가 아니라 구간을 말합니다</h3>
                <p>"어느 동네"가 아니라 "이 경로의 이 구간"만 짚습니다.</p>
              </article>
              <article>
                <span>03</span>
                <h3>판정이 아니라 제안을 합니다</h3>
                <p>위험하다고 표시하는 대신, 무엇을 보강하면 좋을지 제안합니다.</p>
              </article>
            </div>
          </div>
        </section>

        <section className="guide-section" id="privacy">
          <div className="guide-section__label">
            <span>04</span>
            <h2>위치 정보는 어떻게 다루나요</h2>
          </div>
          <div className="guide-section__content">
            <p className="guide-lead">
              위치는 편리함보다 조심스러운 정보입니다. 밤길은 현재 위치를 출발지로 정할 때
              한 번만 확인하고, 그 값을 서버로 보내거나 저장하지 않습니다. 경로 계산은 모두
              브라우저 안에서 이루어집니다.
            </p>
            <div className="privacy-grid">
              <article>
                <span className="privacy-grid__icon">
                  <Icon name="shield" size={20} />
                </span>
                <h3>동의 먼저</h3>
                <p>
                  위치 버튼을 누르면 목적·보관·전송을 먼저 설명하고, 동의한 경우에만
                  브라우저 위치 기능을 호출합니다.
                </p>
              </article>
              <article>
                <span className="privacy-grid__icon">
                  <Icon name="lock" size={20} />
                </span>
                <h3>저장하지 않음</h3>
                <p>
                  위치는 화면을 새로고침하면 사라집니다. 계정도, 방문 기록도, 경로 기록도
                  남기지 않습니다.
                </p>
              </article>
              <article>
                <span className="privacy-grid__icon">
                  <Icon name="copy" size={20} />
                </span>
                <h3>전송하지 않음</h3>
                <p>
                  위치를 외부 서버로 보내지 않습니다. 다만 지도 타일을 불러올 때 접속 정보가
                  지도 제공사에 전달될 수 있습니다.
                </p>
              </article>
            </div>
          </div>
        </section>

        <section className="guide-section" id="data">
          <div className="guide-section__label">
            <span>05</span>
            <h2>데이터와 한계</h2>
          </div>
          <div className="guide-section__content">
            <div className="data-stats">
              <div>
                <strong>{meta.stats.nodes.toLocaleString()}</strong>
                <span>보행 노드</span>
              </div>
              <div>
                <strong>{meta.stats.edges.toLocaleString()}</strong>
                <span>보행 구간</span>
              </div>
              <div>
                <strong>{meta.stats.walkwayKm.toFixed(1)}km</strong>
                <span>도로망 길이</span>
              </div>
              <div>
                <strong>{meta.stats.facilities.toLocaleString()}</strong>
                <span>안전 시설</span>
              </div>
            </div>
            <div className="data-table">
              <div className="data-table__row">
                <span>도로망</span>
                <p>OpenStreetMap 기여자 · ODbL · 2026-12-12 스냅샷</p>
              </div>
              <div className="data-table__row">
                <span>지도 타일</span>
                <p>OpenStreetMap 커뮤니티 타일 · © OpenStreetMap contributors</p>
              </div>
              <div className="data-table__row">
                <span>안전 시설</span>
                <p>
                  CCTV·가로등·안전비상벨과 대부분의 편의점은 도로변에 생성한{" "}
                  <strong>예시 데이터</strong>입니다. 실제 시설 위치와 다릅니다.
                </p>
              </div>
              <div className="data-table__row">
                <span>경로</span>
                <p>
                  OSM 보행로 위에서 브라우저가 직접 계산합니다. 실시간 통행·공사·가게 영업
                  정보는 반영되지 않습니다.
                </p>
              </div>
            </div>
            <div className="guide-note guide-note--warning">
              <Icon name="warning" size={17} />
              <p>
                밤길은 교육·시연용 프로토타입입니다. 공공 안전 서비스가 아니며, 112 신고를
                대신하지 않습니다. 실제로 위급할 때는 망설이지 말고 112에 전화하세요.
              </p>
            </div>
          </div>
        </section>

        <section className="guide-cta">
          <div>
            <span className="section-eyebrow">TRY THE MAP</span>
            <h2>오늘 밤, 조금 더 밝은 길로.</h2>
            <p>출발지와 도착지를 고르면 세 가지 경로를 비교해 드려요.</p>
          </div>
          <Link to="/" className="button button--primary">
            <Icon name="pin" size={18} />
            지도에서 경로 찾기
          </Link>
        </section>
      </main>

      <footer className="guide-footer">
        <Brand />
        <p>
          밤길 · 야간 귀가 안전 지도 프로토타입 · 도로망과 지도 © OpenStreetMap
          contributors
        </p>
      </footer>
    </div>
  );
}
