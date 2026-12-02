import BrandMark from '../../../shared/components/BrandMark.jsx'

function ChatMessage({ role, content }) {
  const isUser = role === 'user'

  return (
    <article className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}>
      {!isUser && <BrandMark compact />}
      <div
        className={`min-w-0 ${
          isUser
            ? 'max-w-[85%] rounded-3xl bg-accent px-4 py-3 text-white sm:max-w-[75%]'
            : 'max-w-3xl flex-1 pt-1'
        }`}
      >
        {!isUser && <p className="mb-1.5 text-sm font-semibold text-ink">Downboot</p>}
        <p className={`whitespace-pre-line text-sm leading-7 ${isUser ? '' : 'text-ink/85'}`}>
          {content}
        </p>
      </div>
    </article>
  )
}

export default ChatMessage
