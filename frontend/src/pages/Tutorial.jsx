import { useState } from 'react';
import { Link } from 'react-router-dom';
import { DEMO } from '../lib/api.js';
import { t } from '../lib/i18n.js';

// 활용 가이드: 처음 온 사용자가 3분 안에 핵심 기능을 따라 해 볼 수 있게 순서대로 안내한다.
// 화면 캡처는 데모 모드에서 찍은 frontend/public/images/tutorial/*.webp (데모 데이터·Unsplash 참고 이미지)
const Icon = ({ name, className = '' }) => <i className={`fa-solid fa-${name} ${className}`} aria-hidden="true" />;

const STEPS = [
  {
    image: 'home', title: t("발견 화면에서 오늘의 가격 확인"),
    body: t("첫 화면의 '오늘, 눈여겨볼 가격'은 구매 타이밍 점수가 높은 상품과 최근 7일 동안 가격이 내린 상품을 골라 보여 줍니다. 카테고리를 고르면 관심 분야만 볼 수 있습니다."),
    points: [t("구매 타이밍 추천 / 7일 가격 하락 두 가지 기준"), t("디지털 · 가전 · 생필품 · 패션 · 유아 카테고리"), t("로그인 없이 둘러볼 수 있습니다")],
  },
  {
    image: 'search', title: t("가격 비교에서 상품 찾기"),
    body: t("상품명이나 모델명으로 검색하고 카테고리 · 가격 범위 · 정렬로 좁힙니다. 결과는 한 페이지에 24개씩 나오고, 카드마다 현재 최저가와 구매 타이밍 신호가 붙어 있습니다."),
    points: [t("상품명 · 브랜드 · 모델명 검색"), t("가격 범위와 정렬(적기 점수순 · 낮은 가격순)"), t("가격 비교와 상세 화면은 로그인 후 이용")],
  },
  {
    image: 'detail', title: t("상세 화면에서 판매처 비교와 적기 판정"),
    body: t("판매처별 실구매가(배송비 포함)를 비교하고, 가격 추이 차트로 지금 가격이 과거와 비교해 어느 위치인지 확인합니다. 구매 적기 점수와 판정 이유도 함께 나옵니다."),
    points: [t("다나와 · 에누리 · 공식몰 판매처별 가격"), t("공식몰 가격은 '공식몰 정가' 배지로 구분"), t("생필품은 참가격 오프라인 조사가도 표시")],
  },
  {
    image: 'ai', title: t("AI에게 '지금 사도 될까?' 묻기"),
    body: t("AI 조언은 수집된 가격 이력과 적기 점수를 근거로 지금 사도 되는지 쉬운 말로 설명합니다. 상담 화면에서는 궁금한 점을 이어서 물어볼 수 있습니다."),
    points: [t("가격 숫자는 AI가 만들지 않고 서버가 계산한 값만 사용"), t("Gemini는 서버에서만 호출(키가 브라우저에 노출되지 않음)"), t("상담창에 개인정보는 입력하지 마세요")],
  },
  {
    image: 'alerts', title: t("관심 상품과 목표가 알림"),
    body: t("마음에 드는 상품을 관심 상품에 담고 원하는 가격을 정해 두세요. 다음 수집에서 실구매가가 목표가 이하가 되면 가격 알림에 표시됩니다."),
    points: [t("관심 상품은 계정에 저장"), t("하루 4회 수집할 때마다 목표가 확인"), t("알림은 사이트 안에서만 표시(이메일 · 문자 발송 없음)")],
  },
];

const SIGNAL_GUIDE = [
  ['fire-flame-curved', 'text-emerald-700 bg-emerald-50', t("지금 사세요"), t("70점 이상 — 과거 가격 흐름상 구매하기 좋은 구간")],
  ['hourglass-half', 'text-amber-700 bg-amber-50', t("조금 더 지켜보세요"), t("40~69점 — 급하지 않다면 목표가를 정하고 기다리기")],
  ['hand', 'text-rose-700 bg-rose-50', t("가격 관망 필요"), t("40점 미만 — 추가 하락 가능성을 살펴볼 시점")],
  ['clock', 'text-slate-600 bg-slate-100', t("분석 준비 중"), t("가격 이력 30일 미만 — 판단을 보류하고 이력을 쌓는 중")],
];

