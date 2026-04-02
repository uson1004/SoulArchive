import { useEffect, useState } from 'react'
import { AnalysisPage } from './pages/AnalysisPage'
import { AnalysisResultPage } from './pages/AnalysisResultPage'
import type { SoulAnalysisResult } from './features/analysis/model/types'
import { useHealthQuery } from './features/health/hooks/useHealthQuery'
import { PhotoUploadPage } from './pages/PhotoUploadPage'

const navItems = [
  { label: '서비스 안내', href: '#민원안내' },
  { label: '조회 절차', href: '#조회절차' },
  { label: '기관 소개', href: '#기관소개' },
]

const featureCards = [
  {
    icon: '⌁',
    title: '전생 기록 열람',
    description:
      '암호화된 영혼 데이터를 기반으로 과거의 생애 기록을 안전하게 열람하세요.',
  },
  {
    icon: '↗',
    title: '환생 경로 추적',
    description:
      '현재 생으로 이어지는 환생의 여정과 인과관계를 체계적으로 분석합니다.',
  },
  {
    icon: '⌘',
    title: '영혼 업적 증명',
    description:
      '과거 생에서 쌓은 선행과 업적을 공식 문서로 발급받으실 수 있습니다.',
  },
]

const stats = [
  { label: '누적 조회 건수', value: '12,540,231', change: '+5.2%' },
  { label: '보관 중인 영혼 데이터', value: '4.5억+', change: '+0.1%' },
  { label: '오늘의 환생 처리량', value: '8,421', change: '+12%' },
]

const footerGroups = [
  { title: '이용안내', items: ['자주 묻는 질문', '온라인 민원', '증명서 발급'] },
  { title: '법적고지', items: ['개인정보 처리방침', '이용약관', '영혼데이터 보안'] },
]

