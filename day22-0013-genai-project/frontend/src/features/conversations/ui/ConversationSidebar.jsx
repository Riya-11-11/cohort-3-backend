import BrandMark from '../../../shared/components/BrandMark.jsx'
import Icon from '../../../shared/components/Icon.jsx'
import IconButton from '../../../shared/components/IconButton.jsx'
import ConversationItem from './ConversationItem.jsx'

const conversationGroups = [
  {
    label: 'Today',
    conversations: [
      { title: 'Planning a weekend getaway', active: true },
      { title: 'Ideas for a dinner party' },
    ],
  },
  {
    label: 'Yesterday',
    conversations: [{ title: 'Learning a new skill' }],
  },
  {
    label: 'Previous 7 days',
    conversations: [
      { title: 'A simple morning routine' },
      { title: 'Books for a long flight' },
    ],
  },
]

function ConversationSidebar({ isOpen, onClose }) {
  const visibilityClass = isOpen
    ? 'fixed inset-y-0 left-0 z-40 flex w-72 max-w-[88vw] shadow-2xl'
    : 'hidden'

  return (
    <aside
      aria-label="Conversation navigation"
      className={`${visibilityClass} h-dvh shrink-0 flex-col border-r border-line bg-sidebar px-3 py-5 lg:static lg:z-auto lg:flex lg:w-72 lg:max-w-none lg:shadow-none`}
    >
      <div className="flex items-center justify-between px-2">
        <BrandMark />
        <IconButton
          className="lg:hidden"
          icon="close"
          label="Close conversations"
          onClick={onClose}
        />
      </div>

      <button
        className="mt-8 flex h-11 items-center gap-2.5 rounded-xl border border-line bg-surface px-3 text-sm font-medium text-ink shadow-sm transition hover:border-accent/40 hover:bg-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
        type="button"
      >
        <Icon className="h-4 w-4" name="plus" />
        New chat
        <span className="ml-auto rounded-md border border-line px-1.5 py-0.5 text-[10px] font-normal text-muted">
          Ctrl K
        </span>
      </button>

      <label className="relative mt-4 block">
        <Icon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" name="search" />
        <input
          aria-label="Search conversations"
          className="h-10 w-full rounded-xl border border-transparent bg-control pl-9 pr-3 text-sm text-ink outline-none transition placeholder:text-muted focus:border-accent/40 focus:bg-surface focus:ring-2 focus:ring-accent/10"
          placeholder="Search conversations"
          type="search"
        />
      </label>

      <nav aria-label="Recent conversations" className="mt-7 min-h-0 flex-1 space-y-6 overflow-y-auto">
        {conversationGroups.map((group) => (
          <section aria-label={group.label} key={group.label}>
            <h2 className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted/80">
              {group.label}
            </h2>
            <div className="space-y-1">
              {group.conversations.map((conversation) => (
                <ConversationItem
                  active={conversation.active}
                  key={conversation.title}
                  title={conversation.title}
                />
              ))}
            </div>
          </section>
        ))}
      </nav>

      <div className="mt-4 border-t border-line px-2 pt-4 text-xs text-muted">
        Your conversations will appear here
      </div>
    </aside>
  )
}

export default ConversationSidebar