const PIPELINE = [
  ['robot', t("가격 수집"), t("GitHub Actions · 하루 4회")],
  ['database', t("저장"), t("FastAPI · TiDB")],
  ['chart-line', t("분석"), t("scikit-learn 적기 예측")],
  ['wand-magic-sparkles', t("설명"), t("Gemini 조언")],
  ['display', t("화면"), t("React · 가격 비교")],
];

const TECH = [
  ['shield-halved', t("예의 있는 수집"), t("robots.txt가 허용한 상품 페이지만, 같은 사이트에는 3초 이상 간격으로 요청합니다. 봇 이름을 밝히고 차단(403 · 429 · CAPTCHA)은 우회하지 않습니다.")],
  ['clock-rotate-left', t("정각 수집과 중복 방지"), t("외부 cron이 GitHub Actions를 0 · 6 · 12 · 18시에 실행하고, 같은 6시간 구간에 이미 수집했으면 건너뜁니다. 상위 상품은 매회, 나머지는 돌아가며 수집합니다.")],
  ['brain', t("규칙 + 머신러닝 판정"), t("과거 가격 위치와 '7일 안에 5% 이상 하락' 예측 모델(scikit-learn)을 합쳐 0~100점 적기 점수를 만듭니다. 모델 버전과 성능은 관리자 화면에서 추적합니다.")],
  ['comments', t("AI는 설명만"), t("Gemini는 서버가 계산한 가격 · 점수를 근거로 설명만 합니다. 응답은 검증 후 캐시해 같은 질문에 다시 호출하지 않습니다.")],
  ['rocket', t("세 곳 자동 배포"), t("main에 push하면 CI(테스트 · Docker 빌드)를 통과한 뒤 Render와 AWS EC2에 자동 배포되고, Netlify는 데모 모드로 배포됩니다.")],
  ['layer-group', t("하나의 데이터"), t("로컬 · Render · EC2가 같은 TiDB를 씁니다. 상품 이미지는 파일이 아닌 원본 주소만 저장하고, 원본이 깨지면 카테고리 아이콘으로 바꿔 보여 줍니다.")],
];

const FAQS = [
  [t("가격은 실제 가격인가요?"), t("Render · EC2 운영 화면은 다나와 · 에누리 · 공식몰에서 실제로 수집한 가격입니다. 화면 상단에 '체험 공간' 띠가 보이면 데모 모드로, 상품과 가격이 모두 데모 데이터입니다.")],
  [t("왜 '분석 준비 중'으로 나오나요?"), t("적기 판정에는 최소 30일의 가격 이력이 필요합니다. 새로 추가된 상품은 이력이 쌓일 때까지 판단을 보류합니다.")],
  [t("결제도 TimePick에서 하나요?"), t("아니요. TimePick은 가격 비교와 구매 타이밍 분석만 제공합니다. 판매처 버튼을 누르면 해당 쇼핑몰로 이동하고, 결제 · 배송은 판매처에서 처리합니다.")],
  [t("공식몰 가격이 더 비싼 이유는?"), t("공식몰 가격은 카드 · 쿠폰 할인 전 판매가(공식몰 정가)입니다. 참고용으로 함께 보여 주며, 혜택가는 공식몰에서 직접 확인해 주세요.")],
  [t("가격 수집은 언제 하나요?"), t("매일 0 · 6 · 12 · 18시(한국 시간)에 수집합니다. 무료 서버를 쓰기 때문에 몇 분 늦어질 수 있습니다.")],
  [t("소스 코드를 볼 수 있나요?"), t("GitHub에 프런트엔드 · 백엔드 · 수집기 · CI/CD 설정과 배포 문서가 모두 공개되어 있습니다.")],
];

const TOC = [['#quickstart', t("따라 하기")], ['#signals', t("신호 읽는 법")], ['#how-it-works', t("작동 원리")], ['#engineering', t("기술 하이라이트")], ['#faq', 'FAQ']];

