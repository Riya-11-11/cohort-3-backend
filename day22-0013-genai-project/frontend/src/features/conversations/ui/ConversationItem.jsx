import { useEffect, useRef, useState } from 'react'
import Icon from '../../../shared/components/Icon.jsx'

function ConversationItem({
  active = false,
  deleteDisabled = false,
  disabled = false,
  isMenuOpen = false,
  isDeleting = false,
  isSavingRename = false,
  onDelete,
  onMenuOpenChange,
  onRename,
  onSelect,
  renameError,
  conversationId,
  title,
}) {
  const [isRenaming, setRenaming] = useState(false)
  const [draftTitle, setDraftTitle] = useState(title)
  const [validationError, setValidationError] = useState(null)
  const [isSubmitting, setSubmitting] = useState(false)
  const itemRef = useRef(null)
  const menuButtonRef = useRef(null)
  const inputId = `rename-title-${conversationId}`
  const errorId = `rename-error-${conversationId}`

  useEffect(() => {
    if (!isMenuOpen) {
      return undefined
    }

    function handlePointerDown(event) {
      if (!itemRef.current?.contains(event.target)) {
        onMenuOpenChange(false)
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        onMenuOpenChange(false)
        menuButtonRef.current?.focus()
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [isMenuOpen, onMenuOpenChange])

  async function handleRenameSubmit(event) {
    event.preventDefault()
    const trimmedTitle = draftTitle.trim()
    if (!trimmedTitle) {
      setValidationError('Conversation title cannot be empty.')
      return
    }
    if (isSubmitting || isSavingRename) {
      return
    }
    if (trimmedTitle === title) {
      setRenaming(false)
      setValidationError(null)
      return
    }

    setSubmitting(true)
    try {
      const succeeded = await onRename(trimmedTitle)
      if (succeeded) {
        setDraftTitle(trimmedTitle)
        setValidationError(null)
        setRenaming(false)
      }
    } finally {
      setSubmitting(false)
    }
  }

  if (isRenaming) {
    const errorMessage = validationError || renameError
    const isSaving = isSubmitting || isSavingRename

    return (
      <form
        aria-label={`Rename ${title}`}
        className="w-full rounded-2xl border border-electric/30 bg-marketing-raised p-2.5 shadow-lg shadow-black/10"
        onSubmit={handleRenameSubmit}
      >
        <label className="sr-only" htmlFor={inputId}>
          Conversation title
        </label>
        <input
          autoFocus
          aria-describedby={errorMessage ? errorId : undefined}
          aria-invalid={Boolean(errorMessage)}
          className="h-10 w-full rounded-xl border border-marketing-line bg-marketing-bg px-3 text-sm text-marketing-ink outline-none transition focus:border-electric/50 focus:ring-4 focus:ring-electric/10"
          disabled={isSaving}
          id={inputId}
          maxLength={120}
          onChange={(event) => {
            setDraftTitle(event.target.value)
            if (event.target.value.trim()) {
              setValidationError(null)
            }
          }}
          value={draftTitle}
        />
        {errorMessage && (
          <p className="mt-1 px-1 text-xs text-rose-400" id={errorId} role="alert">
            {errorMessage}
          </p>
        )}
        <div className="mt-2 flex justify-end gap-2">
          <button
            className="rounded-lg px-3 py-1.5 text-sm font-medium text-marketing-muted transition hover:bg-marketing-panel hover:text-marketing-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSaving}
            onClick={() => {
              setDraftTitle(title)
              setValidationError(null)
              setRenaming(false)
            }}
            type="button"
          >
            Cancel
          </button>
          <button
            className="rounded-lg bg-electric px-3 py-1.5 text-sm font-semibold text-white shadow-sm shadow-electric/20 transition hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:cursor-not-allowed disabled:opacity-60"
            disabled={isSaving}
            type="submit"
          >
            {isSaving ? 'Saving…' : 'Save'}
          </button>
        </div>
      </form>
    )
  }

  return (
    <div className={`group relative flex w-full items-center gap-1 rounded-2xl p-1 transition ${
      active ? 'bg-electric/[0.06]' : 'hover:bg-marketing-raised/45'
    }`} ref={itemRef}>
      <button
        aria-current={active ? 'page' : undefined}
        className={`flex min-w-0 flex-1 items-center gap-2.5 rounded-xl px-2.5 py-2.5 text-left text-sm transition ${
          active
            ? 'bg-gradient-to-r from-violet/10 to-electric/5 font-medium text-marketing-ink shadow-sm ring-1 ring-electric/15'
            : 'text-marketing-muted hover:text-marketing-ink'
        }`}
        disabled={disabled}
        onClick={() => {
          onMenuOpenChange(false)
          onSelect()
        }}
        type="button"
      >
        <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-xl transition ${
          active ? 'bg-violet/10 text-violet' : 'bg-marketing-bg/70 text-marketing-muted group-hover:text-marketing-ink'
        }`}>
          <Icon className="h-4 w-4" name="message" />
        </span>
        <span className="block min-w-0 flex-1 truncate">{title}</span>
      </button>
      <button
        aria-expanded={isMenuOpen}
        aria-haspopup="menu"
        aria-label={`More actions for ${title}`}
        className={`inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-marketing-muted transition hover:bg-marketing-panel hover:text-marketing-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric ${
          isMenuOpen ? 'bg-marketing-panel opacity-100' : 'opacity-70 group-hover:opacity-100 focus-visible:opacity-100'
        }`}
        disabled={disabled}
        onClick={() => onMenuOpenChange(!isMenuOpen)}
        ref={menuButtonRef}
        type="button"
      >
        <Icon name="more" />
      </button>
      {isMenuOpen && (
        <div
          aria-label={`Actions for ${title}`}
          className="absolute right-0 top-full z-50 mt-1 min-w-40 rounded-2xl border border-marketing-line bg-marketing-raised p-1.5 shadow-2xl shadow-black/25"
          role="menu"
        >
          <button
            className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-marketing-ink transition hover:bg-marketing-panel focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-electric disabled:cursor-not-allowed disabled:opacity-60"
            disabled={disabled || deleteDisabled || isDeleting || isSavingRename}
            onClick={() => {
              onMenuOpenChange(false)
              setDraftTitle(title)
              setValidationError(null)
              setRenaming(true)
            }}
            role="menuitem"
            type="button"
          >
            Rename
          </button>
          <button
            className="w-full rounded-xl px-3 py-2.5 text-left text-sm text-rose-300 transition hover:bg-rose-500/10 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-rose-400 disabled:cursor-not-allowed disabled:opacity-60"
            disabled={disabled || deleteDisabled || isDeleting}
            onClick={() => {
              onMenuOpenChange(false)
              onDelete()
            }}
            role="menuitem"
            type="button"
          >
            {isDeleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      )}
    </div>
  )
}

export default ConversationItem
