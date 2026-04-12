import { useEffect, useMemo, useState } from 'react'
import { useAnalyzeSoulMutation } from '../features/analysis/hooks/useAnalyzeSoulMutation'
import type { SoulAnalysisResult } from '../features/analysis/model/types'

type AnalysisPageProps = {
  file: File | null
  imageUrl: string | null
  onBack?: () => void
  onSuccess?: (result: SoulAnalysisResult) => void
  onError?: (error: Error) => void
}

const statusMessages = [
  '업로드한 사진의 윤회 흔적을 스캔하고 있습니다.',
  'Gemini 분석 엔진이 전생 기록 후보를 정리하고 있습니다.',
  '전생 증명서에 필요한 이름, 업적, 영혼 특질을 작성 중입니다.',
]

export function AnalysisPage({ file, imageUrl, onBack, onSuccess, onError }: AnalysisPageProps) {
  const analysisMutation = useAnalyzeSoulMutation()
  const [progress, setProgress] = useState(8)

  useEffect(() => {
    if (!file || !imageUrl || analysisMutation.isPending || analysisMutation.isSuccess) {
      return
    }

    analysisMutation.mutate(
      { file, imageUrl },
      {
        onSuccess,
        onError,
      },
    )
  }, [analysisMutation, file, imageUrl, onError, onSuccess])

  useEffect(() => {
    if (analysisMutation.isError) {
      setProgress(100)
      return
    }

    if (!analysisMutation.isPending) {
      setProgress(8)
      return
    }

    setProgress((current) => (current < 12 ? 12 : current))

    const interval = window.setInterval(() => {
      setProgress((current) => {
        if (current >= 92) {
          return current
        }

        const increment = current < 35 ? 9 : current < 60 ? 6 : current < 78 ? 4 : 2
        return Math.min(current + increment, 92)
      })
    }, 500)

    return () => {
      window.clearInterval(interval)
    }
  }, [analysisMutation.isError, analysisMutation.isPending])

  const handleRetry = () => {
    if (!file || !imageUrl) {
      return
    }

    setProgress(12)
    analysisMutation.mutate({ file, imageUrl }, { onSuccess, onError })
  }

  const statusLabel = useMemo(() => {
    if (analysisMutation.isError) {
      return '분석 요청에 실패했습니다'
    }

    const messageIndex = progress < 34 ? 0 : progress < 68 ? 1 : 2
    return statusMessages[messageIndex]
  }, [analysisMutation.isError, progress])

  const progressLabel = analysisMutation.isError ? 'Retry Ready' : `${progress}%`
  const progressStateLabel = analysisMutation.isError
    ? 'Request Failed'
    : progress < 34
      ? 'Image Scan'
      : progress < 68
        ? 'Pattern Matching'
        : 'Certificate Drafting'

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#0f1218] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,#1f2a44_0%,#11151d_45%,#0b0d12_100%)]" />

      <div
        className="absolute left-1/2 top-1/2 size-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#1152d4] opacity-55 blur-[60px]"
        data-node-id="1002:289"
      />

      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.03),rgba(255,255,255,0))]" />

      {onBack ? (
        <button
          type="button"
          onClick={onBack}
          className="absolute left-6 top-6 z-20 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-sm text-white/80 backdrop-blur transition hover:bg-white/10 hover:text-white"
        >
          <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[1.8]">
            <path d="m15 18-6-6 6-6" />
          </svg>
          업로드로 돌아가기
        </button>
      ) : null}

      <main className="relative z-10 flex min-h-screen flex-col items-center justify-center px-6 text-center">
        <div className="relative flex h-28 w-28 items-center justify-center">
          <div className="absolute inset-0 rounded-full border border-white/10 bg-white/5 backdrop-blur-sm" />
          <div className="absolute inset-2 rounded-full border border-[#4a8fff]/30" />
          <div className="absolute inset-0 animate-spin rounded-full border-2 border-white/10 border-t-[#76a8ff]" />
          <div className="relative z-10 text-[#d9e6ff]">
            <svg viewBox="0 0 24 24" className="size-10 fill-none stroke-current stroke-[1.7]">
              <path d="M12 4v4" />
              <path d="M12 16v4" />
              <path d="M4 12h4" />
              <path d="M16 12h4" />
              <circle cx="12" cy="12" r="4.5" />
            </svg>
          </div>
        </div>

        <div className="mt-10" data-node-id="1002:299">
          <h1 className="text-4xl font-extrabold tracking-[-0.06em] text-[#f8fbff]">
            {analysisMutation.isError ? '영혼 기록 분석 실패' : '영혼 기록 분석 중'}
          </h1>
        </div>

        <p className="mt-4 max-w-xl text-base leading-7 tracking-[-0.02em] text-white/70">
          {analysisMutation.isError
            ? analysisMutation.error instanceof Error
              ? analysisMutation.error.message
              : 'Gemini 응답을 처리하지 못했습니다. 다시 시도해 주세요.'
            : '업로드한 사진을 기반으로 전생 데이터베이스와 공명 패턴을 대조하고 있습니다. 잠시만 기다려 주세요.'}
        </p>

        <p className="mt-3 text-sm uppercase tracking-[0.18em] text-[#76a8ff]">{statusLabel}</p>

        <div className="mt-10 w-full max-w-md">
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div
              className={[
                'h-full rounded-full bg-[linear-gradient(90deg,#5f93ff_0%,#1152d4_55%,#8ab3ff_100%)] transition-[width] duration-500 ease-out',
                analysisMutation.isError ? '' : 'animate-pulse',
              ].join(' ')}
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-3 flex items-center justify-between text-xs uppercase tracking-[0.18em] text-white/45">
            <span>{progressStateLabel}</span>
            <span>{progressLabel}</span>
          </div>
        </div>

        {analysisMutation.isError && file && imageUrl ? (
          <button
            type="button"
            onClick={handleRetry}
            className="mt-8 rounded-full bg-white px-6 py-3 text-sm font-semibold text-[#1152d4] transition hover:bg-white/90"
          >
            다시 분석하기
          </button>
        ) : null}
      </main>
    </div>
  )
}