function Step({ step, index }) {
  const [broken, setBroken] = useState(false);
  return <div className={`flex flex-col gap-6 lg:items-center lg:gap-12 ${index % 2 ? 'lg:flex-row-reverse' : 'lg:flex-row'}`}>
    <div className="lg:w-1/2">{broken
      ? <div className="card flex aspect-[16/10] items-center justify-center text-4xl text-brand-500"><Icon name="image" /></div>
      : <div className="card overflow-hidden p-0 shadow-lg shadow-slate-900/5"><img src={`/images/tutorial/${step.image}.webp`} alt={step.title} className="w-full" loading="lazy" onError={() => setBroken(true)} /></div>}</div>
    <div className="lg:w-1/2">
      <div className="flex items-center gap-3"><span className="numeric flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-600 text-lg text-white">{index + 1}</span><h3 className="text-xl text-slate-900">{step.title}</h3></div>
      <p className="mt-4 text-sm leading-7 text-slate-600">{step.body}</p>
      <ul className="mt-4 space-y-2">{step.points.map((point) => <li key={point} className="flex items-start gap-2 text-sm text-slate-600"><Icon name="circle-check" className="mt-1 shrink-0 text-emerald-600" />{point}</li>)}</ul>
    </div>
  </div>;
}

function Faq() {
  const [open, setOpen] = useState(0);
  return <div className="space-y-3">{FAQS.map(([q, a], i) => <div key={q} className="card overflow-hidden p-0">
    <button type="button" onClick={() => setOpen(open === i ? -1 : i)} aria-expanded={open === i} className="flex min-h-14 w-full items-center justify-between gap-4 px-5 py-4 text-left">
      <span className="flex items-center gap-3 text-slate-900"><Icon name="circle-question" className="shrink-0 text-brand-600" />{q}</span>
      <Icon name="chevron-down" className={`shrink-0 text-slate-400 transition ${open === i ? 'rotate-180' : ''}`} />
    </button>
    {open === i && <p className="border-t border-slate-100 px-5 py-4 text-sm leading-7 text-slate-600">{a}</p>}
  </div>)}</div>;
}

const Heading = ({ eyebrow, title, note }) => <div className="mb-10 text-center">
  <p className="mb-2 text-xs font-semibold tracking-widest text-brand-600 uppercase">{eyebrow}</p>
  <h2 className="section-title">{title}</h2>{note && <p className="mx-auto mt-3 max-w-2xl text-sm leading-7 text-slate-500">{note}</p>}
</div>;