function App() {
  const healthQuery = useHealthQuery()
  const [currentPage, setCurrentPage] = useState<'landing' | 'upload' | 'analysis' | 'result'>(
    'landing',
  )
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null)
  const [analysisResult, setAnalysisResult] = useState<SoulAnalysisResult | null>(null)

  useEffect(() => {
    if (!selectedFile) {
      setSelectedImageUrl(null)
      return
    }

    const objectUrl = URL.createObjectURL(selectedFile)
    setSelectedImageUrl(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [selectedFile])

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file)
    setAnalysisResult(null)
  }

  const handleStartAnalysis = () => {
    if (!selectedFile) {
      return
    }

    setAnalysisResult(null)
    setCurrentPage('analysis')
  }

  const handleAnalysisSuccess = (result: SoulAnalysisResult) => {
    setAnalysisResult(result)
    setCurrentPage('result')
  }

  const handleRestart = () => {
    setCurrentPage('upload')
    setAnalysisResult(null)
  }

  const serviceStatusLabel = healthQuery.data?.status === 'ok' ? '정상 운영 중' : '상태 확인 중'
  const serviceStatusTone =
    healthQuery.data?.status === 'ok'
      ? 'bg-emerald-500'
      : healthQuery.isError
        ? 'bg-amber-500'
        : 'bg-slate-400'
  const lastCheckedLabel = healthQuery.data?.timestamp
    ? new Date(healthQuery.data.timestamp).toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '확인 중'

  if (currentPage === 'upload') {
    return (
      <PhotoUploadPage
        onBack={() => setCurrentPage('landing')}
        selectedFile={selectedFile}
        onFileSelect={handleFileSelect}
        onStart={handleStartAnalysis}
        serviceStatusLabel={serviceStatusLabel}
        lastCheckedLabel={lastCheckedLabel}
      />
    )
  }

  if (currentPage === 'analysis') {
    return (
      <AnalysisPage
        file={selectedFile}
        imageUrl={selectedImageUrl}
        onBack={() => setCurrentPage('upload')}
        onSuccess={handleAnalysisSuccess}
      />
    )
  }

  if (currentPage === 'result' && analysisResult) {
    return (
      <AnalysisResultPage
        result={analysisResult}
        onBackToUpload={() => setCurrentPage('upload')}
        onRestart={handleRestart}
      />
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f6f8] text-slate-900">
      <header className="sticky top-0 z-50 border-b border-slate-200/90 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4 lg:px-10 xl:px-16">
          <div className="flex items-center gap-3">
            <div className="grid size-6 place-items-center text-[#1152d4]">
              <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                <path d="M12 3 3 7v2h1v8h16V9h1V7l-9-4Zm0 2.2L17.3 7H6.7L12 5.2ZM6 9h2v6H6V9Zm4 0h4v6h-4V9Zm6 0h2v6h-2V9Z" />
              </svg>
            </div>
            <span className="text-lg font-semibold tracking-[-0.04em]">전생관리국</span>
          </div>

          <div className="hidden items-center gap-8 text-sm text-slate-600 md:flex">
            <nav className="flex items-center gap-8">
              {navItems.map((item) => (
                <a key={item.label} href={item.href} className="transition hover:text-slate-900">
                  {item.label}
                </a>
              ))}
            </nav>
            <button
              type="button"
              onClick={() => setCurrentPage('upload')}
              className="rounded-lg bg-[#1152d4] px-5 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(17,82,212,0.65)] transition hover:bg-[#0f48b7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1152d4]"
            >
              사진으로 바로 조회
            </button>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
              <span className={`size-2 rounded-full ${serviceStatusTone}`} />
              비회원 체험 가능
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="mx-auto flex max-w-7xl flex-col gap-14 px-5 pb-24 pt-12 lg:flex-row lg:items-center lg:gap-16 lg:px-10 lg:pt-24 xl:px-16">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#1152d4]/10 px-3 py-1 text-xs font-medium uppercase tracking-[0.14em] text-[#1152d4]">
              <span className="size-2 rounded-full bg-[#1152d4]" />
              대한민국 공식 영혼 기록 보관소
            </div>
            <h1 className="mt-6 text-5xl font-semibold leading-none tracking-[-0.06em] text-slate-900 md:text-6xl">
              전생관리국 - 당신의
              <br />
              <span className="text-[#1152d4]">잊혀진 기록</span>을 찾아서
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 tracking-[-0.02em] text-slate-600">
              대한민국 전생기록 보관소에서 당신의 전생을 확인하세요. 현대적인 데이터
              아카이빙 기술로 당신의 과거를 안전하게 복원합니다.
            </p>
            <div className="mt-8 grid gap-3 sm:max-w-xl sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                  현재 서비스 상태
                </p>
                <div className="mt-3 flex items-center gap-3">
                  <span className={`size-3 rounded-full ${serviceStatusTone}`} />
                  <strong className="text-base tracking-[-0.03em] text-slate-900">
                    {serviceStatusLabel}
                  </strong>
                </div>
                <p className="mt-2 text-sm text-slate-500">마지막 확인 {lastCheckedLabel}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                  이용 절차
                </p>
                <p className="mt-3 text-base font-semibold tracking-[-0.03em] text-slate-900">
                  사진 업로드 → AI 분석 → 증명서 발급
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  별도 로그인 없이 바로 체험할 수 있습니다.
                </p>
              </div>
            </div>
            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              <button
                type="button"
                onClick={() => setCurrentPage('upload')}
                className="rounded-xl bg-[#1152d4] px-8 py-4 text-base font-semibold text-white shadow-[0_20px_30px_-18px_rgba(17,82,212,0.85)] transition hover:bg-[#0f48b7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1152d4]"
              >
                영혼 기록 조회하기
              </button>
              <a
                href="#민원안내"
                className="rounded-xl border-2 border-slate-200 bg-white px-8 py-[14px] text-center text-base font-medium text-slate-700 transition hover:border-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300"
              >
                서비스 안내
              </a>
            </div>
          </div>

          <div className="flex-1">
            <div className="relative">
              <div className="absolute inset-[-6px] rounded-2xl bg-gradient-to-r from-[#1152d4] to-[#818cf8] opacity-25 blur-md" />
              <div className="relative overflow-hidden rounded-2xl bg-white shadow-[0_25px_50px_-12px_rgba(0,0,0,0.28)]">
                <div className="relative aspect-video">
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(129,140,248,0.55),transparent_32%),radial-gradient(circle_at_80%_18%,rgba(17,82,212,0.5),transparent_30%),linear-gradient(135deg,#dbeafe_0%,#eff6ff_28%,#0f172a_100%)]" />
                  <div className="absolute inset-0 opacity-50 [background-image:linear-gradient(rgba(255,255,255,0.12)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.12)_1px,transparent_1px)] [background-size:28px_28px]" />
                  <div className="absolute left-8 top-8 h-28 w-28 rounded-full border border-white/35 bg-white/10 blur-[2px]" />
                  <div className="absolute right-12 top-12 h-40 w-40 rounded-full border border-white/20 bg-[#93c5fd]/20 blur-xl" />
                  <div className="absolute inset-x-10 top-1/2 h-px -translate-y-1/2 bg-gradient-to-r from-transparent via-white/60 to-transparent" />
                  <div className="absolute inset-y-10 left-1/2 w-px -translate-x-1/2 bg-gradient-to-b from-transparent via-white/40 to-transparent" />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/10 to-transparent" />
                  <div className="absolute bottom-0 flex items-end gap-4 p-6 text-white md:p-8">
                    <div className="grid size-11 place-items-center rounded-full border border-white/20 bg-white/10 backdrop-blur">
                      <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                        <path d="M6 4h9l3 3v13H6V4Zm2 2v12h8V8.2L14.8 6H8Zm2 3h4v2h-4V9Zm0 4h4v2h-4v-2Z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/80">
                        System Status
                      </p>
                      <p className="mt-1 text-sm tracking-[-0.02em]">
                        영혼 데이터베이스 실시간 동기화 중...
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="민원안내" className="border-y border-slate-200 bg-white">
          <div className="mx-auto max-w-7xl px-5 py-24 lg:px-10 xl:px-16">
            <div className="max-w-3xl">
              <h2 className="text-3xl font-semibold tracking-[-0.05em] text-slate-900">
                주요 서비스 안내
              </h2>
              <p className="mt-4 text-lg leading-8 tracking-[-0.02em] text-slate-600">
                전생관리국은 국민의 알 권리를 위해 투명하고 현대적인 전생 정보 공개
                서비스를 제공합니다.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {featureCards.map((feature) => (
                <article
                  key={feature.title}
                  className="rounded-2xl border border-slate-200 bg-[#f6f6f8] p-8"
                >
                  <div className="grid size-12 place-items-center rounded-xl bg-[#1152d4]/10 text-xl text-[#1152d4]">
                    {feature.icon}
                  </div>
                  <h3 className="mt-6 text-xl font-semibold tracking-[-0.05em] text-slate-900">
                    {feature.title}
                  </h3>
                  <p className="mt-3 text-sm leading-6 tracking-[-0.02em] text-slate-600">
                    {feature.description}
                  </p>
                </article>
              ))}
            </div>

            <div id="조회절차" className="mt-16 rounded-[2rem] border border-slate-200 bg-[#f6f6f8] p-6 sm:p-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h3 className="text-2xl font-semibold tracking-[-0.05em] text-slate-900">
                    조회 절차
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    첫 방문자도 막히지 않도록 필요한 단계만 남겼습니다.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setCurrentPage('upload')}
                  className="rounded-xl bg-[#1152d4] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0f48b7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1152d4]"
                >
                  바로 업로드 시작
                </button>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-3">
                {[
                  {
                    step: '01',
                    title: '사진 업로드',
                    description: '정면 사진을 선택하면 분석 대상과 메타데이터를 바로 확인합니다.',
                  },
                  {
                    step: '02',
                    title: 'AI 분석 진행',
                    description: 'Gemini 엔진이 시각 정보와 전생 기록 후보를 정리합니다.',
                  },
                  {
                    step: '03',
                    title: '증명서 확인',
                    description: '관찰 기록과 해석 메모가 담긴 전생 증명서를 확인하고 인쇄합니다.',
                  },
                ].map((item) => (
                  <article key={item.step} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <p className="text-sm font-bold tracking-[0.2em] text-[#1152d4]">{item.step}</p>
                    <h4 className="mt-4 text-xl font-semibold tracking-[-0.04em] text-slate-900">
                      {item.title}
                    </h4>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="기록조회" className="mx-auto max-w-7xl px-5 py-24 lg:px-10 xl:px-16">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <h2 className="text-[1.75rem] font-semibold tracking-[-0.05em] text-slate-900">
              실시간 서비스 현황
            </h2>
            <div className="inline-flex items-center gap-2 text-sm text-[#1152d4]">
              <span className="relative flex size-3">
                <span className="absolute inset-0 animate-ping rounded-full bg-[#1152d4] opacity-30" />
                <span className="relative size-3 rounded-full bg-[#1152d4]" />
              </span>
              실시간 업데이트 중
            </div>
          </div>

          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {stats.map((stat) => (
              <article
                key={stat.label}
                className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
              >
                <p className="text-sm uppercase tracking-[0.08em] text-slate-500">{stat.label}</p>
                <div className="mt-4 flex items-end justify-between gap-4">
                  <strong className="text-4xl font-semibold tracking-[-0.04em] text-slate-900">
                    {stat.value}
                  </strong>
                  <span className="text-sm font-bold text-emerald-600">{stat.change}</span>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-14 overflow-hidden rounded-[2rem] bg-[#1152d4]">
            <div className="bg-[linear-gradient(158deg,#1152d4_0%,#4338ca_50%,#312e81_100%)] px-6 py-16 text-center md:px-12">
              <h2 className="text-4xl font-semibold leading-tight tracking-[-0.06em] text-white md:text-5xl">
                지금 바로 당신의
                <br />
                과거를 확인해보세요
              </h2>
              <p className="mx-auto mt-4 max-w-2xl text-lg tracking-[-0.02em] text-indigo-100/90">
                개인정보 보호법에 따라 본인 인증 후 안전하게 조회하실 수 있습니다.
              </p>
              <button
                type="button"
                onClick={() => setCurrentPage('upload')}
                className="mt-8 rounded-xl bg-white px-8 py-4 text-base font-medium text-[#1152d4] shadow-[0_20px_25px_-8px_rgba(0,0,0,0.18)] transition hover:bg-slate-50"
              >
                사진 업로드로 바로 시작
              </button>
            </div>
          </div>
        </section>
      </main>

      <footer id="기관소개" className="border-t border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-5 py-14 lg:px-10 xl:px-16">
          <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
            <div className="max-w-sm">
              <div className="flex items-center gap-2">
                <div className="grid size-5 place-items-center text-[#1152d4]">
                  <svg viewBox="0 0 24 24" className="size-4 fill-current" aria-hidden="true">
                    <path d="M12 3 3 7v2h1v8h16V9h1V7l-9-4Zm0 2.2L17.3 7H6.7L12 5.2ZM6 9h2v6H6V9Zm4 0h4v6h-4V9Zm6 0h2v6h-2V9Z" />
                  </svg>
                </div>
                <span className="text-lg font-semibold tracking-[-0.04em]">전생관리국</span>
              </div>
              <p className="mt-4 text-sm leading-6 tracking-[-0.02em] text-slate-500">
                세종특별자치시 도움6로 42 (어진동) 정부세종청사
                <br />
                전생정보공개 및 영혼 기록 보관 전문 기관
              </p>
            </div>

            <div className="grid gap-10 sm:grid-cols-2 lg:flex lg:gap-12">
              {footerGroups.map((group) => (
                <div key={group.title}>
                  <h3 className="text-sm font-semibold text-slate-900">{group.title}</h3>
                  <ul className="mt-4 space-y-2 text-sm text-slate-500">
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}

              <div>
                <h3 className="text-sm font-semibold text-slate-900">고객센터</h3>
                <p className="mt-4 text-lg font-bold text-[#1152d4]">1588-1234</p>
                <p className="mt-1 text-xs text-slate-500">평일 09:00 - 18:00 (주말 휴무)</p>
              </div>
            </div>
          </div>

          <div className="mt-12 flex flex-col gap-6 border-t border-slate-100 pt-8 text-xs text-slate-400 md:flex-row md:items-center md:justify-between">
            <p>© 2024 Bureau of Pre-existence. Republic of Korea. All rights reserved.</p>
            <div className="flex items-center gap-5 text-slate-400">
              <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                <path d="M18.9 2H5.1A3.1 3.1 0 0 0 2 5.1v13.8A3.1 3.1 0 0 0 5.1 22h13.8a3.1 3.1 0 0 0 3.1-3.1V5.1A3.1 3.1 0 0 0 18.9 2ZM8 19H5V9h3v10Zm-1.5-11.3a1.7 1.7 0 1 1 0-3.4 1.7 1.7 0 0 1 0 3.4ZM19 19h-3v-4.8c0-1.2-.4-2-1.4-2s-1.6.7-1.8 1.4c-.1.2-.1.5-.1.8V19H9.8s.1-8.2 0-9h2.9v1.3c.4-.6 1.2-1.5 2.9-1.5 2.1 0 3.4 1.4 3.4 4.4V19Z" />
              </svg>
              <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                <path d="M13.5 10.6 20 3h-1.5l-5.7 6.6L8.2 3H3l6.8 9.8L3 21h1.5l6-6.9 4.8 6.9h5.2l-7-10.4Zm-2.2 2.5-.7-1L5.1 4.4h2.4l4.4 6.3.7 1 5.8 8.3H16l-4.7-6.9Z" />
              </svg>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default App
