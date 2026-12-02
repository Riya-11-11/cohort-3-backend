import ChatMessage from './ChatMessage.jsx'

const messages = [
  {
    id: 'user-1',
    role: 'user',
    content: 'Help me plan a relaxed weekend getaway with a mix of nature and good food.',
  },
  {
    id: 'assistant-1',
    role: 'assistant',
    content:
      'Here’s a low-stress way to shape it: choose one scenic outing each day, leave the rest of the schedule open, and pick a nearby place you’re excited to eat at. That gives the trip a little structure without packing every hour.',
  },
]

function MessageList() {
  return (
    <section aria-label="Conversation messages" className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex min-h-full w-full max-w-3xl flex-col justify-end gap-8 px-4 py-8 sm:px-6">
        <p className="self-center rounded-full bg-control px-3 py-1 text-[11px] text-muted">
          Today
        </p>
        {messages.map((message) => (
          <ChatMessage content={message.content} key={message.id} role={message.role} />
        ))}
      </div>
    </section>
  )
}

export default MessageList