export default function Tutorial() {
  return <div className="container-x space-y-20 py-12">
    <section className="text-center">
      <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-brand-50 px-4 py-1.5 text-xs text-brand-700"><Icon name="graduation-cap" />{t("활용 가이드")}</p>
      <h1 className="text-3xl leading-tight text-slate-900 sm:text-5xl">{t("처음이어도, 3분이면 충분합니다")}</h1>
      <p className="mx-auto mt-5 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">{t("TimePick은 다나와 · 에누리 · 공식몰 가격을 하루 4회 모아 비교하고, 과거 가격 흐름으로 '지금 사도 되는지'를 알려 주는 서비스입니다. 아래 순서대로 따라 해 보세요.")}</p>
      {DEMO && <p className="mx-auto mt-4 max-w-xl rounded-xl bg-amber-50 px-4 py-2 text-xs text-amber-800">{t("지금은 체험 공간입니다. 상품과 가격은 데모 데이터이며, 로그인 화면의 '일반 사용자 테스트'로 바로 둘러볼 수 있습니다.")}</p>}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/search" className="btn-primary"><Icon name="bolt" />{t("지금 가격 비교해 보기")}</Link>
        <Link to="/login" className="btn-outline"><Icon name="user" />{t("테스트 계정으로 로그인")}</Link>
      </div>
      <nav className="mt-8 flex flex-wrap items-center justify-center gap-2" aria-label={t("가이드 목차")}>{TOC.map(([href, label]) =>
        <a key={href} href={href} className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-sm text-slate-600 transition hover:border-brand-500 hover:text-brand-700">{label}</a>)}</nav>
    </section>

    <section id="quickstart" className="scroll-mt-28">
      <Heading eyebrow="Quick Start" title={t("다섯 단계로 따라 하기")} note={t("상품을 찾고, 비교하고, 적기를 확인하고, 목표가를 걸어 두기까지의 순서입니다. 화면은 데모 모드에서 캡처했습니다.")} />
      <div className="space-y-16">{STEPS.map((step, i) => <Step key={step.image} step={step} index={i} />)}</div>
    </section>

    <section id="signals" className="scroll-mt-28">
      <Heading eyebrow="Signals" title={t("구매 타이밍 신호 읽는 법")} note={t("적기 점수는 과거 가격의 위치와 하락 가능성을 합친 0~100점의 참고 지표입니다. 미래 가격을 보장하지 않습니다.")} />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{SIGNAL_GUIDE.map(([icon, color, label, desc]) => <div key={label} className="card p-5">
        <span className={`badge ${color}`}><Icon name={icon} />{label}</span><p className="mt-3 text-sm leading-6 text-slate-600">{desc}</p></div>)}</div>
      <p className="mt-4 text-center text-xs text-slate-500">{t("'역대 최저가' 배지는 가격 이력이 30일 이상 쌓인 상품에만 붙습니다.")}{" "}<Link to="/guide" className="text-brand-700 underline">{t("구매 타이밍 이해하기")}</Link></p>
    </section>

    <section id="how-it-works" className="scroll-mt-28">
      <div className="keep-dark rounded-3xl bg-slate-900 p-8 text-white sm:p-10">
        <div className="mb-8 text-center"><p className="mb-2 text-xs font-semibold tracking-widest text-brand-100 uppercase">How It Works</p><h2 className="text-2xl sm:text-3xl">{t("수집부터 화면까지, 다섯 단계")}</h2></div>
        <ol className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">{PIPELINE.map(([icon, label, desc], i) => <li key={label} className="relative rounded-2xl bg-white/5 p-5 text-center">
          <span className="numeric absolute top-3 left-3 text-xs text-brand-100">{String(i + 1).padStart(2, '0')}</span>
          <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-brand-500/20 text-xl text-brand-100"><Icon name={icon} /></span>
          <p className="mt-3">{label}</p><p className="mt-1 text-xs text-slate-300">{desc}</p></li>)}</ol>
        <p className="mt-8 text-center text-sm leading-7 text-slate-300">{t("가격과 점수는 수집 데이터와 규칙 · 모델이 계산하고, AI는 그 결과를 사람의 말로 설명합니다. 숫자를 AI가 지어내지 않게 역할을 나눈 설계입니다.")}</p>
      </div>
    </section>

    <section id="engineering" className="scroll-mt-28">
      <Heading eyebrow="Engineering" title={t("기술 하이라이트")} note={t("화면 뒤에서는 실제 배포 파이프라인과 수집 일정이 돌아갑니다.")} />
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{TECH.map(([icon, title, body]) => <div key={title} className="card p-6">
        <span className="flex size-11 items-center justify-center rounded-xl bg-brand-50 text-lg text-brand-600"><Icon name={icon} /></span>
        <h3 className="mt-4 text-slate-900">{title}</h3><p className="mt-2 text-sm leading-7 text-slate-600">{body}</p></div>)}</div>
      <div className="card mt-6 flex flex-col items-center gap-4 p-6 text-center sm:flex-row sm:text-left">
        <span className="keep-dark flex size-12 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xl text-white"><i className="fa-brands fa-github" aria-hidden="true" /></span>
        <div className="flex-1"><h3 className="text-slate-900">{t("전체 소스 코드와 배포 기록이 공개되어 있습니다")}</h3><p className="mt-1 text-sm text-slate-600">{t("README와 docs/md에 수집 원칙, CI/CD, Render · EC2 · Netlify 배포 절차와 문제 해결 기록을 정리했습니다.")}</p></div>
        <a href="https://github.com/fsclass-n/timepick" target="_blank" rel="noreferrer" className="btn-primary shrink-0">{t("GitHub 저장소")}<Icon name="arrow-right" /></a>
      </div>
    </section>

    <section id="faq" className="scroll-mt-28"><Heading eyebrow="FAQ" title={t("자주 묻는 질문")} /><Faq /></section>

    <section className="keep-dark rounded-3xl bg-slate-900 p-10 text-center text-white">
      <Icon name="clock" className="text-3xl text-brand-100" />
      <h2 className="mt-4 text-2xl sm:text-3xl">{t("이제 직접 해 볼 차례입니다")}</h2>
      <p className="mx-auto mt-3 max-w-lg text-sm leading-7 text-slate-300">{t("관심 있는 상품을 검색하고 구매 타이밍 신호를 확인해 보세요. 목표가를 걸어 두면 가격이 내려갔을 때 알려 드립니다.")}</p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        <Link to="/search" className="btn-primary"><Icon name="magnifying-glass" />{t("가격 비교 시작하기")}</Link>
        <Link to="/" className="btn-ghost text-slate-200 hover:bg-slate-800 hover:text-white">{t("발견 화면으로")}</Link>
      </div>
    </section>
  </div>;
}
