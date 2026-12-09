import Icon from '../../../shared/components/Icon.jsx'
import IconButton from '../../../shared/components/IconButton.jsx'

function ChatHeader({ onMenuClick, onToggleTheme, onLogout, isLoggingOut, theme }) {
  return (
    <header className="flex h-[68px] shrink-0 items-center justify-between border-b border-line bg-canvas/90 px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5">
        <IconButton
          className="lg:hidden"
          icon="menu"
          label="Open conversations"
          onClick={onMenuClick}
        />
        <div className="min-w-0">
          <h1 className="truncate text-sm font-semibold text-ink sm:text-[15px]">
            Planning a weekend getaway
          </h1>
          <p className="mt-0.5 text-xs text-muted">A thoughtful space for ideas</p>
        </div>
      </div>

      <div className="ml-3 flex shrink-0 items-center gap-1.5">
        <button
          className="rounded-xl px-3 py-2 text-xs font-medium text-muted transition hover:bg-hover hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          disabled={isLoggingOut}
          onClick={onLogout}
          type="button"
        >
          {isLoggingOut ? 'Signing out…' : 'Sign out'}
        </button>
        <button
          aria-label="Selected model: Balanced"
          className="inline-flex h-9 items-center gap-2 rounded-xl border border-line bg-surface px-3 text-xs font-medium text-ink shadow-sm transition hover:border-accent/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent sm:text-sm"
          type="button"
        >
          <span className="hidden text-muted sm:inline">Model</span>
          <span>Balanced</span>
          <Icon className="h-4 w-4 text-muted" name="chevronDown" />
        </button>
        <IconButton
          icon={theme === 'dark' ? 'sun' : 'moon'}
          label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          onClick={onToggleTheme}
          pressed={theme === 'dark'}
        />
      </div>
    </header>
  )
}

export default ChatHeader
