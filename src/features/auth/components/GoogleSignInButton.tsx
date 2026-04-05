import { useEffect, useRef } from 'react'

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (options: {
            client_id: string
            callback: (response: { credential?: string }) => void
          }) => void
          renderButton: (
            element: HTMLElement,
            options: {
              theme: 'outline' | 'filled_blue'
              size: 'large'
              text: 'signin_with' | 'continue_with'
              shape: 'pill' | 'rectangular'
              width?: number
            },
          ) => void
        }
      }
    }
  }
}

type GoogleSignInButtonProps = {
  onCredential: (credential: string) => void
}

export function GoogleSignInButton({ onCredential }: GoogleSignInButtonProps) {
  const buttonContainerRef = useRef<HTMLDivElement | null>(null)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim()

  useEffect(() => {
    if (!clientId || !buttonContainerRef.current) {
      return
    }

    let isCancelled = false

    const renderButton = () => {
      if (isCancelled || !buttonContainerRef.current || !window.google) {
        return
      }

      buttonContainerRef.current.innerHTML = ''
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: ({ credential }) => {
          if (credential) {
            onCredential(credential)
          }
        },
      })

      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        theme: 'filled_blue',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        width: 320,
      })
    }

    if (window.google) {
      renderButton()
      return () => {
        isCancelled = true
      }
    }

    const script = document.createElement('script')
    script.src = 'https://accounts.google.com/gsi/client'
    script.async = true
    script.defer = true
    script.onload = renderButton
    document.head.appendChild(script)

    return () => {
      isCancelled = true
    }
  }, [clientId, onCredential])

  if (!clientId) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4 text-sm text-amber-800">
        VITE_GOOGLE_CLIENT_ID가 설정되지 않아 구글 로그인을 렌더링할 수 없습니다.
      </div>
    )
  }

  return <div ref={buttonContainerRef} className="flex justify-center" />
}
