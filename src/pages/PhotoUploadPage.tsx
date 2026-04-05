import { ChangeEvent, DragEvent, useEffect, useRef, useState } from 'react'

const profileImage =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="%231152d4"/><stop offset="100%" stop-color="%23818cf8"/></linearGradient></defs><rect width="120" height="120" rx="28" fill="url(%23bg)"/><circle cx="60" cy="46" r="22" fill="%23dbeafe"/><path d="M24 100c7-18 23-28 36-28s29 10 36 28" fill="%23dbeafe"/></svg>'

const sideNavItems = [
  {
    label: '사진 업로드',
    description: '분석할 사진을 선택하고 미리보기를 확인합니다.',
    active: true,
    icon: UploadNavIcon,
  },
  {
    label: 'AI 분석 진행',
    description: 'Gemini 엔진이 인상과 분위기를 토대로 기록 후보를 정리합니다.',
    active: false,
    icon: SearchIcon,
  },
  {
    label: '증명서 발급',
    description: '전생 증명서와 해석 메모를 확인하고 저장합니다.',
    active: false,
    icon: CertificateIcon,
  },
]

const footerLinks = ['개인정보처리방침', '서비스 약관', '헬프 데스크']

type PhotoUploadPageProps = {
  selectedFile?: File | null
  onFileSelect?: (file: File | null) => void
  onBack?: () => void
  onStart?: () => void
  serviceStatusLabel?: string
  lastCheckedLabel?: string
  userName?: string
  remainingToday?: number
  onLogout?: () => void
  canStart?: boolean
}

