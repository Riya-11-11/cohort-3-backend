import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import BrandMark from '../../../shared/components/BrandMark.jsx'
import Icon from '../../../shared/components/Icon.jsx'
import IconButton from '../../../shared/components/IconButton.jsx'
import {
  deleteConversation,
  fetchConversations,
  renameConversation,
  restoreSelectedConversation,
  selectConversation,
  startNewConversation,
} from '../conversationsSlice.js'
import { clearStoredConversationId } from '../conversationSelectionStorage.js'
import ConversationItem from './ConversationItem.jsx'

function ConversationSidebar({ isOpen, onClose }) {
  const dispatch = useDispatch()
  const [openMenuConversationId, setOpenMenuConversationId] = useState(null)
  const [searchQuery, setSearchQuery] = useState('')
  const sessionStatus = useSelector((state) => state.auth.sessionStatus)
  const authRequestStatus = useSelector((state) => state.auth.requestStatus)
  const userId = useSelector((state) => state.auth.user?.id)
  const {
    conversations,
    status,
    error,
    selectedConversationId,
    deletingConversationId,
    deleteError,
    messageRequests,
    renamingConversationId,
    renameErrors,
    draftMessageRequest,
  } = useSelector((state) => state.conversations)
  const visibilityClass = isOpen
    ? 'fixed inset-y-0 left-0 z-40 flex w-80 max-w-[88vw] shadow-2xl'
    : 'hidden'

  useEffect(() => {
    if (sessionStatus === 'authenticated') {
      dispatch(fetchConversations({ search: searchQuery }))
    }
  }, [dispatch, sessionStatus, searchQuery])

  useEffect(() => {
    if (sessionStatus === 'authenticated' && status === 'succeeded' && userId) {
      dispatch(restoreSelectedConversation(userId))
    }
  }, [dispatch, sessionStatus, status, userId])

  function handleCreateConversation() {
    clearStoredConversationId(userId)
    dispatch(startNewConversation())
    onClose?.()
  }

  function handleSelectConversation(conversationId) {
    dispatch(selectConversation(conversationId))
    onClose?.()
  }

  function handleDeleteConversation(conversationId) {
    dispatch(deleteConversation(conversationId))
  }

  async function handleRenameConversation(conversationId, title) {
    const result = await dispatch(renameConversation({ conversationId, title }))
    return renameConversation.fulfilled.match(result)
  }

  return (
    <aside
      aria-label="Conversation navigation"
      className={`${visibilityClass} h-dvh shrink-0 flex-col border-r border-marketing-line/80 bg-marketing-panel/95 px-3.5 py-5 shadow-[8px_0_32px_rgb(3_8_24_/_12%)] backdrop-blur-xl sm:px-4 sm:py-6 lg:static lg:z-auto lg:flex lg:w-[300px] lg:max-w-none lg:shadow-none`}
    >
      <div className="flex items-center justify-between px-1.5">
        <div>
          <div className="flex items-center gap-2">
            <BrandMark />
            <span className="rounded-md border border-marketing-line/80 bg-marketing-bg/70 px-1.5 py-0.5 text-[10px] font-semibold tracking-wide text-marketing-muted">
              AI
            </span>
          </div>
          <p className="mt-2 pl-0.5 text-[11px] tracking-wide text-marketing-muted/80">
            Your ideas, in focus
          </p>
        </div>
        <IconButton
          className="text-marketing-muted hover:bg-marketing-raised hover:text-marketing-ink lg:hidden"
          icon="close"
          label="Close conversations"
          onClick={onClose}
        />
      </div>

      <button
        className="mt-7 flex h-12 items-center gap-3 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-electric px-3.5 text-sm font-semibold text-white shadow-lg shadow-indigo-950/25 transition hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-electric disabled:cursor-not-allowed disabled:opacity-50"
        disabled={
          draftMessageRequest.status === 'loading' || authRequestStatus === 'pending'
        }
        onClick={handleCreateConversation}
        type="button"
      >
        <span className="grid h-7 w-7 place-items-center rounded-xl border border-white/10 bg-white/15">
          <Icon className="h-4 w-4" name="plus" />
        </span>
        New chat
        <span className="ml-auto rounded-md border border-white/25 bg-black/10 px-1.5 py-0.5 text-[10px] font-normal text-white/75">
          Ctrl K
        </span>
      </button>
      {deleteError && (
        <p className="mt-2 px-3 text-sm text-marketing-muted" role="alert">
          {deleteError}
        </p>
      )}
      {deletingConversationId && (
        <p className="mt-2 px-3 text-sm text-marketing-muted" role="status">
          Deleting conversation…
        </p>
      )}

      <label className="relative mt-6 block">
        <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-marketing-muted/80" name="search" />
        <input
          aria-label="Search conversations"
          className="h-11 w-full rounded-2xl border border-marketing-line/75 bg-marketing-bg/70 pl-10 pr-3 text-sm text-marketing-ink shadow-inner shadow-black/[0.03] outline-none transition placeholder:text-marketing-muted/70 focus:border-electric/50 focus:bg-marketing-bg focus:ring-4 focus:ring-electric/10"
          placeholder="Search conversations"
          value={searchQuery}
          onChange={(event) => setSearchQuery(event.target.value)}
          type="search"
        />
      </label>

      <nav aria-label="Recent conversations" className="mt-7 min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain">
        <p className="px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.17em] text-marketing-muted/70">
          Your conversations
        </p>
        {status === 'loading' && (
          <p className="px-3 text-sm text-marketing-muted" role="status">
            Loading conversations…
          </p>
        )}
        {status === 'failed' && (
          <p className="px-3 text-sm text-marketing-muted" role="alert">
            {error}
          </p>
        )}
        {status === 'succeeded' && conversations.length === 0 && (
          <p className="px-3 text-sm leading-6 text-marketing-muted">No conversations yet.</p>
        )}
        {status === 'succeeded' && conversations.length > 0 && (
          <div className="space-y-1.5">
            {conversations.map((conversation) => (
              <ConversationItem
                active={selectedConversationId === conversation._id}
                disabled={
                  authRequestStatus === 'pending' ||
                  draftMessageRequest.status === 'loading'
                }
                deleteDisabled={
                  Boolean(deletingConversationId) ||
                  Boolean(renamingConversationId) ||
                  messageRequests[conversation._id]?.status === 'loading'
                }
                isMenuOpen={openMenuConversationId === conversation._id}
                isDeleting={deletingConversationId === conversation._id}
                isSavingRename={renamingConversationId === conversation._id}
                key={conversation._id}
                conversationId={conversation._id}
                onDelete={() => handleDeleteConversation(conversation._id)}
                onMenuOpenChange={(isMenuOpen) => {
                  setOpenMenuConversationId(
                    isMenuOpen ? conversation._id : null,
                  )
                }}
                onRename={(title) => handleRenameConversation(conversation._id, title)}
                onSelect={() => handleSelectConversation(conversation._id)}
                renameError={renameErrors[conversation._id]}
                title={conversation.title}
              />
            ))}
          </div>
        )}
      </nav>
    </aside>
  )
}

export default ConversationSidebar
