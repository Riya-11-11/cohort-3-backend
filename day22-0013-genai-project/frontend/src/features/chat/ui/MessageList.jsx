import { useSelector } from 'react-redux'
import ChatMessage from './ChatMessage.jsx'
import WelcomeState from './WelcomeState.jsx'

function MessageList() {
  const {
    selectedConversationId,
    selectedStatus,
    selectedError,
    isDraftConversation,
    draftMessageRequest,
    messageRequests,
    messages,
  } = useSelector((state) => state.conversations)
  const messageRequest = isDraftConversation
    ? draftMessageRequest
    : selectedConversationId
      ? messageRequests[selectedConversationId]
      : null

  return (
    <section
      aria-label="Conversation messages"
      className="chat-thread min-h-0 flex-1 overflow-y-auto overscroll-contain"
    >
      <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col justify-end gap-7 px-4 py-7 sm:gap-8 sm:px-7 sm:py-10 lg:px-10">
        {!selectedConversationId && !isDraftConversation && (
          <WelcomeState hint="Select a conversation to view its messages." />
        )}
        {isDraftConversation &&
          draftMessageRequest.status !== 'loading' &&
          messages.length === 0 && (
            <WelcomeState hint="Send a message to start this conversation." />
          )}
        {selectedStatus === 'loading' && (
          <p className="self-center rounded-full border border-marketing-line/80 bg-marketing-panel/90 px-4 py-2 text-xs font-medium text-marketing-muted shadow-sm sm:text-sm" role="status">
            Loading conversation…
          </p>
        )}
        {selectedStatus === 'failed' && (
          <p className="self-center max-w-lg rounded-2xl border border-rose-500/25 bg-rose-500/10 px-4 py-3 text-sm leading-6 text-rose-300 shadow-sm" role="alert">
            {selectedError}
          </p>
        )}
        {selectedStatus === 'succeeded' &&
          !isDraftConversation &&
          messages.length === 0 && (
            <WelcomeState hint="No messages in this conversation yet." />
          )}
        {selectedStatus === 'succeeded' &&
          messages.map((message) => (
            <ChatMessage
              content={message.content}
              key={message._id}
              role={message.role}
            />
          ))}
        {messageRequest?.status === 'loading' && (
          <p
            aria-live="polite"
            className="self-center rounded-full border border-marketing-line/80 bg-marketing-panel/90 px-4 py-2 text-xs font-medium text-marketing-muted shadow-sm sm:text-sm"
            role="status"
          >
            Thinking...
          </p>
        )}
      </div>
    </section>
  )
}

export default MessageList
