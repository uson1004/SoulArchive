import type { ReactNode } from 'react'
import type { SoulAnalysisResult } from '../features/analysis/model/types'

type AnalysisResultPageProps = {
  result: SoulAnalysisResult
  onRestart?: () => void
  onBackToUpload?: () => void
}

export function AnalysisResultPage({
  result,
  onRestart,
  onBackToUpload,
}: AnalysisResultPageProps) {
  return (
    <div className="min-h-screen bg-[#f6f6f8] text-slate-900">
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
          <div className="mx-auto flex max-w-[1180px] items-center justify-between px-4 py-4 sm:px-6 lg:px-10">
            <div className="flex items-center gap-3">
              <div className="grid size-8 place-items-center rounded-lg bg-[#1152d4] text-white">
                <LogoIcon />
              </div>
              <div>
                <p className="text-[1.125rem] font-bold tracking-[-0.05em] text-slate-900">전생관리국</p>
                <p className="text-xs uppercase tracking-[0.24em] text-[#1152d4]">Official Document</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
              <StatusBadge icon={<BellIcon />} label="발급 준비 완료" />
              <StatusBadge icon={<SettingsIcon />} label="AI 해석 기록 포함" />
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 py-8 sm:px-6 lg:px-10 lg:py-10">
          <div className="mx-auto flex max-w-[1180px] flex-col items-center">
            <section className="mb-6 grid w-full max-w-[850px] gap-4 md:grid-cols-[minmax(0,1.2fr)_minmax(220px,0.8fr)]">
              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1152d4]">
                  결과 요약
                </p>
                <p className="mt-3 text-base font-semibold tracking-[-0.03em] text-slate-900">
                  분석 결과와 사진 관찰 기록, 해석 메모를 한 문서 안에 정리했습니다.
                </p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  출력 전에 관찰 기록과 해석 메모를 함께 확인하면 결과 맥락을 더 쉽게 파악할 수 있습니다.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-6">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                  문서 정보
                </p>
                <dl className="mt-3 space-y-2 text-sm text-slate-600">
                  <div className="flex items-center justify-between gap-3">
                    <dt>발급 번호</dt>
                    <dd className="font-semibold text-slate-900">{result.certificateId}</dd>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <dt>발행일</dt>
                    <dd className="font-semibold text-slate-900">{result.issueDate}</dd>
                  </div>
                </dl>
              </div>
            </section>

            <section className="w-full max-w-[850px] rounded-[16px] border border-[rgba(17,82,212,0.13)] bg-[#f9f7f2] px-6 py-8 shadow-[0px_0px_0px_12px_rgba(17,82,212,0.02),0px_20px_50px_0px_rgba(0,0,0,0.10)] sm:px-10 sm:py-12 lg:px-[81px] lg:py-[81px]">
              <div className="relative overflow-hidden">
                <div className="pointer-events-none absolute right-[-48px] top-[-56px] h-44 w-44 rounded-full border border-[#1152d4]/10 bg-[radial-gradient(circle_at_center,rgba(17,82,212,0.12),rgba(17,82,212,0))]" />

                <div className="relative flex flex-col items-center text-center">
                  <p className="text-[14px] font-bold tracking-[0.28em] text-[#1152d4]">
                    OFFICIAL DOCUMENT
                  </p>
                  <div className="mt-4 border-b-2 border-[#1152d4]/20 px-4 pb-6 sm:px-16 sm:pb-[34px]">
                    <h1 className="text-[2.25rem] font-bold tracking-[-0.08em] text-slate-800 sm:text-[3rem]">
                      전 생 증 명 서
                    </h1>
                  </div>
                  <p className="mt-6 max-w-[420px] text-[15px] leading-6 tracking-[-0.02em] text-slate-500 sm:text-base">
                    본 증명서는 귀하의 이전 생애에 대한 공식적인 기록임을 인증합니다.
                  </p>
                </div>

                <div className="mt-10 flex flex-col gap-8 lg:mt-12 lg:flex-row lg:items-start lg:justify-center lg:gap-12">
                  <div className="mx-auto w-full max-w-[260px] lg:mx-0 lg:max-w-[197px]">
                    <div className="overflow-hidden rounded-[12px] bg-slate-200 shadow-[inset_0px_2px_4px_rgba(0,0,0,0.05)]">
                      <div className="relative aspect-square bg-[#e2e8f0] lg:aspect-[197.33/197.33]">
                        <img
                          src={result.imageUrl}
                          alt="분석에 사용된 사진"
                          className="absolute inset-0 h-full w-full object-cover grayscale"
                        />
                        <div className="absolute inset-0 bg-[#1152d4]/10 mix-blend-multiply" />
                      </div>
                    </div>
                  </div>

                  <div className="flex-1">
                    <section className="border-l-4 border-[#1152d4] pl-6 sm:pl-7">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                        전생의 성명
                      </p>
                      <h2 className="mt-2 text-[1.7rem] font-bold tracking-[-0.04em] text-slate-800 sm:text-[24px] sm:leading-8">
                        {result.soulName} ({result.soulNameHanja})
                      </h2>
                    </section>

                    <section className="mt-6 border-l-4 border-slate-300 pl-6 sm:pl-7">
                      <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                        관리 번호
                      </p>
                      <p className="mt-2 text-lg font-medium tracking-[-0.02em] text-slate-600">
                        {result.certificateId}
                      </p>
                    </section>
                  </div>
                </div>

                <section className="mt-10 rounded-[12px] border border-[rgba(226,232,240,0.6)] bg-white/60 backdrop-blur-[6px] lg:mt-12">
                  <div className="px-5 py-6 sm:px-8 sm:py-10 lg:px-[41px] lg:py-[57px]">
                    <InfoRow label="전생의 직업" value={result.occupation} />
                    <InfoRow label="활동 시대" value={result.era} />
                    <InfoRow label="영혼 원형" value={result.soulArchetype} />
                    <InfoRow label="대표 오라" value={result.auraColor} />
                    <InfoRow
                      label="주요 업적"
                      value={result.achievements.join(' ')}
                      multiline
                    />
                    <div className="flex flex-col gap-4 pt-6 sm:flex-row sm:items-start">
                      <div className="w-full max-w-[128px] text-sm font-bold tracking-[-0.02em] text-slate-400">
                        영혼의 특질
                      </div>
                      <div className="flex flex-wrap gap-3">
                        {result.traits.map((trait) => (
                          <span
                            key={trait}
                            className="rounded-full bg-[#1152d4]/10 px-3 py-1 text-sm font-medium tracking-[-0.02em] text-[#1152d4]"
                          >
                            {trait}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="mt-8 grid gap-6 lg:grid-cols-2">
                  <article className="rounded-[12px] border border-slate-200/80 bg-white/75 p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1152d4]">
                      사진 관찰 기록
                    </p>
                    <p className="mt-4 text-[15px] leading-7 tracking-[-0.02em] text-slate-700">
                      {result.visualSummary}
                    </p>
                    <ul className="mt-5 space-y-3">
                      {result.keyObservations.map((observation) => (
                        <li
                          key={observation}
                          className="rounded-xl bg-slate-50 px-4 py-3 text-sm leading-6 text-slate-600"
                        >
                          {observation}
                        </li>
                      ))}
                    </ul>
                  </article>

                  <article className="rounded-[12px] border border-slate-200/80 bg-white/75 p-6">
                    <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1152d4]">
                      해석 메모
                    </p>
                    <ul className="mt-4 space-y-3">
                      {result.interpretationNotes.map((note) => (
                        <li
                          key={note}
                          className="rounded-xl border border-[#1152d4]/10 bg-[#1152d4]/[0.04] px-4 py-3 text-sm leading-6 text-slate-700"
                        >
                          {note}
                        </li>
                      ))}
                    </ul>
                  </article>
                </section>

                <section className="mt-10 border-t border-slate-200/70 pt-8 lg:mt-12 lg:pt-10">
                  <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
                    <div>
                      <p className="text-sm tracking-[-0.02em] text-slate-400">
                        발행일: {result.issueDate}
                      </p>
                      <p className="mt-3 text-[1.35rem] font-bold tracking-[0.3em] text-slate-800 sm:text-2xl">
                        대한민국 전생관리국 총장
                      </p>
                    </div>

                    <div className="relative flex items-center justify-center self-start lg:self-auto">
                      <div className="absolute inset-1 rounded-full bg-[#1152d4]/5 blur-xl" />
                      <div className="rotate-[-12deg] border-4 border-solid border-red-600 p-2">
                        <div className="border-2 border-red-600 px-3 py-2 text-center text-[10px] font-bold leading-tight tracking-[-0.02em] text-red-600">
                          <p>전생</p>
                          <p>관리</p>
                          <p>국인</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            </section>

            <div className="mt-8 flex flex-col items-center gap-4 text-center">
              <p className="max-w-md text-sm tracking-[-0.02em] text-slate-500">
                {result.summary} {result.confidenceNote}
              </p>

              <div className="flex w-full max-w-[850px] flex-col gap-4 rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:px-6">
                <div className="text-left">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                    다음 작업
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    증명서를 인쇄하거나 새로운 사진으로 다시 분석할 수 있습니다.
                  </p>
                </div>

                <div className="flex flex-col gap-3 sm:flex-row">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#1152d4] px-8 py-3 text-base font-bold tracking-[-0.02em] text-white shadow-[0px_10px_15px_-3px_rgba(17,82,212,0.2),0px_4px_6px_-4px_rgba(17,82,212,0.2)] transition hover:bg-[#0f48b7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1152d4]"
                  >
                    <PrintIcon />
                    증명서 인쇄하기
                  </button>
                  <button
                    type="button"
                    onClick={onRestart ?? onBackToUpload}
                    className="rounded-full bg-slate-200 px-8 py-3 text-base font-bold tracking-[-0.02em] text-slate-800 transition hover:bg-slate-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-300"
                  >
                    다른 전생 찾기
                  </button>
                </div>
              </div>
            </div>
          </div>
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex max-w-[1180px] justify-center px-6 py-8 text-center text-xs tracking-[-0.02em] text-slate-400">
            © 2024 Bureau of Past Life Records. All rights reserved.
          </div>
        </footer>
      </div>
    </div>
  )
}

type InfoRowProps = {
  label: string
  value: string
  multiline?: boolean
}

function InfoRow({ label, value, multiline = false }: InfoRowProps) {
  return (
    <div className="border-b border-slate-100 py-5 last:border-b-0 lg:flex lg:items-start lg:gap-6">
      <div className="w-full max-w-[128px] text-sm font-bold tracking-[-0.02em] text-slate-400">
        {label}
      </div>
      <div
        className={[
          'mt-2 flex-1 text-[17px] tracking-[-0.02em] text-slate-800 lg:mt-0',
          multiline ? 'leading-8' : 'font-medium leading-7',
        ].join(' ')}
      >
        {value}
      </div>
    </div>
  )
}

type StatusBadgeProps = {
  label: string
  icon: ReactNode
}

function StatusBadge({ label, icon }: StatusBadgeProps) {
  return (
    <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold tracking-[-0.02em] text-slate-600 sm:text-sm">
      <span className="text-[#1152d4]">{icon}</span>
      <span>{label}</span>
    </div>
  )
}

function LogoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[1.8]">
      <path d="m12 2 8 4.5v9L12 20l-8-4.5v-9L12 2Z" />
      <path d="m12 7 3.5 2v4L12 15l-3.5-2V9L12 7Z" />
      <path d="M12 2v5" />
    </svg>
  )
}

function BellIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]">
      <path d="M15 17H5l1.2-1.6c.5-.7.8-1.6.8-2.5V10a5 5 0 1 1 10 0v2.9c0 .9.3 1.8.8 2.5L19 17h-4Z" />
      <path d="M10 20a2 2 0 0 0 4 0" />
    </svg>
  )
}

function SettingsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]">
      <path d="m12 3 1.2 2.6 2.8.4-2 2 .5 2.8L12 9.6l-2.5 1.2.5-2.8-2-2 2.8-.4L12 3Z" />
      <circle cx="12" cy="13.2" r="3.3" />
      <path d="M4 13.2h1.8M18.2 13.2H20M6.4 18.4l1.3-1.3M16.3 8.4l1.3-1.3M6.4 8l1.3 1.3M16.3 18l1.3 1.3" />
    </svg>
  )
}

function PrintIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]">
      <path d="M7 8V4h10v4" />
      <rect x="5" y="9" width="14" height="8" rx="2" />
      <path d="M8 14h8v6H8z" />
    </svg>
  )
}
