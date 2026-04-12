import { useEffect, useMemo, useState } from 'react'
import { AnalysisPage } from './pages/AnalysisPage'
import { AnalysisHistoryPage } from './pages/AnalysisHistoryPage'
import { AnalysisResultPage } from './pages/AnalysisResultPage'
import { GoogleSignInButton } from './features/auth/components/GoogleSignInButton'
import { useGoogleLoginMutation } from './features/auth/hooks/useGoogleLoginMutation'
import { useLogoutMutation } from './features/auth/hooks/useLogoutMutation'
import { useSessionQuery } from './features/auth/hooks/useSessionQuery'
import { useHealthQuery } from './features/health/hooks/useHealthQuery'
import type { SoulAnalysisResult } from './features/analysis/model/types'
import { OnboardingPage } from './pages/OnboardingPage'
import { PhotoUploadPage } from './pages/PhotoUploadPage'

const navItems = [
  { label: '서비스 안내', href: '#민원안내' },
  { label: '조회 절차', href: '#조회절차' },
  { label: '체험 시작', href: '#auth-access' },
  { label: '기관 소개', href: '#기관소개' },
]

const featureCards = [
  {
    icon: '⌁',
    title: '구글 로그인 기반 체험',
    description: '로그인한 사용자 기준으로 전생 체험 이력과 일일 제한이 안전하게 관리됩니다.',
  },
  {
    icon: '↗',
    title: 'Neon 실데이터 연결',
    description: '온보딩 정보, 사용자 계정, 일일 체험 횟수가 실제 PostgreSQL 데이터로 저장됩니다.',
  },
  {
    icon: '⌘',
    title: 'AI 증명서 발급',
    description: '온보딩 완료 후 사진 업로드와 분석을 거쳐 전생 증명서를 발급받을 수 있습니다.',
  },
]

const stats = [
  { label: '1일 체험 한도', value: '3회', change: '계정 기준' },
  { label: '인증 방식', value: 'Google', change: '실로그인' },
  { label: '데이터 저장소', value: 'Neon', change: 'PostgreSQL' },
]

const footerGroups = [
  { title: '이용안내', items: ['구글 로그인 안내', '온보딩 정책', '증명서 발급'] },
  { title: '데이터 정책', items: ['개인정보 처리방침', '이용약관', '일일 체험 제한 안내'] },
]

type Page = 'landing' | 'onboarding' | 'upload' | 'analysis' | 'result' | 'history'

