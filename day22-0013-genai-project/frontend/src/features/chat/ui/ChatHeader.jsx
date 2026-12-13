import { useSelector } from 'react-redux'
import Icon from '../../../shared/components/Icon.jsx'
import IconButton from '../../../shared/components/IconButton.jsx'

function ChatHeader({ onMenuClick, onToggleTheme, onLogout, isLoggingOut, theme }) {
  const { selectedConversation, isDraftConversation } = useSelector(
    (state) => state.conversations,
  )
  const conversationTitle =
    selectedConversation?.title || (isDraftConversation ? 'New chat' : null)

  return (
    <header className="z-10 flex h-16 shrink-0 items-center justify-between border-b border-marketing-line/80 bg-marketing-bg/75 px-3 backdrop-blur-xl sm:h-[72px] sm:px-6">
      <div className="flex min-w-0 items-center gap-2.5 sm:gap-3.5">
        <IconButton
          className="text-marketing-muted hover:bg-marketing-raised hover:text-marketing-ink lg:hidden"
          icon="menu"
          label="Open conversations"
          onClick={onMenuClick}
        />
        <div className="min-w-0">
          <p className="mb-0.5 hidden text-[9px] font-semibold uppercase tracking-[0.16em] text-marketing-muted/70 sm:block">
            Downboot workspace
          </p>
          <h1 className="truncate text-sm font-semibold tracking-tight text-marketing-ink sm:text-[15px]">
            {conversationTitle || 'Select a conversation'}
          </h1>
          <p className="mt-0.5 hidden truncate text-[11px] text-marketing-muted sm:block sm:text-xs">
            {conversationTitle
              ? 'A thoughtful space for ideas'
              : 'Choose a conversation or start a new one'}
          </p>
        </div>
      </div>

      <div className="ml-2 flex shrink-0 items-center gap-1 sm:ml-3 sm:gap-2">
        <button
          className="rounded-xl border border-transparent px-2.5 py-2 text-[11px] font-medium text-marketing-muted transition hover:border-marketing-line hover:bg-marketing-panel hover:text-marketing-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:cursor-not-allowed disabled:opacity-50 sm:px-3.5 sm:text-xs"
          disabled={isLoggingOut}
          onClick={onLogout}
          type="button"
        >
          {isLoggingOut ? 'Signing out…' : 'Sign out'}
        </button>
        <span className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-marketing-line/80 bg-marketing-panel/80 px-2.5 text-[11px] font-medium text-marketing-ink shadow-sm sm:gap-2 sm:px-3 sm:text-xs">
          <Icon className="h-3.5 w-3.5 text-violet sm:h-4 sm:w-4" name="sparkles" />
          <span className="hidden text-marketing-muted sm:inline">Model</span>
          <span>Balanced</span>
        </span>
        <IconButton
          icon={theme === 'dark' ? 'sun' : 'moon'}
          label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
          onClick={onToggleTheme}
          pressed={theme === 'dark'}
          className="border border-marketing-line/80 bg-marketing-panel/70 text-marketing-muted shadow-sm hover:bg-marketing-raised hover:text-marketing-ink"
        />
      </div>
    </header>
  )
}

export default ChatHeader
