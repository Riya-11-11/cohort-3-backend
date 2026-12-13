import { useEffect, useRef, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import Icon from '../../../shared/components/Icon.jsx'
import IconButton from '../../../shared/components/IconButton.jsx'
import { sendMessage } from '../../conversations/conversationsSlice.js'

const suggestedPrompts = [
  'Help me see this idea from a new angle',
  'Explain a complex topic in simple terms',
  'Help me organize my thoughts',
]

function ChatComposer() {
  const [content, setContent] = useState('')
  const dispatch = useDispatch()
  const textareaRef = useRef(null)
  const {
    selectedConversationId,
    selectedStatus,
    isDraftConversation,
    draftConversationVersion,
    draftMessageRequest,
    messageRequests,
    messages,
  } = useSelector(
    (state) => state.conversations,
  )
  const draftVersionRef = useRef(draftConversationVersion)
  useEffect(() => {
    if (draftVersionRef.current !== draftConversationVersion) {
      setContent('')
      draftVersionRef.current = draftConversationVersion
    }
  }, [draftConversationVersion])
  const hasActiveConversation =
    isDraftConversation ||
    (Boolean(selectedConversationId) && selectedStatus === 'succeeded')
  const messageRequest = isDraftConversation
    ? draftMessageRequest
    : selectedConversationId
    ? messageRequests[selectedConversationId]
    : null
  const isSending =
    draftMessageRequest.status === 'loading' || messageRequest?.status === 'loading'
  const trimmedContent = content.trim()

  async function handleSubmit(event) {
    event.preventDefault()
    if (!hasActiveConversation || !trimmedContent || isSending) {
      return
    }

    const result = await dispatch(
      sendMessage({
        conversationId: selectedConversationId,
        draftVersion: draftConversationVersion,
        content: trimmedContent,
      }),
    )
    if (sendMessage.fulfilled.match(result) && result.payload.wasCurrentTarget) {
      setContent('')
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      event.currentTarget.form.requestSubmit()
    }
  }

  return (
    <footer className="shrink-0 bg-gradient-to-t from-marketing-bg/95 via-marketing-bg/80 to-transparent px-3 pb-3 pt-3 sm:px-6 sm:pb-5">
      <div className="mx-auto max-w-4xl">
        {hasActiveConversation && messages.length === 0 && !isSending && (
          <div className="mb-4">
            <p className="mb-2.5 px-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-marketing-muted/80">
              A few places to begin
            </p>
            <div className="grid gap-2 sm:grid-cols-3">
              {suggestedPrompts.map((prompt) => (
                <button
                  className="group flex min-h-[68px] items-start gap-3 rounded-2xl border border-marketing-line/80 bg-marketing-panel/80 px-3.5 py-3 text-left text-xs leading-5 text-marketing-muted shadow-sm transition hover:-translate-y-0.5 hover:border-electric/35 hover:bg-marketing-raised hover:text-marketing-ink hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric sm:min-h-[76px] sm:px-4"
                  key={prompt}
                  onClick={() => {
                    setContent(prompt)
                    textareaRef.current?.focus()
                  }}
                  type="button"
                >
                  <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-violet/15 bg-violet/10 text-violet transition group-hover:border-electric/25 group-hover:bg-electric/10 group-hover:text-electric">
                    <Icon className="h-3.5 w-3.5" name="sparkles" />
                  </span>
                  <span className="min-w-0 flex-1">{prompt}</span>
                </button>
              ))}
            </div>
          </div>
        )}
        <form
          aria-busy={isSending}
          className="rounded-[1.5rem] border border-marketing-line bg-marketing-panel/95 p-3 shadow-[0_16px_48px_rgb(3_8_24_/_18%)] backdrop-blur-xl transition focus-within:border-electric/50 focus-within:ring-4 focus-within:ring-electric/10 sm:rounded-[1.75rem] sm:p-4"
          onSubmit={handleSubmit}
        >
          <textarea
            aria-label="Message"
            className="block max-h-40 min-h-14 w-full resize-none break-words bg-transparent px-1.5 py-1.5 text-sm leading-6 text-marketing-ink outline-none placeholder:text-marketing-muted/80 sm:min-h-16 sm:text-[15px]"
            disabled={!hasActiveConversation || isSending}
            maxLength={10000}
            onChange={(event) => setContent(event.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={
              hasActiveConversation ? 'Ask anything...' : 'Select a conversation first'
            }
            rows={2}
            ref={textareaRef}
            value={content}
          />
          <div className="mt-2 flex items-center justify-between border-t border-marketing-line/70 pt-2.5">
            <div className="flex items-center gap-2">
              <IconButton
                className="cursor-not-allowed text-marketing-muted/50"
                disabled
                icon="paperclip"
                label="Attachments are not available yet"
              />
              <span className="hidden text-[11px] text-marketing-muted/70 sm:inline">
                Attachments unavailable
              </span>
            </div>
            <button
              aria-label={isSending ? 'Sending message' : 'Send message'}
              className="grid h-10 w-10 place-items-center rounded-[0.9rem] bg-gradient-to-br from-violet-500 to-electric text-white shadow-md shadow-electric/20 transition hover:-translate-y-0.5 hover:shadow-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:shadow-md sm:h-11 sm:w-11"
              disabled={!hasActiveConversation || !trimmedContent || isSending}
              type="submit"
            >
              <Icon className="h-4 w-4" name="arrowUp" />
            </button>
          </div>
        </form>
        {messageRequest?.status === 'failed' && (
          <p className="mt-2 text-center text-sm text-rose-300" role="alert">
            {messageRequest.error}
          </p>
        )}
        <p className="mt-2 text-center text-[10px] text-marketing-muted/80">
          Enter to send · Shift + Enter for a new line
        </p>
      </div>
    </footer>
  )
}

export default ChatComposer
