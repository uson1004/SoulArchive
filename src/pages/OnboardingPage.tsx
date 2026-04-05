import { useState } from 'react'
import { useCompleteOnboardingMutation } from '../features/auth/hooks/useCompleteOnboardingMutation'
import type { SessionUser } from '../features/auth/model/types'

type OnboardingPageProps = {
  user: SessionUser
  onBack?: () => void
  onComplete?: () => void
}

const analysisFocusOptions = [
  '전생 직업과 업적이 궁금해요',
  '사진 속 분위기 기반 해석을 자세히 보고 싶어요',
  '증명서 형태로 깔끔하게 보관하고 싶어요',
]

export function OnboardingPage({ user, onBack, onComplete }: OnboardingPageProps) {
  const onboardingMutation = useCompleteOnboardingMutation()
  const [displayName, setDisplayName] = useState(user.name)
  const [birthYear, setBirthYear] = useState('2000')
  const [analysisFocus, setAnalysisFocus] = useState(analysisFocusOptions[0] ?? '')

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    onboardingMutation.mutate(
      {
        displayName: displayName.trim(),
        birthYear: Number(birthYear),
        analysisFocus,
      },
      {
        onSuccess: () => {
          onComplete?.()
        },
      },
    )
  }

  return (
    <div className="min-h-screen bg-[#f6f6f8] px-6 py-10 text-slate-900 lg:px-10">
      <div className="mx-auto max-w-5xl">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.2em] text-[#1152d4]">Onboarding</p>
            <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-slate-900">
              전생 체험 시작 전 기본 정보를 확인합니다
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              로그인한 계정으로 하루 최대 3회까지 체험할 수 있도록 이름과 선호 분석 방향을 저장합니다.
            </p>
          </div>

          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              뒤로 가기
            </button>
          ) : null}
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(320px,0.7fr)]">
          <form
            onSubmit={handleSubmit}
            className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
          >
            <div className="grid gap-6">
              <label className="grid gap-2">
                <span className="text-sm font-semibold text-slate-700">표시 이름</span>
                <input
                  value={displayName}
                  onChange={(event) => setDisplayName(event.target.value)}
                  className="h-12 rounded-xl border border-slate-200 px-4 outline-none transition focus:border-[#1152d4]"
                  placeholder="증명서에 표시할 이름"
                  minLength={2}
                  required
                />
              </label>

              <label className="grid gap-2">
                <span className="text-sm font-semibold text-slate-700">출생 연도</span>
                <input
                  value={birthYear}
                  onChange={(event) => setBirthYear(event.target.value)}
                  className="h-12 rounded-xl border border-slate-200 px-4 outline-none transition focus:border-[#1152d4]"
                  inputMode="numeric"
                  placeholder="예: 2000"
                  required
                />
              </label>

              <fieldset className="grid gap-3">
                <legend className="text-sm font-semibold text-slate-700">관심 있는 분석 방향</legend>
                {analysisFocusOptions.map((option) => (
                  <label
                    key={option}
                    className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 px-4 py-4 transition hover:border-[#1152d4]/40"
                  >
                    <input
                      type="radio"
                      name="analysisFocus"
                      value={option}
                      checked={analysisFocus === option}
                      onChange={() => setAnalysisFocus(option)}
                      className="mt-1"
                    />
                    <span className="text-sm leading-6 text-slate-700">{option}</span>
                  </label>
                ))}
              </fieldset>
            </div>

            {onboardingMutation.isError ? (
              <p className="mt-4 text-sm text-rose-600">
                {onboardingMutation.error instanceof Error
                  ? onboardingMutation.error.message
                  : '온보딩 저장에 실패했습니다.'}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={onboardingMutation.isPending}
              className="mt-8 inline-flex h-12 items-center justify-center rounded-xl bg-[#1152d4] px-6 text-sm font-semibold text-white transition hover:bg-[#0f48b7] disabled:cursor-not-allowed disabled:bg-slate-300"
            >
              {onboardingMutation.isPending ? '저장 중...' : '전생 체험 시작 준비 완료'}
            </button>
          </form>

          <section className="rounded-[2rem] border border-slate-200 bg-[linear-gradient(180deg,#0f172a_0%,#16203a_100%)] p-6 text-white shadow-sm sm:p-8">
            <div className="flex items-center gap-4">
              {user.avatarUrl ? (
                <img src={user.avatarUrl} alt={user.name} className="size-16 rounded-full object-cover" />
              ) : (
                <div className="grid size-16 place-items-center rounded-full bg-white/10 text-xl font-bold">
                  {user.name.slice(0, 1)}
                </div>
              )}
              <div>
                <p className="text-sm uppercase tracking-[0.2em] text-white/60">Signed in</p>
                <p className="mt-1 text-xl font-bold tracking-[-0.03em]">{user.name}</p>
                <p className="mt-1 text-sm text-white/70">{user.email}</p>
              </div>
            </div>

            <div className="mt-8 space-y-4">
              <InfoCard title="왜 필요한가요?" description="로그인한 사용자 기준으로 하루 3회 제한과 전생 체험 기록을 안전하게 관리하기 위해 저장합니다." />
              <InfoCard title="어디에 저장되나요?" description="Neon PostgreSQL에 온보딩 정보와 사용량이 함께 저장되어 실제 데이터로 연결됩니다." />
              <InfoCard title="완료 후 흐름" description="온보딩 완료 → 사진 업로드 → AI 분석 → 결과 확인 순서로 진행됩니다." />
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}

type InfoCardProps = {
  title: string
  description: string
}

function InfoCard({ title, description }: InfoCardProps) {
  return (
    <article className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur-sm">
      <p className="text-sm font-semibold text-white">{title}</p>
      <p className="mt-2 text-sm leading-6 text-white/70">{description}</p>
    </article>
  )
}
