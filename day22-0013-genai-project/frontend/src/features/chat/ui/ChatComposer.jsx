import Icon from '../../../shared/components/Icon.jsx'
import IconButton from '../../../shared/components/IconButton.jsx'

function ChatComposer() {
  return (
    <footer className="shrink-0 bg-canvas px-4 pb-4 pt-3 sm:px-6 sm:pb-5">
      <div className="mx-auto max-w-3xl">
        <div className="rounded-2xl border border-line bg-surface p-3 shadow-[var(--shadow-composer)] transition focus-within:border-accent/40 focus-within:ring-4 focus-within:ring-accent/5 sm:rounded-3xl sm:p-4">
          <textarea
            aria-label="Message"
            className="block max-h-36 min-h-12 w-full resize-none bg-transparent px-1 py-1 text-sm leading-6 text-ink outline-none placeholder:text-muted"
            placeholder="Ask anything..."
            rows={2}
          />
          <div className="mt-2 flex items-center justify-between">
            <IconButton icon="paperclip" label="Attach a file" />
            <button
              aria-label="Send message"
              className="grid h-9 w-9 place-items-center rounded-xl bg-accent text-white shadow-sm transition hover:bg-accent/90 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              type="button"
            >
              <Icon className="h-4 w-4" name="arrowUp" />
            </button>
          </div>
        </div>
        <p className="mt-2 text-center text-[11px] text-muted">
          Downboot can make mistakes. Check important information.
        </p>
      </div>
    </footer>
  )
}

export default ChatComposer
