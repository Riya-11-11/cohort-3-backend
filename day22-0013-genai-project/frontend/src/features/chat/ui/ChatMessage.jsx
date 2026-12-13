import Icon from '../../../shared/components/Icon.jsx'

function ChatMessage({ role, content }) {
  const isUser = role === 'user'

  return (
    <article
      className={`flex min-w-0 items-start gap-3 ${
        isUser ? 'justify-end' : 'justify-start'
      } sm:gap-4`}
    >
      {!isUser && (
        <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-2xl border border-violet/20 bg-gradient-to-br from-violet/15 to-electric/10 text-violet shadow-sm ring-1 ring-white/5">
          <Icon className="h-[18px] w-[18px]" name="sparkles" />
        </span>
      )}
      <div
        className={`min-w-0 break-words ${
          isUser
            ? 'max-w-[88%] rounded-[1.5rem] rounded-br-lg border border-electric/25 bg-gradient-to-br from-electric/15 via-violet/10 to-cyan/5 px-4 py-3.5 text-marketing-ink shadow-[0_8px_24px_rgb(3_8_24_/_10%)] sm:max-w-[78%] sm:px-5 sm:py-4'
            : 'max-w-3xl flex-1 rounded-2xl border border-marketing-line/70 bg-marketing-panel/55 px-4 py-4 shadow-[0_8px_24px_rgb(3_8_24_/_6%)] sm:px-5 sm:py-5'
        }`}
      >
        {!isUser && (
          <p className="mb-3 flex items-center gap-2 text-xs font-semibold tracking-wide text-marketing-muted">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-violet" />
            Downboot AI
          </p>
        )}
        <p
          className={`whitespace-pre-line break-words [overflow-wrap:anywhere] text-sm leading-7 sm:text-[15px] ${
            isUser ? '' : 'text-marketing-ink/90'
          }`}
        >
          {content}
        </p>
      </div>
    </article>
  )
}

export default ChatMessage
