import { useEffect, useRef } from 'react'

function LogoutDialog({ isLoggingOut, onCancel, onConfirm }) {
  const dialogRef = useRef(null)
  const cancelButtonRef = useRef(null)

  useEffect(() => {
    const previouslyFocused = document.activeElement
    cancelButtonRef.current?.focus()

    return () => {
      if (previouslyFocused instanceof HTMLElement) {
        previouslyFocused.focus()
      }
    }
  }, [])

  function handleKeyDown(event) {
    if (event.key === 'Escape') {
      event.preventDefault()
      onCancel()
      return
    }

    if (event.key !== 'Tab') {
      return
    }

    const buttons = Array.from(
      dialogRef.current?.querySelectorAll('button:not([disabled])') || [],
    )
    if (buttons.length === 0) {
      return
    }

    const firstButton = buttons[0]
    const lastButton = buttons[buttons.length - 1]

    if (event.shiftKey && document.activeElement === firstButton) {
      event.preventDefault()
      lastButton.focus()
    } else if (!event.shiftKey && document.activeElement === lastButton) {
      event.preventDefault()
      firstButton.focus()
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 grid place-items-center bg-slate-950/70 px-4 backdrop-blur-sm"
      onKeyDown={handleKeyDown}
    >
      <div
        aria-describedby="logout-dialog-description"
        aria-labelledby="logout-dialog-title"
        aria-modal="true"
        className="w-full max-w-sm rounded-[1.5rem] border border-marketing-line bg-marketing-panel p-5 shadow-2xl shadow-slate-950/40 sm:p-6"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <h2
          className="text-lg font-semibold text-marketing-ink"
          id="logout-dialog-title"
        >
          Sign out?
        </h2>
        <p
          className="mt-2 text-sm leading-6 text-marketing-muted"
          id="logout-dialog-description"
        >
          Are you sure you want to sign out?
        </p>
        <div className="mt-6 flex justify-end gap-3">
          <button
            className="rounded-xl border border-marketing-line px-4 py-2.5 text-sm font-medium text-marketing-muted transition hover:bg-marketing-raised hover:text-marketing-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric"
            onClick={onCancel}
            ref={cancelButtonRef}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-xl bg-gradient-to-br from-violet-500 to-electric px-4 py-2.5 text-sm font-medium text-white shadow-md shadow-electric/20 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
            disabled={isLoggingOut}
            onClick={onConfirm}
            type="button"
          >
            {isLoggingOut ? 'Signing out…' : 'Sign out'}
          </button>
        </div>
      </div>
    </div>
  )
}

export default LogoutDialog
