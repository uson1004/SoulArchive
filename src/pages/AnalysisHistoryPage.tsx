import { useEffect, useState } from 'react'
import type { SoulAnalysisResult } from '../features/analysis/model/types'
import { useAnalysisDetailQuery } from '../features/history/hooks/useAnalysisDetailQuery'
import { useAnalysisHistoryQuery } from '../features/history/hooks/useAnalysisHistoryQuery'
import type { AnalysisHistoryItem } from '../features/history/model/types'
import type { SessionUser } from '../features/auth/model/types'

type AnalysisHistoryPageProps = {
  user: SessionUser
  remainingToday: number
  onBack?: () => void
  onOpenResult?: (result: SoulAnalysisResult) => void
}

export function AnalysisHistoryPage({
  user,
  remainingToday,
  onBack,
  onOpenResult,
}: AnalysisHistoryPageProps) {
  const historyQuery = useAnalysisHistoryQuery(true)
  const [selectedAnalysisId, setSelectedAnalysisId] = useState<string | null>(null)
  const detailQuery = useAnalysisDetailQuery(selectedAnalysisId)

  useEffect(() => {
    if (selectedAnalysisId) {
      return
    }

    const firstId = historyQuery.data?.[0]?.id

    if (firstId) {
      setSelectedAnalysisId(firstId)
    }
  }, [historyQuery.data, selectedAnalysisId])

  const selectedItem = historyQuery.data?.find((item) => item.id === selectedAnalysisId) ?? null

  return (
    <div className="min-h-screen bg-[#f6f6f8] px-6 py-8 text-slate-900 lg:px-10">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-[#1152d4]">Analysis History</p>
            <h1 className="mt-3 text-4xl font-black tracking-[-0.06em] text-slate-900">
              {user.name} 님의 전생 분석 이력
            </h1>
            <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
              Neon DB에 저장된 이전 분석 결과를 다시 확인할 수 있습니다. 오늘 남은 체험은 {remainingToday}회입니다.
            </p>
          </div>

          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="rounded-full border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              메인으로 돌아가기
            </button>
          ) : null}
        </div>

        <div className="mt-10 grid gap-6 xl:grid-cols-[minmax(0,0.95fr)_minmax(360px,0.85fr)]">
          <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center justify-between gap-4">
              <h2 className="text-xl font-semibold tracking-[-0.04em] text-slate-900">저장된 분석 결과</h2>
              <span className="rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-600">
                {historyQuery.data?.length ?? 0}건
              </span>
            </div>

            {historyQuery.isLoading ? (
              <p className="mt-6 text-sm text-slate-500">이력을 불러오는 중...</p>
            ) : historyQuery.isError ? (
              <p className="mt-6 text-sm text-rose-600">
                {historyQuery.error instanceof Error
                  ? historyQuery.error.message
                  : '분석 이력을 불러오지 못했습니다.'}
              </p>
            ) : historyQuery.data?.length ? (
              <div className="mt-6 space-y-4">
                {historyQuery.data.map((item) => (
                  <HistoryCard
                    key={item.id}
                    item={item}
                    selected={item.id === selectedAnalysisId}
                    onClick={() => setSelectedAnalysisId(item.id)}
                    onOpenDetail={() => setSelectedAnalysisId(item.id)}
                  />
                ))}
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-slate-200 bg-slate-50 px-5 py-10 text-center text-sm text-slate-500">
                아직 저장된 분석 이력이 없습니다. 첫 전생 체험을 시작해 보세요.
              </div>
            )}
          </section>

          <section className="rounded-[2rem] border border-slate-200 bg-[linear-gradient(180deg,#0f172a_0%,#15213b_100%)] p-6 text-white shadow-sm sm:p-8">
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-white/60">선택한 기록 미리보기</p>

            {detailQuery.isLoading && selectedAnalysisId ? (
              <p className="mt-6 text-sm text-white/70">상세 정보를 불러오는 중...</p>
            ) : detailQuery.data ? (
              <div className="mt-6 space-y-5">
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-white/5">
                  <div className="aspect-[4/3] bg-slate-800">
                    <img
                      src={detailQuery.data.result.imageUrl}
                      alt={detailQuery.data.result.soulName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.18em] text-white/50">
                    {formatDate(selectedItem?.createdAt ?? detailQuery.data.createdAt)}
                  </p>
                  <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-white">
                    {detailQuery.data.result.soulName}
                  </h3>
                  <p className="mt-2 text-sm leading-6 text-white/70">{detailQuery.data.result.summary}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <PreviewStat label="발급번호" value={detailQuery.data.result.certificateId} />
                  <PreviewStat label="전생 직업" value={detailQuery.data.result.occupation} />
                  <PreviewStat label="활동 시대" value={detailQuery.data.result.era} />
                  <PreviewStat label="오라" value={detailQuery.data.result.auraColor} />
                </div>

                <button
                  type="button"
                  onClick={() => onOpenResult?.(detailQuery.data.result)}
                  className="inline-flex rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#1152d4] transition hover:bg-slate-100"
                >
                  전체 증명서 보기
                </button>
              </div>
            ) : (
              <div className="mt-6 rounded-2xl border border-dashed border-white/10 bg-white/5 px-5 py-10 text-sm text-white/60">
                왼쪽에서 분석 기록을 선택하면 상세 정보를 보여 줍니다.
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  )
}

type HistoryCardProps = {
  item: AnalysisHistoryItem
  selected: boolean
  onClick: () => void
  onOpenDetail?: (analysisId: string) => void
}

function HistoryCard({ item, selected, onClick, onOpenDetail }: HistoryCardProps) {
  return (
    <article
      className={[
        'rounded-2xl border p-4 transition sm:p-5',
        selected ? 'border-[#1152d4] bg-[#1152d4]/[0.04]' : 'border-slate-200 bg-white hover:border-slate-300',
      ].join(' ')}
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <button type="button" onClick={onClick} className="flex flex-1 items-start gap-4 text-left">
          <div className="size-20 overflow-hidden rounded-2xl bg-slate-100">
            <img src={item.imageUrl} alt={item.soulName} className="h-full w-full object-cover" />
          </div>
          <div className="flex-1">
            <p className="text-xs uppercase tracking-[0.18em] text-slate-400">{formatDate(item.createdAt)}</p>
            <h3 className="mt-2 text-lg font-semibold tracking-[-0.03em] text-slate-900">{item.soulName}</h3>
            <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-600">{item.summary}</p>
            <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
              <span className="rounded-full bg-slate-100 px-3 py-1">{item.occupation || '직업 정보 없음'}</span>
              <span className="rounded-full bg-slate-100 px-3 py-1">{item.era || '시대 정보 없음'}</span>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onOpenDetail?.(item.id)}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          증명서 보기
        </button>
      </div>
    </article>
  )
}

type PreviewStatProps = {
  label: string
  value: string
}

function PreviewStat({ label, value }: PreviewStatProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4">
      <p className="text-xs uppercase tracking-[0.16em] text-white/50">{label}</p>
      <p className="mt-2 text-sm font-semibold text-white">{value}</p>
    </div>
  )
}

function formatDate(value: string) {
  return new Date(value).toLocaleString('ko-KR', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