function App() {
  const sessionQuery = useSessionQuery()
  const googleLoginMutation = useGoogleLoginMutation()
  const logoutMutation = useLogoutMutation()
  const healthQuery = useHealthQuery()

  const [currentPage, setCurrentPage] = useState<Page>('landing')
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null)
  const [analysisResult, setAnalysisResult] = useState<SoulAnalysisResult | null>(null)
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  const session = sessionQuery.data
  const user = session?.user ?? null
  const onboarding = session?.onboarding ?? null
  const usage = session?.usage ?? { limit: 3, usedToday: 0, remainingToday: 3 }
  const canExperience = Boolean(user && onboarding)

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

  useEffect(() => {
    if (!toastMessage) {
      return
    }

    const timeout = window.setTimeout(() => {
      setToastMessage(null)
    }, 4200)

    return () => {
      window.clearTimeout(timeout)
    }
  }, [toastMessage])

  useEffect(() => {
    if (!user && currentPage !== 'landing') {
      setCurrentPage('landing')
      setSelectedFile(null)
      setAnalysisResult(null)
      return
    }

    if (user && !onboarding && currentPage !== 'landing' && currentPage !== 'onboarding') {
      setCurrentPage('onboarding')
    }
  }, [currentPage, onboarding, user])

  const serviceStatusLabel =
    healthQuery.data?.status === 'ok'
      ? '정상 운영 중'
      : healthQuery.data?.status === 'degraded'
        ? '제한 운영 중'
        : '상태 확인 중'

  const serviceStatusTone =
    healthQuery.data?.status === 'ok'
      ? 'bg-emerald-500'
      : healthQuery.data?.status === 'degraded'
        ? 'bg-amber-500'
        : 'bg-slate-400'

  const lastCheckedLabel = healthQuery.data?.timestamp
    ? new Date(healthQuery.data.timestamp).toLocaleTimeString('ko-KR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '확인 중'

  const primaryCta = useMemo(() => {
    if (!user) {
      return { label: '구글 로그인으로 시작하기', href: '#auth-access' }
    }

    if (!onboarding) {
      return { label: '온보딩 계속하기', action: () => setCurrentPage('onboarding') }
    }

    return { label: '영혼 기록 조회하기', action: () => setCurrentPage('upload') }
  }, [onboarding, user])

  const handleFileSelect = (file: File | null) => {
    setSelectedFile(file)
    setAnalysisResult(null)
  }

  const handleStartAnalysis = () => {
    if (!selectedFile || !canExperience || usage.remainingToday <= 0) {
      return
    }

    setAnalysisResult(null)
    setCurrentPage('analysis')
  }

  const handleAnalysisSuccess = (result: SoulAnalysisResult) => {
    setAnalysisResult(result)
    void sessionQuery.refetch()
    setCurrentPage('result')
  }

  const handleOpenHistoryDetail = (result: SoulAnalysisResult) => {
    setAnalysisResult(result)
    setCurrentPage('result')
  }

  const handleRestart = () => {
    setCurrentPage('upload')
    setAnalysisResult(null)
  }

  const handleAnalysisError = (error: Error) => {
    setCurrentPage('upload')
    void sessionQuery.refetch()
    setToastMessage(
      error.message
        ? `영혼 조회에 실패했습니다. 사용 횟수는 차감하지 않았습니다. ${error.message}`
        : '영혼 조회에 실패했습니다. 사용 횟수는 차감하지 않았습니다. 업로드 화면에서 다시 시도해 주세요.',
    )
  }

  const toast = toastMessage ? <Toast message={toastMessage} onClose={() => setToastMessage(null)} /> : null

  const handleGoogleCredential = (credential: string) => {
    googleLoginMutation.mutate(credential, {
      onSuccess: (nextSession) => {
        if (nextSession.onboarding) {
          setCurrentPage('upload')
          return
        }

        setCurrentPage('onboarding')
      },
    })
  }

  const handleLogout = () => {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        setCurrentPage('landing')
        setSelectedFile(null)
        setAnalysisResult(null)
      },
    })
  }

  if (currentPage === 'onboarding' && user) {
    return (
      <>
        {toast}
        <OnboardingPage
          user={user}
          onBack={() => setCurrentPage('landing')}
          onComplete={() => setCurrentPage('upload')}
        />
      </>
    )
  }

  if (currentPage === 'upload' && canExperience) {
    return (
      <>
        {toast}
        <PhotoUploadPage
          onBack={() => setCurrentPage('landing')}
          selectedFile={selectedFile}
          onFileSelect={handleFileSelect}
          onStart={handleStartAnalysis}
          serviceStatusLabel={serviceStatusLabel}
          lastCheckedLabel={lastCheckedLabel}
          userName={onboarding?.displayName ?? user?.name ?? '사용자'}
          remainingToday={usage.remainingToday}
          onLogout={handleLogout}
          canStart={usage.remainingToday > 0}
        />
      </>
    )
  }

  if (currentPage === 'analysis' && canExperience) {
    return (
      <>
        {toast}
        <AnalysisPage
          file={selectedFile}
          imageUrl={selectedImageUrl}
          onBack={() => setCurrentPage('upload')}
          onSuccess={handleAnalysisSuccess}
          onError={handleAnalysisError}
        />
      </>
    )
  }

  if (currentPage === 'result' && analysisResult && canExperience) {
    return (
      <>
        {toast}
        <AnalysisResultPage
          result={analysisResult}
          onBackToUpload={() => setCurrentPage('upload')}
          onRestart={handleRestart}
        />
      </>
    )
  }

  if (currentPage === 'history' && user) {
    return (
      <>
        {toast}
        <AnalysisHistoryPage
          user={user}
          remainingToday={usage.remainingToday}
          onBack={() => setCurrentPage('landing')}
          onOpenResult={handleOpenHistoryDetail}
        />
      </>
    )
  }

  return (
    <>
      {toast}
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

            {user && onboarding ? (
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setCurrentPage('history')}
                  className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  분석 이력
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage('upload')}
                  className="rounded-lg bg-[#1152d4] px-5 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(17,82,212,0.65)] transition hover:bg-[#0f48b7]"
                >
                  체험 계속하기
                </button>
              </div>
            ) : (
              <a
                href="#auth-access"
                className="rounded-lg bg-[#1152d4] px-5 py-2 text-sm font-semibold text-white shadow-[0_8px_20px_-8px_rgba(17,82,212,0.65)] transition hover:bg-[#0f48b7]"
              >
                구글 로그인
              </a>
            )}

            {user ? (
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600 transition hover:bg-slate-200"
              >
                <span className={`size-2 rounded-full ${serviceStatusTone}`} />
                {usage.remainingToday}회 남음 · 로그아웃
              </button>
            ) : (
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-medium text-slate-600">
                <span className={`size-2 rounded-full ${serviceStatusTone}`} />
                로그인 후 체험 가능
              </div>
            )}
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
              구글 로그인과 Neon 실데이터 저장을 연결해 실제 사용자별 전생 체험 흐름을 만들었습니다.
              로그인 후 온보딩을 완료하면 하루 최대 3회까지 전생 증명서를 발급받을 수 있습니다.
            </p>

            <div className="mt-8 grid gap-3 sm:max-w-xl sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">현재 서비스 상태</p>
                <div className="mt-3 flex items-center gap-3">
                  <span className={`size-3 rounded-full ${serviceStatusTone}`} />
                  <strong className="text-base tracking-[-0.03em] text-slate-900">{serviceStatusLabel}</strong>
                </div>
                <p className="mt-2 text-sm text-slate-500">마지막 확인 {lastCheckedLabel}</p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-sm">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">현재 체험 상태</p>
                <p className="mt-3 text-base font-semibold tracking-[-0.03em] text-slate-900">
                  {user ? `${usage.remainingToday} / ${usage.limit}회 남음` : '로그인 필요'}
                </p>
                <p className="mt-2 text-sm text-slate-500">
                  {user
                    ? onboarding
                      ? `${onboarding.displayName} 님 계정으로 관리됩니다.`
                      : '온보딩을 완료하면 체험을 시작할 수 있습니다.'
                    : '구글 로그인 후 실제 데이터로 체험할 수 있습니다.'}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-4 sm:flex-row">
              {'action' in primaryCta ? (
                <button
                  type="button"
                  onClick={primaryCta.action}
                  className="rounded-xl bg-[#1152d4] px-8 py-4 text-base font-semibold text-white shadow-[0_20px_30px_-18px_rgba(17,82,212,0.85)] transition hover:bg-[#0f48b7]"
                >
                  {primaryCta.label}
                </button>
              ) : (
                <a
                  href={primaryCta.href}
                  className="rounded-xl bg-[#1152d4] px-8 py-4 text-center text-base font-semibold text-white shadow-[0_20px_30px_-18px_rgba(17,82,212,0.85)] transition hover:bg-[#0f48b7]"
                >
                  {primaryCta.label}
                </a>
              )}

              <a
                href="#민원안내"
                className="rounded-xl border-2 border-slate-200 bg-white px-8 py-[14px] text-center text-base font-medium text-slate-700 transition hover:border-slate-300"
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
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/10 to-transparent" />
                  <div className="absolute bottom-0 flex items-end gap-4 p-6 text-white md:p-8">
                    <div className="grid size-11 place-items-center rounded-full border border-white/20 bg-white/10 backdrop-blur">
                      <svg viewBox="0 0 24 24" className="size-5 fill-current" aria-hidden="true">
                        <path d="M6 4h9l3 3v13H6V4Zm2 2v12h8V8.2L14.8 6H8Zm2 3h4v2h-4V9Zm0 4h4v2h-4v-2Z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.24em] text-white/80">System Status</p>
                      <p className="mt-1 text-sm tracking-[-0.02em]">Google 로그인 · Neon 데이터베이스 · AI 증명서 발급 연동 완료</p>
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
              <h2 className="text-3xl font-semibold tracking-[-0.05em] text-slate-900">주요 서비스 안내</h2>
              <p className="mt-4 text-lg leading-8 tracking-[-0.02em] text-slate-600">
                로그인, 온보딩, 사용량 제한, AI 분석이 하나의 흐름으로 이어지도록 정리했습니다.
              </p>
            </div>

            <div className="mt-12 grid gap-6 lg:grid-cols-3">
              {featureCards.map((feature) => (
                <article key={feature.title} className="rounded-2xl border border-slate-200 bg-[#f6f6f8] p-8">
                  <div className="grid size-12 place-items-center rounded-xl bg-[#1152d4]/10 text-xl text-[#1152d4]">
                    {feature.icon}
                  </div>
                  <h3 className="mt-6 text-xl font-semibold tracking-[-0.05em] text-slate-900">{feature.title}</h3>
                  <p className="mt-3 text-sm leading-6 tracking-[-0.02em] text-slate-600">{feature.description}</p>
                </article>
              ))}
            </div>

            <div id="조회절차" className="mt-16 rounded-[2rem] border border-slate-200 bg-[#f6f6f8] p-6 sm:p-8">
              <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
                <div>
                  <h3 className="text-2xl font-semibold tracking-[-0.05em] text-slate-900">조회 절차</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">실로그인과 데이터 저장이 들어간 현재 흐름입니다.</p>
                </div>
                <a href="#auth-access" className="rounded-xl bg-[#1152d4] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0f48b7]">
                  체험 시작 영역으로 이동
                </a>
              </div>

              <div className="mt-8 grid gap-4 md:grid-cols-4">
                {[
                  { step: '01', title: '구글 로그인', description: 'Google Identity Services로 실제 계정 인증을 진행합니다.' },
                  { step: '02', title: '온보딩 저장', description: 'Neon DB에 표시 이름과 분석 선호 정보를 저장합니다.' },
                  { step: '03', title: '사진 업로드', description: '분석할 사진과 메타데이터를 확인한 뒤 체험을 시작합니다.' },
                  { step: '04', title: 'AI 분석', description: '서버가 사용량을 차감하고 Gemini 분석 후 결과를 반환합니다.' },
                ].map((item) => (
                  <article key={item.step} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                    <p className="text-sm font-bold tracking-[0.2em] text-[#1152d4]">{item.step}</p>
                    <h4 className="mt-4 text-xl font-semibold tracking-[-0.04em] text-slate-900">{item.title}</h4>
                    <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
                  </article>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section id="auth-access" className="mx-auto max-w-7xl px-5 py-24 lg:px-10 xl:px-16">
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,0.9fr)]">
            <section className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#1152d4]">체험 시작</p>
              <h2 className="mt-4 text-3xl font-semibold tracking-[-0.05em] text-slate-900">로그인 후 실제 데이터로 전생 체험</h2>
              <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
                구글 로그인으로 계정을 확인하고, Neon 데이터베이스에 온보딩 정보와 일일 체험 횟수를 저장합니다.
              </p>

              <div className="mt-8 rounded-2xl border border-slate-200 bg-[#f6f6f8] p-6">
                {sessionQuery.isLoading ? (
                  <p className="text-sm text-slate-600">세션을 확인하고 있습니다...</p>
                ) : user ? (
                  <div className="space-y-4">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{user.name} 님으로 로그인됨</p>
                      <p className="mt-1 text-sm text-slate-500">{user.email}</p>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">현재 상태</p>
                      <p className="mt-3 text-lg font-semibold tracking-[-0.03em] text-slate-900">
                        {onboarding ? '체험 준비 완료' : '온보딩 필요'}
                      </p>
                      <p className="mt-2 text-sm text-slate-600">
                        {onboarding
                          ? `${onboarding.displayName} 님 기준 오늘 ${usage.usedToday}회 사용 / ${usage.remainingToday}회 남음`
                          : '온보딩을 마치면 체험 가능 횟수와 사용자 기준이 활성화됩니다.'}
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row">
                      <button
                        type="button"
                        onClick={() => setCurrentPage(onboarding ? 'upload' : 'onboarding')}
                        className="rounded-xl bg-[#1152d4] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0f48b7]"
                      >
                        {onboarding ? '업로드 화면으로 이동' : '온보딩 계속하기'}
                      </button>
                      {onboarding ? (
                        <button
                          type="button"
                          onClick={() => setCurrentPage('history')}
                          className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                        >
                          분석 이력 보기
                        </button>
                      ) : null}
                      <button
                        type="button"
                        onClick={handleLogout}
                        className="rounded-xl border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                      >
                        로그아웃
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-5">
                    <div>
                      <p className="text-sm font-semibold text-slate-900">구글 계정으로 로그인</p>
                      <p className="mt-1 text-sm text-slate-500">로그인 후 온보딩을 완료하면 하루 최대 3회까지 체험할 수 있습니다.</p>
                    </div>

                    <GoogleSignInButton onCredential={handleGoogleCredential} />

                    {googleLoginMutation.isError ? (
                      <p className="text-sm text-rose-600">
                        {googleLoginMutation.error instanceof Error
                          ? googleLoginMutation.error.message
                          : '구글 로그인에 실패했습니다.'}
                      </p>
                    ) : null}
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-[2rem] bg-[linear-gradient(160deg,#1152d4_0%,#312e81_100%)] p-8 text-white shadow-sm">
              <h3 className="text-xl font-semibold tracking-[-0.04em]">실제 연결 상태</h3>
              <div className="mt-6 space-y-4">
                <StatusItem title="Google Login" value={user ? '연결됨' : '대기 중'} />
                <StatusItem title="Neon Database" value="연결 준비 완료" />
                <StatusItem title="Daily Limit" value={`${usage.limit}회 / 계정`} />
                <StatusItem title="Onboarding" value={onboarding ? '완료됨' : '미완료'} />
              </div>
            </section>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-5 py-6 lg:px-10 xl:px-16">
          <div className="grid gap-6 lg:grid-cols-3">
            {stats.map((stat) => (
              <article key={stat.label} className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <p className="text-sm uppercase tracking-[0.08em] text-slate-500">{stat.label}</p>
                <div className="mt-4 flex items-end justify-between gap-4">
                  <strong className="text-4xl font-semibold tracking-[-0.04em] text-slate-900">{stat.value}</strong>
                  <span className="text-sm font-bold text-[#1152d4]">{stat.change}</span>
                </div>
              </article>
            ))}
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
        </div>
      </footer>
      </div>
    </>
  )
}

type ToastProps = {
  message: string
  onClose: () => void
}

function Toast({ message, onClose }: ToastProps) {
  return (
    <div className="pointer-events-none fixed inset-x-0 top-4 z-[100] flex justify-center px-4">
      <div
        role="alert"
        aria-live="assertive"
        className="pointer-events-auto flex max-w-xl items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 shadow-lg"
      >
        <div className="mt-0.5 text-amber-600">⚠️</div>
        <p className="text-sm leading-6 text-amber-900">{message}</p>
        <button
          type="button"
          onClick={onClose}
          className="text-sm font-semibold text-amber-700 transition hover:text-amber-900"
        >
          닫기
        </button>
      </div>
    </div>
  )
}

type StatusItemProps = {
  title: string
  value: string
}

function StatusItem({ title, value }: StatusItemProps) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/5 px-5 py-4 backdrop-blur-sm">
      <p className="text-xs uppercase tracking-[0.18em] text-white/60">{title}</p>
      <p className="mt-2 text-lg font-semibold tracking-[-0.03em] text-white">{value}</p>
    </article>
  )
}

export default App