export function PhotoUploadPage({
  selectedFile = null,
  onFileSelect,
  onBack,
  onStart,
  serviceStatusLabel = '상태 확인 중',
  lastCheckedLabel = '확인 중',
  userName = '사용자',
  remainingToday = 0,
  onLogout,
  canStart = true,
}: PhotoUploadPageProps) {
  const inputRef = useRef<HTMLInputElement | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)

  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl(null)
      return
    }

    const objectUrl = URL.createObjectURL(selectedFile)
    setPreviewUrl(objectUrl)

    return () => {
      URL.revokeObjectURL(objectUrl)
    }
  }, [selectedFile])

  const handleFile = (file: File | null) => {
    if (!file) {
      return
    }

    onFileSelect?.(file)
    setIsDragging(false)
  }

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleFile(event.target.files?.[0] ?? null)
  }

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault()
    handleFile(event.dataTransfer.files?.[0] ?? null)
  }

  return (
    <div className="min-h-screen bg-[#f6f6f8] text-slate-900">
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-slate-200 bg-white">
          <div className="flex h-16 items-center justify-between px-6 lg:px-10">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onBack}
                className="flex items-center gap-3"
                disabled={!onBack}
              >
                <div className="grid size-8 place-items-center text-[#1152d4]">
                  <LogoIcon />
                </div>
                <span className="text-[1.125rem] font-bold tracking-[-0.05em]">전생관리국</span>
              </button>
            </div>

            <div className="flex items-center gap-4">
              <div className="hidden items-center gap-3 rounded-full bg-slate-100 px-4 py-2 sm:flex">
                <div className="grid size-8 place-items-center rounded-full bg-white text-[#1152d4]">
                  <BellIcon />
                </div>
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.16em] text-slate-400">
                    Service Health
                  </p>
                  <p className="text-sm font-semibold tracking-[-0.02em] text-slate-700">
                    {serviceStatusLabel}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 border-l border-slate-200 pl-4">
                <img
                  src={profileImage}
                  alt="관리자 프로필"
                  className="size-9 rounded-full object-cover"
                />
                <div className="hidden sm:block">
                  <p className="text-sm font-bold tracking-[-0.03em] text-slate-900">{userName}</p>
                  <p className="text-xs text-slate-500">오늘 남은 체험 {remainingToday}회</p>
                </div>
              </div>

              {onLogout ? (
                <button
                  type="button"
                  onClick={onLogout}
                  className="rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50"
                >
                  로그아웃
                </button>
              ) : null}
            </div>
          </div>
        </header>

        <div className="flex flex-1">
          <aside className="hidden w-64 shrink-0 border-r border-slate-200 bg-white lg:block">
            <div className="px-4 py-7">
              <p className="px-4 text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                진행 단계
              </p>
              <ul className="space-y-3">
                {sideNavItems.map((item) => {
                  const Icon = item.icon

                  return (
                    <li key={item.label}>
                      <div
                        className={[
                          'rounded-lg px-4 py-4 transition',
                          item.active
                            ? 'bg-[#1152d4]/10 text-[#1152d4]'
                            : 'bg-slate-50 text-slate-500',
                        ].join(' ')}
                      >
                        <div className="flex items-center gap-3">
                          <Icon />
                          <span className="text-base font-medium tracking-[-0.02em]">{item.label}</span>
                        </div>
                        <p className="mt-2 text-sm leading-6 text-slate-500">{item.description}</p>
                      </div>
                    </li>
                  )
                })}
              </ul>

              <div className="mt-8 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                  최근 점검
                </p>
                <p className="mt-2 text-base font-semibold tracking-[-0.03em] text-slate-800">
                  {serviceStatusLabel}
                </p>
                <p className="mt-1 text-sm text-slate-500">마지막 확인 {lastCheckedLabel}</p>
              </div>
            </div>
          </aside>

          <main className="flex-1">
            <div className="mx-auto max-w-[880px] px-6 pb-20 pt-14 lg:px-10 lg:pb-24 lg:pt-18">
              <div>
                <h1 className="text-[2.25rem] font-black tracking-[-0.06em] text-slate-900">
                  영혼 인식 및 사진 업로드
                </h1>
                <p className="mt-2 text-lg tracking-[-0.02em] text-slate-600">
                  정면 사진을 업로드하면 영혼 데이터베이스를 스캔합니다.
                </p>
              </div>

              <section className="mt-8 grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(240px,0.8fr)]">
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1152d4]">
                    업로드 안내
                  </p>
                  <p className="mt-3 text-base font-semibold tracking-[-0.03em] text-slate-900">
                    얼굴이 잘 보이는 정면 사진 1장을 준비해 주세요.
                  </p>
                  <p className="mt-2 text-sm leading-6 text-slate-600">
                    업로드 후에는 미리보기와 파일 정보를 한 번 더 보여 드려 불필요한 재시도를 줄입니다.
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-400">
                    현재 시스템 상태
                  </p>
                  <p className="mt-3 text-base font-semibold tracking-[-0.03em] text-slate-900">
                    {serviceStatusLabel}
                  </p>
                  <p className="mt-2 text-sm text-slate-500">마지막 점검 {lastCheckedLabel}</p>
                </div>
              </section>

              <section className="mt-12 rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
                <label
                  onDragEnter={() => setIsDragging(true)}
                  onDragOver={(event) => event.preventDefault()}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={[
                    'flex min-h-[390px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-16 text-center transition',
                    isDragging
                      ? 'border-[#1152d4] bg-[#1152d4]/[0.06]'
                      : 'border-slate-300 bg-slate-50/50',
                  ].join(' ')}
                >
                  <input
                    ref={inputRef}
                    type="file"
                    accept=".jpg,.jpeg,.png,.heic,image/jpeg,image/png,image/heic"
                    className="sr-only"
                    onChange={handleInputChange}
                  />

                  <div className="grid size-20 place-items-center rounded-full bg-[#1152d4]/10 text-[#1152d4]">
                    <UploadCloudIcon />
                  </div>

                  <h2 className="mt-6 text-[1.75rem] font-bold tracking-[-0.05em] text-slate-900">
                    {selectedFile ? selectedFile.name : '사진을 여기에 드래그하거나 클릭하세요'}
                  </h2>
                  <p className="mt-2 text-sm tracking-[-0.02em] text-slate-500">
                    JPG, PNG, HEIC 파일 지원 (최대 10MB)
                  </p>

                  <button
                    type="button"
                    onClick={() => inputRef.current?.click()}
                    className="mt-8 inline-flex items-center gap-2 rounded-lg bg-[#1152d4]/10 px-6 py-3 text-sm font-bold text-[#1152d4] transition hover:bg-[#1152d4]/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1152d4]"
                  >
                    <FolderIcon />
                    파일 선택하기
                  </button>

                  {selectedFile ? (
                    <p className="mt-5 text-sm text-slate-500">
                      선택된 파일 크기: {(selectedFile.size / 1024 / 1024).toFixed(2)}MB
                    </p>
                  ) : null}
                </label>
              </section>

              {previewUrl ? (
                <section className="mt-6 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(15,23,42,0.05)]">
                  <div className="border-b border-slate-200 px-5 py-4">
                    <p className="text-sm font-bold tracking-[-0.02em] text-slate-900">
                      분석 대상 미리보기
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      현재 선택한 사진이 그대로 Gemini 분석에 사용됩니다.
                    </p>
                  </div>
                  <div className="grid gap-0 md:grid-cols-[minmax(0,1.2fr)_minmax(280px,0.8fr)]">
                    <div className="relative min-h-[260px] bg-slate-100">
                      <img
                        src={previewUrl}
                        alt="업로드한 사진 미리보기"
                        className="h-full w-full object-cover"
                      />
                    </div>
                    <div className="flex flex-col justify-center gap-4 px-5 py-5">
                      <div>
                        <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#1152d4]">
                          Upload Metadata
                        </p>
                        <p className="mt-2 text-lg font-bold tracking-[-0.04em] text-slate-900">
                          {selectedFile?.name}
                        </p>
                      </div>
                      <p className="text-sm leading-6 text-slate-600">
                        얼굴 인상, 분위기, 조명, 구도 같은 시각 정보를 기반으로 결과를
                        생성합니다. 사진에 없는 사실은 확정하지 않고 해석 수준으로만
                        반영됩니다.
                      </p>
                      <div className="flex flex-wrap gap-2 text-xs text-slate-500">
                        <span className="rounded-full bg-slate-100 px-3 py-1">
                          {(((selectedFile?.size ?? 0) / 1024) / 1024).toFixed(2)}MB
                        </span>
                        <span className="rounded-full bg-slate-100 px-3 py-1">
                          {selectedFile?.type || 'image/*'}
                        </span>
                      </div>
                    </div>
                  </div>
                </section>
              ) : null}

              <div className="mt-8">
                <button
                  type="button"
                  onClick={onStart}
                  disabled={!selectedFile || !canStart}
                  className="flex h-14 w-full items-center justify-center gap-2 rounded-xl bg-[#1152d4] px-8 text-lg font-bold tracking-[-0.04em] text-white shadow-[0_10px_20px_-8px_rgba(17,82,212,0.45)] transition hover:bg-[#0f48b7] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1152d4] disabled:cursor-not-allowed disabled:bg-slate-300 disabled:shadow-none"
                >
                  <ScanIcon />
                  스캔 시작하기
                </button>
                {!selectedFile ? (
                  <p className="mt-3 text-center text-sm text-slate-500">
                    분석을 시작하려면 먼저 사진을 업로드해 주세요.
                  </p>
                ) : !canStart ? (
                  <p className="mt-3 text-center text-sm text-rose-600">
                    오늘 전생 체험 3회를 모두 사용했습니다. 내일 다시 시도해 주세요.
                  </p>
                ) : null}
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 py-2 text-xs tracking-[-0.02em] text-slate-400">
                <div className="inline-flex items-center gap-2">
                  <LockIcon />
                  데이터 보안 암호화 완료
                </div>
                <div className="inline-flex items-center gap-2">
                  <CheckIcon />
                  윤회 규정 준수
                </div>
              </div>
            </div>
          </main>
        </div>

        <footer className="border-t border-slate-200 bg-white">
          <div className="flex flex-col gap-4 px-8 py-10 text-sm text-slate-400 md:flex-row md:items-center md:justify-between">
            <p>© 2024 전생관리국(Bureau of Reincarnation Management). All rights reserved.</p>
            <div className="flex items-center gap-3 text-xs sm:gap-6 sm:text-sm">
              {footerLinks.map((item) => (
                <span key={item}>{item}</span>
              ))}
            </div>
          </div>
        </footer>
      </div>
    </div>
  )
}

function LogoIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-7 fill-none stroke-current stroke-[1.8]">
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

function UploadNavIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]">
      <path d="M12 15V5" />
      <path d="m8.5 8.5 3.5-3.5 3.5 3.5" />
      <path d="M5 13.5v4A1.5 1.5 0 0 0 6.5 19h11a1.5 1.5 0 0 0 1.5-1.5v-4" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]">
      <circle cx="11" cy="11" r="5" />
      <path d="m20 20-4.2-4.2" />
      <path d="M4 18h4" />
    </svg>
  )
}

function CertificateIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]">
      <path d="M7 4.5h10a1.5 1.5 0 0 1 1.5 1.5v8A1.5 1.5 0 0 1 17 15.5H7A1.5 1.5 0 0 1 5.5 14V6A1.5 1.5 0 0 1 7 4.5Z" />
      <path d="M9 8h6" />
      <path d="M9 11h6" />
      <path d="m10 15.5-.8 3 2.8-1.7 2.8 1.7-.8-3" />
    </svg>
  )
}

function UploadCloudIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-11 fill-none stroke-current stroke-[1.8]">
      <path d="M8.5 18a4.5 4.5 0 1 1 .7-8.9A5.5 5.5 0 0 1 20 11a4 4 0 0 1-1 7.9H8.5Z" />
      <path d="M12 14.5V8" />
      <path d="m9.5 10.5 2.5-2.5 2.5 2.5" />
    </svg>
  )
}

function FolderIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]">
      <path d="M3 7.5A1.5 1.5 0 0 1 4.5 6H9l1.5 2H19.5A1.5 1.5 0 0 1 21 9.5v7A1.5 1.5 0 0 1 19.5 18h-15A1.5 1.5 0 0 1 3 16.5v-9Z" />
    </svg>
  )
}

function ScanIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-5 fill-none stroke-current stroke-[1.8]">
      <circle cx="12" cy="8" r="2.3" />
      <path d="M7.5 18a4.5 4.5 0 0 1 9 0" />
      <path d="M4 7V4h3M20 7V4h-3M4 17v3h3M20 17v3h-3" />
    </svg>
  )
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[1.8]">
      <rect x="6.5" y="11" width="11" height="8" rx="1.5" />
      <path d="M9 11V8.5a3 3 0 0 1 6 0V11" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4 fill-none stroke-current stroke-[1.8]">
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}
