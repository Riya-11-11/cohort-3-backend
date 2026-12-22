import { configureStore } from '@reduxjs/toolkit'
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { StrictMode } from 'react'
import { Provider } from 'react-redux'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import ChatHeader from '../chat/ui/ChatHeader.jsx'
import ChatComposer from '../chat/ui/ChatComposer.jsx'
import MessageList from '../chat/ui/MessageList.jsx'
import conversationsReducer from './conversationsSlice.js'
import { getStoredConversationId, setStoredConversationId } from './conversationSelectionStorage.js'
import ConversationSidebar from './ui/ConversationSidebar.jsx'

const { mockApiClient } = vi.hoisted(() => ({
  mockApiClient: { get: vi.fn(), post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}))

vi.mock('../../shared/api/axios.js', () => ({ default: mockApiClient }))

function renderSidebar(userId = 'user-1') {
  const store = configureStore({
    reducer: {
      auth: (state = {
        sessionStatus: 'authenticated',
        user: { id: userId, name: 'Ada Lovelace' },
      }) => state,
      conversations: conversationsReducer,
    },
  })

  return {
    store,
    ...render(
      <StrictMode>
        <Provider store={store}>
          <div>
            <ConversationSidebar isOpen={false} onClose={vi.fn()} />
            <main>
              <ChatHeader
                isLoggingOut={false}
                onLogout={vi.fn()}
                onMenuClick={vi.fn()}
                onToggleTheme={vi.fn()}
                theme="light"
              />
              <MessageList />
              <ChatComposer />
            </main>
          </div>
        </Provider>
      </StrictMode>,
    ),
  }
}

function apiError(message) {
  return { response: { data: { success: false, message } } }
}

async function beginRename(user, title) {
  await user.click(await screen.findByRole('button', { name: `More actions for ${title}` }))
  await user.click(screen.getByRole('menuitem', { name: 'Rename' }))
  return screen.getByRole('textbox', { name: 'Conversation title' })
}

describe('conversation sidebar integration', () => {
  beforeEach(() => {
    mockApiClient.get.mockReset()
    mockApiClient.post.mockReset()
    mockApiClient.patch.mockReset()
    mockApiClient.delete.mockReset()
    window.localStorage.clear()
  })

  it('fetches and displays the authenticated user conversations', async () => {
    mockApiClient.get.mockResolvedValueOnce({
      data: {
        success: true,
        conversations: [
          { _id: 'conversation-1', title: 'Weekend getaway' },
          { _id: 'conversation-2', title: 'Dinner party' },
        ],
        pagination: { page: 1, limit: 20, total: 2, totalPages: 1 },
      },
    })

    renderSidebar()

    expect(await screen.findByRole('button', { name: 'Weekend getaway' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Dinner party' })).toBeVisible()
    expect(mockApiClient.get).toHaveBeenCalledTimes(1)
    expect(mockApiClient.get).toHaveBeenCalledWith('/conversations', { params: undefined })
  })

  it('searches conversations and displays backend-ranked results', async () => {
    mockApiClient.get
      .mockResolvedValueOnce({
        data: {
          success: true,
          conversations: [
            { _id: 'conversation-1', title: 'Project ideas' },
            { _id: 'conversation-2', title: 'Project review' },
          ],
          pagination: { page: 1, limit: 20, total: 2, totalPages: 1 },
        },
      })
      .mockResolvedValueOnce({
        data: {
          success: true,
          conversations: [
            { _id: 'conversation-1', title: 'Project' },
            { _id: 'conversation-2', title: 'Project ideas' },
          ],
          pagination: { page: 1, limit: 20, total: 2, totalPages: 1 },
        },
      })

    renderSidebar()
    await screen.findByRole('button', { name: 'Project ideas' })
    fireEvent.change(screen.getByRole('searchbox', { name: 'Search conversations' }), {
      target: { value: 'Project' },
    })

    expect(await screen.findByRole('button', { name: 'Project' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Project ideas' })).toBeVisible()
    expect(mockApiClient.get).toHaveBeenNthCalledWith(2, '/conversations', {
      params: { search: 'Project' },
    })
  })

  it('switches the open conversation menu and closes the previous one', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockResolvedValueOnce({
      data: {
        success: true,
        conversations: [
          { _id: 'conversation-1', title: 'Weekend getaway' },
          { _id: 'conversation-2', title: 'Dinner party' },
        ],
        pagination: { page: 1, limit: 20, total: 2, totalPages: 1 },
      },
    })

    renderSidebar()
    await user.click(await screen.findByRole('button', { name: 'More actions for Weekend getaway' }))
    expect(screen.getByRole('menu', { name: 'Actions for Weekend getaway' })).toBeVisible()

    await user.click(screen.getByRole('button', { name: 'More actions for Dinner party' }))

    expect(screen.queryByRole('menu', { name: 'Actions for Weekend getaway' })).not.toBeInTheDocument()
    expect(screen.getByRole('menu', { name: 'Actions for Dinner party' })).toBeVisible()
  })

  it('closes the conversation menu on outside click and Escape', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockResolvedValueOnce({
      data: {
        success: true,
        conversations: [{ _id: 'conversation-1', title: 'Weekend getaway' }],
        pagination: { page: 1, limit: 20, total: 1, totalPages: 1 },
      },
    })

    renderSidebar()
    const menuButton = await screen.findByRole('button', { name: 'More actions for Weekend getaway' })
    await user.click(menuButton)
    expect(screen.getByRole('menu', { name: 'Actions for Weekend getaway' })).toBeVisible()

    await user.click(screen.getByRole('heading', { name: 'Select a conversation' }))
    expect(screen.queryByRole('menu')).not.toBeInTheDocument()

    await user.click(menuButton)
    await user.keyboard('{Escape}')

    expect(screen.queryByRole('menu')).not.toBeInTheDocument()
    expect(menuButton).toHaveFocus()
  })

  it('opens a new empty chat without creating a conversation', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [], pagination: { page: 1, limit: 20 } },
    })

    const { store } = renderSidebar()
    await user.click(await screen.findByRole('button', { name: /New chat/ }))

    expect(await screen.findByRole('heading', { name: 'New chat' })).toBeVisible()
    expect(screen.getByText('Send a message to start this conversation.')).toBeVisible()
    expect(screen.getByRole('textbox', { name: 'Message' })).toBeEnabled()
    expect(screen.queryByRole('button', { name: 'More actions for New chat' })).not.toBeInTheDocument()
    expect(mockApiClient.post).not.toHaveBeenCalled()
    expect(store.getState().conversations.isDraftConversation).toBe(true)
    expect(store.getState().conversations.conversations).toEqual([])
  })

  it('loads a suggested prompt into the composer without creating a conversation', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [], pagination: { page: 1, limit: 20 } },
    })

    renderSidebar()
    await user.click(await screen.findByRole('button', { name: /New chat/ }))
    await user.click(
      screen.getByRole('button', { name: 'Help me see this idea from a new angle' }),
    )

    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveValue(
      'Help me see this idea from a new angle',
    )
    expect(screen.getByRole('button', { name: 'Attachments are not available yet' })).toBeDisabled()
    expect(mockApiClient.post).not.toHaveBeenCalled()
  })

  it('creates a conversation on the first non-empty send and persists that message once', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-new', title: 'New chat' }
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [], pagination: { page: 1, limit: 20 } },
    })
    mockApiClient.post
      .mockResolvedValueOnce({ data: { success: true, conversation } })
      .mockResolvedValueOnce({
        data: {
          success: true,
          message: {
            _id: 'message-first',
            role: 'user',
            content: 'Start this chat',
            createdAt: new Date().toISOString(),
          },
        },
      })

    const { store } = renderSidebar()
    await user.click(await screen.findByRole('button', { name: /New chat/ }))
    const composer = screen.getByRole('textbox', { name: 'Message' })
    await user.type(composer, 'Start this chat')
    await user.click(screen.getByRole('button', { name: 'Send message' }))

    expect(await screen.findByText('Start this chat')).toBeVisible()
    expect(await screen.findByRole('button', { name: 'More actions for New chat' })).toBeVisible()
    expect(mockApiClient.post).toHaveBeenNthCalledWith(1, '/conversations', {})
    expect(mockApiClient.post).toHaveBeenNthCalledWith(
      2,
      '/conversations/conversation-new/messages',
      { content: 'Start this chat' },
    )
    expect(store.getState().conversations.conversations).toHaveLength(1)
    expect(store.getState().conversations.messages).toHaveLength(1)
    expect(store.getState().conversations.selectedConversationId).toBe('conversation-new')
  })

  it('uses the newly created conversation for subsequent messages', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-new', title: 'New chat' }
    let messageId = 0
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [], pagination: { page: 1, limit: 20 } },
    })
    mockApiClient.post.mockImplementation(async (url, body) => {
      if (url === '/conversations') {
        return { data: { success: true, conversation } }
      }
      expect(url).toBe('/conversations/conversation-new/messages')
      return {
        data: {
          success: true,
          message: {
            _id: `message-${++messageId}`,
            role: 'user',
            content: body.content,
            createdAt: new Date().toISOString(),
          },
        },
      }
    })

    const { store } = renderSidebar()
    await user.click(await screen.findByRole('button', { name: /New chat/ }))
    const composer = screen.getByRole('textbox', { name: 'Message' })
    await user.type(composer, 'First message')
    await user.click(screen.getByRole('button', { name: 'Send message' }))
    await screen.findByText('First message')

    await user.type(composer, 'Second message')
    await user.click(screen.getByRole('button', { name: 'Send message' }))

    expect(await screen.findByText('Second message')).toBeVisible()
    expect(mockApiClient.post).toHaveBeenCalledTimes(3)
    expect(mockApiClient.post).toHaveBeenNthCalledWith(1, '/conversations', {})
    expect(mockApiClient.post).toHaveBeenNthCalledWith(
      2,
      '/conversations/conversation-new/messages',
      { content: 'First message' },
    )
    expect(mockApiClient.post).toHaveBeenNthCalledWith(
      3,
      '/conversations/conversation-new/messages',
      { content: 'Second message' },
    )
    expect(store.getState().conversations.messages).toHaveLength(2)
  })

  it('does not persist an empty draft', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [], pagination: { page: 1, limit: 20 } },
    })

    renderSidebar()
    await user.click(await screen.findByRole('button', { name: /New chat/ }))
    const composer = screen.getByRole('textbox', { name: 'Message' })
    await user.type(composer, '   ')

    expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled()
    expect(mockApiClient.post).not.toHaveBeenCalled()
  })

  it('keeps the first message draft when conversation creation fails', async () => {
    const user = userEvent.setup()
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [], pagination: { page: 1, limit: 20 } },
    })
    mockApiClient.post.mockRejectedValueOnce(apiError('Unable to create a conversation.'))

    const { store } = renderSidebar()
    await user.click(await screen.findByRole('button', { name: /New chat/ }))
    const composer = screen.getByRole('textbox', { name: 'Message' })
    await user.type(composer, 'Keep this draft')
    await user.click(screen.getByRole('button', { name: 'Send message' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to create a conversation.',
    )
    expect(composer).toHaveValue('')
    expect(mockApiClient.post).toHaveBeenCalledTimes(1)
    expect(store.getState().conversations.conversations).toEqual([])
  })

  it('removes a newly created conversation when saving its first message fails', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-new', title: 'New chat' }
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [], pagination: { page: 1, limit: 20 } },
    })
    mockApiClient.post
      .mockResolvedValueOnce({ data: { success: true, conversation } })
      .mockRejectedValueOnce(apiError('Message could not be saved.'))
    mockApiClient.delete.mockResolvedValueOnce({ data: { success: true } })

    const { store } = renderSidebar()
    await user.click(await screen.findByRole('button', { name: /New chat/ }))
    const composer = screen.getByRole('textbox', { name: 'Message' })
    await user.type(composer, 'Keep this draft too')
    await user.click(screen.getByRole('button', { name: 'Send message' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Message could not be saved.')
    expect(composer).toHaveValue('')
    expect(mockApiClient.delete).toHaveBeenCalledWith('/conversations/conversation-new')
    expect(store.getState().conversations.conversations).toEqual([])
  })

  it('restores a previously selected conversation only when it has messages', async () => {
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    setStoredConversationId('user-1', conversation._id)
    mockApiClient.get
      .mockResolvedValueOnce({
        data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
      })
      .mockResolvedValueOnce({ data: { success: true, conversation } })
      .mockResolvedValueOnce({
        data: {
          success: true,
          messages: [{ _id: 'message-1', role: 'user', content: 'A saved message' }],
          pagination: { page: 1, limit: 50, total: 1, totalPages: 1 },
        },
      })

    const { store } = renderSidebar()

    expect(await screen.findByText('A saved message')).toBeVisible()
    expect(store.getState().conversations.selectedConversationId).toBe(conversation._id)
    expect(getStoredConversationId('user-1')).toBe(conversation._id)
  })

  it('clears a saved selection for a conversation that has no messages', async () => {
    const conversation = { _id: 'conversation-empty', title: 'Empty conversation' }
    setStoredConversationId('user-1', conversation._id)
    mockApiClient.get
      .mockResolvedValueOnce({
        data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
      })
      .mockResolvedValueOnce({ data: { success: true, conversation } })
      .mockResolvedValueOnce({
        data: {
          success: true,
          messages: [],
          pagination: { page: 1, limit: 50, total: 0, totalPages: 0 },
        },
      })

    const { store } = renderSidebar()

    await waitFor(() => expect(getStoredConversationId('user-1')).toBeNull())
    expect(store.getState().conversations.selectedConversationId).toBeNull()
    expect(screen.getByText('Select a conversation to view its messages.')).toBeVisible()
    expect(getStoredConversationId('user-1')).toBeNull()
  })

  it('clears a saved selection when its conversation is absent from the user list', async () => {
    setStoredConversationId('user-1', 'deleted-conversation')
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [], pagination: { page: 1, limit: 20 } },
    })

    const { store } = renderSidebar()

    expect(await screen.findByText('No conversations yet.')).toBeVisible()
    expect(store.getState().conversations.selectedConversationId).toBeNull()
    expect(getStoredConversationId('user-1')).toBeNull()
    expect(mockApiClient.get).toHaveBeenCalledTimes(1)
  })

  it("does not restore another user's saved conversation selection", async () => {
    const conversation = { _id: 'conversation-2', title: 'Another user chat' }
    setStoredConversationId('user-1', 'conversation-1')
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
    })

    const { store } = renderSidebar('user-2')

    expect(await screen.findByRole('button', { name: 'Another user chat' })).toBeVisible()
    expect(store.getState().conversations.selectedConversationId).toBeNull()
    expect(getStoredConversationId('user-1')).toBe('conversation-1')
    expect(getStoredConversationId('user-2')).toBeNull()
    expect(mockApiClient.get).toHaveBeenCalledTimes(1)
  })

  it('prevents duplicate first-message creation during rapid submissions', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-new', title: 'New chat' }
    let resolveCreate
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [], pagination: { page: 1, limit: 20 } },
    })
    mockApiClient.post
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveCreate = resolve
        }),
      )
      .mockResolvedValueOnce({
        data: {
          success: true,
          message: {
            _id: 'message-first',
            role: 'user',
            content: 'Only once',
            createdAt: new Date().toISOString(),
          },
        },
      })

    renderSidebar()
    await user.click(await screen.findByRole('button', { name: /New chat/ }))
    await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Only once')
    const sendButton = screen.getByRole('button', { name: 'Send message' })
    await user.click(sendButton)
    fireEvent.submit(sendButton.closest('form'))

    expect(mockApiClient.post).toHaveBeenCalledTimes(1)
    await act(async () => {
      resolveCreate({ data: { success: true, conversation } })
    })
    expect(await screen.findByText('Only once')).toBeVisible()
    expect(mockApiClient.post).toHaveBeenCalledTimes(2)
    expect(mockApiClient.post).toHaveBeenCalledWith(
      '/conversations/conversation-new/messages',
      { content: 'Only once' },
    )
  })

  it('loads and displays the selected conversation and its messages', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    mockApiClient.get
      .mockResolvedValueOnce({
        data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
      })
      .mockResolvedValueOnce({ data: { success: true, conversation } })
      .mockResolvedValueOnce({
        data: {
          success: true,
          messages: [
            { _id: 'message-1', role: 'user', content: 'Find a quiet cabin.' },
          ],
          pagination: { page: 1, limit: 50, total: 2, totalPages: 2 },
        },
      })
      .mockResolvedValueOnce({
        data: {
          success: true,
          messages: [
            { _id: 'message-2', role: 'assistant', content: 'Consider a cabin near a trail.' },
          ],
          pagination: { page: 2, limit: 50, total: 2, totalPages: 2 },
        },
      })

    const { store } = renderSidebar()
    await user.click(await screen.findByRole('button', { name: 'Weekend getaway' }))

    expect(await screen.findByText('Find a quiet cabin.')).toBeVisible()
    expect(screen.getByText('Consider a cabin near a trail.')).toBeVisible()
    expect(screen.getByRole('heading', { name: 'Weekend getaway' })).toBeVisible()
    expect(mockApiClient.get).toHaveBeenNthCalledWith(2, '/conversations/conversation-1')
    expect(mockApiClient.get).toHaveBeenNthCalledWith(
      3,
      '/conversations/conversation-1/messages',
      { params: { page: 1, limit: 50 } },
    )
    expect(mockApiClient.get).toHaveBeenNthCalledWith(
      4,
      '/conversations/conversation-1/messages',
      { params: { page: 2, limit: 50 } },
    )
    expect(store.getState().conversations.selectedConversationId).toBe('conversation-1')
  })

  it('sends a trimmed message, persists it in state, and reloads it after switching back', async () => {
    const user = userEvent.setup()
    const firstConversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    const secondConversation = { _id: 'conversation-2', title: 'Dinner party' }
    let firstConversationMessages = []
    let nextMessageId = 0

    mockApiClient.get.mockImplementation(async (url) => {
      if (url === '/conversations') {
        return {
          data: {
            success: true,
            conversations: [firstConversation, secondConversation],
            pagination: { page: 1, limit: 20, total: 2, totalPages: 1 },
          },
        }
      }
      if (url === '/conversations/conversation-1') {
        return { data: { success: true, conversation: firstConversation } }
      }
      if (url === '/conversations/conversation-2') {
        return { data: { success: true, conversation: secondConversation } }
      }
      if (url === '/conversations/conversation-1/messages') {
        return {
          data: {
            success: true,
            messages: firstConversationMessages,
            pagination: {
              page: 1,
              limit: 50,
              total: firstConversationMessages.length,
              totalPages: firstConversationMessages.length === 0 ? 0 : 1,
            },
          },
        }
      }
      if (url === '/conversations/conversation-2/messages') {
        return {
          data: {
            success: true,
            messages: [],
            pagination: { page: 1, limit: 50, total: 0, totalPages: 0 },
          },
        }
      }
      throw new Error(`Unexpected GET ${url}`)
    })
    mockApiClient.post.mockImplementation(async (url, body) => {
      expect(url).toBe('/conversations/conversation-1/messages')
      const message = {
        _id: `message-${++nextMessageId}`,
        conversation: 'conversation-1',
        role: 'user',
        content: body.content,
        createdAt: new Date().toISOString(),
      }
      firstConversationMessages = [...firstConversationMessages, message]
      return { data: { success: true, message } }
    })

    const { store } = renderSidebar()
    await user.click(await screen.findByRole('button', { name: 'Weekend getaway' }))
    const composer = screen.getByRole('textbox', { name: 'Message' })
    await user.type(composer, '  Find a quiet cabin.  ')
    await user.click(screen.getByRole('button', { name: 'Send message' }))

    expect(await screen.findByText('Find a quiet cabin.')).toBeVisible()
    expect(mockApiClient.post).toHaveBeenCalledWith(
      '/conversations/conversation-1/messages',
      { content: 'Find a quiet cabin.' },
    )
    expect(composer).toHaveValue('')
    expect(store.getState().conversations.messages).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Dinner party' }))
    expect(await screen.findByText('No messages in this conversation yet.')).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Weekend getaway' }))

    expect(await screen.findByText('Find a quiet cabin.')).toBeVisible()
    expect(store.getState().conversations.messages).toHaveLength(1)
  })

  it('does not send an empty message and displays send errors', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    mockApiClient.get
      .mockResolvedValueOnce({
        data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
      })
      .mockResolvedValueOnce({ data: { success: true, conversation } })
      .mockResolvedValueOnce({
        data: {
          success: true,
          messages: [],
          pagination: { page: 1, limit: 50, total: 0, totalPages: 0 },
        },
      })
    mockApiClient.post.mockRejectedValueOnce(apiError('Message could not be saved.'))

    renderSidebar()
    await user.click(await screen.findByRole('button', { name: 'Weekend getaway' }))
    const composer = screen.getByRole('textbox', { name: 'Message' })
    await user.type(composer, '   ')
    expect(screen.getByRole('button', { name: 'Send message' })).toBeDisabled()
    expect(mockApiClient.post).not.toHaveBeenCalled()

    await user.clear(composer)
    await user.type(composer, 'Retry this message')
    await user.click(screen.getByRole('button', { name: 'Send message' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Message could not be saved.')
    expect(composer).toHaveValue('')
    expect(screen.queryByText('Thinking...')).not.toBeInTheDocument()
  })

  it('shows a sending state until the backend confirms persistence', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    mockApiClient.get
      .mockResolvedValueOnce({
        data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
      })
      .mockResolvedValueOnce({ data: { success: true, conversation } })
      .mockResolvedValueOnce({
        data: {
          success: true,
          messages: [],
          pagination: { page: 1, limit: 50, total: 0, totalPages: 0 },
        },
      })

    let resolveSend
    mockApiClient.post.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveSend = resolve
      }),
    )

    renderSidebar()
    await user.click(await screen.findByRole('button', { name: 'Weekend getaway' }))
    await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Save this message')
    await user.click(screen.getByRole('button', { name: 'Send message' }))

    expect(screen.getByRole('button', { name: 'Sending message' })).toBeDisabled()
    expect(screen.getByRole('textbox', { name: 'Message' })).toHaveValue('')
    expect(screen.getByText('Save this message')).toBeVisible()
    expect(screen.getByRole('status')).toHaveTextContent('Thinking...')
    fireEvent.submit(screen.getByRole('textbox', { name: 'Message' }).closest('form'))
    expect(mockApiClient.post).toHaveBeenCalledTimes(1)

    await act(async () => {
      resolveSend({
        data: {
          success: true,
          message: {
            _id: 'message-1',
            role: 'user',
            content: 'Save this message',
            createdAt: new Date().toISOString(),
          },
          assistantMessage: {
            _id: 'assistant-message-1',
            role: 'assistant',
            content: 'Your message was saved.',
            createdAt: new Date().toISOString(),
          },
        },
      })
    })

    expect(await screen.findByText('Your message was saved.')).toBeVisible()
    expect(screen.queryByText('Thinking...')).not.toBeInTheDocument()
  })

  it('shows an error when loading the selected conversation fails', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    mockApiClient.get
      .mockResolvedValueOnce({
        data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
      })
      .mockRejectedValueOnce(apiError('Conversation not found.'))
      .mockResolvedValueOnce({
        data: {
          success: true,
          messages: [],
          pagination: { page: 1, limit: 50, total: 0, totalPages: 0 },
        },
      })

    renderSidebar()
    await user.click(await screen.findByRole('button', { name: 'Weekend getaway' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Conversation not found.')
  })

  it('deletes a selected conversation and clears its selection and messages', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    mockApiClient.get
      .mockResolvedValueOnce({
        data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
      })
      .mockResolvedValueOnce({ data: { success: true, conversation } })
      .mockResolvedValueOnce({
        data: {
          success: true,
          messages: [],
          pagination: { page: 1, limit: 50, total: 0, totalPages: 0 },
        },
      })
    mockApiClient.delete.mockResolvedValueOnce({ data: { success: true } })

    const { store } = renderSidebar()
    await user.click(await screen.findByRole('button', { name: 'Weekend getaway' }))
    await user.click(await screen.findByRole('button', { name: 'More actions for Weekend getaway' }))
    await user.click(screen.getByRole('menuitem', { name: 'Delete' }))

    expect(await screen.findByText('No conversations yet.')).toBeVisible()
    expect(screen.getByText('Select a conversation to view its messages.')).toBeVisible()
    expect(mockApiClient.delete).toHaveBeenCalledWith('/conversations/conversation-1')
    expect(store.getState().conversations.selectedConversationId).toBeNull()
    expect(store.getState().conversations.messages).toEqual([])
  })

  it('renames a conversation through the existing PATCH API', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    const renamedConversation = { ...conversation, title: 'Cabin weekend' }
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
    })
    mockApiClient.patch.mockResolvedValueOnce({
      data: { success: true, conversation: renamedConversation },
    })

    const { store } = renderSidebar()
    const titleInput = await beginRename(user, 'Weekend getaway')
    expect(titleInput).toHaveValue('Weekend getaway')
    await user.clear(titleInput)
    await user.type(titleInput, '  Cabin weekend  ')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(
      await screen.findByRole('button', { name: 'More actions for Cabin weekend' }),
    ).toBeVisible()
    expect(mockApiClient.patch).toHaveBeenCalledWith('/conversations/conversation-1', {
      title: 'Cabin weekend',
    })
    expect(store.getState().conversations.conversations[0].title).toBe('Cabin weekend')
  })

  it('updates the active conversation title after a successful rename', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    const renamedConversation = { ...conversation, title: 'Cabin weekend' }
    mockApiClient.get
      .mockResolvedValueOnce({
        data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
      })
      .mockResolvedValueOnce({ data: { success: true, conversation } })
      .mockResolvedValueOnce({
        data: {
          success: true,
          messages: [],
          pagination: { page: 1, limit: 50, total: 0, totalPages: 0 },
        },
      })
    mockApiClient.patch.mockResolvedValueOnce({
      data: { success: true, conversation: renamedConversation },
    })

    const { store } = renderSidebar()
    await user.click(await screen.findByRole('button', { name: 'Weekend getaway' }))
    const titleInput = await beginRename(user, 'Weekend getaway')
    await user.clear(titleInput)
    await user.type(titleInput, 'Cabin weekend')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('heading', { name: 'Cabin weekend' })).toBeVisible()
    expect(store.getState().conversations.selectedConversation.title).toBe('Cabin weekend')
  })

  it('closes the rename interface without calling the API when cancelled', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
    })

    renderSidebar()
    const titleInput = await beginRename(user, 'Weekend getaway')
    await user.clear(titleInput)
    await user.type(titleInput, 'Unsaved title')
    await user.click(screen.getByRole('button', { name: 'Cancel' }))

    expect(screen.queryByRole('textbox', { name: 'Conversation title' })).not.toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Weekend getaway' })).toBeVisible()
    expect(mockApiClient.patch).not.toHaveBeenCalled()
  })

  it('rejects empty or whitespace-only titles without calling the API', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
    })

    renderSidebar()
    const titleInput = await beginRename(user, 'Weekend getaway')
    await user.clear(titleInput)
    await user.type(titleInput, '   ')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Conversation title cannot be empty.',
    )
    expect(titleInput).toHaveAttribute('aria-invalid', 'true')
    expect(mockApiClient.patch).not.toHaveBeenCalled()
  })

  it('keeps the rename interface open and shows the API error when saving fails', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
    })
    mockApiClient.patch.mockRejectedValueOnce(apiError('Conversation title could not be updated.'))

    const { store } = renderSidebar()
    const titleInput = await beginRename(user, 'Weekend getaway')
    await user.clear(titleInput)
    await user.type(titleInput, 'Cabin weekend')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Conversation title could not be updated.',
    )
    expect(titleInput).toHaveValue('Cabin weekend')
    expect(store.getState().conversations.conversations[0].title).toBe('Weekend getaway')
  })

  it('prevents duplicate rename submissions while the request is pending', async () => {
    const user = userEvent.setup()
    const conversation = { _id: 'conversation-1', title: 'Weekend getaway' }
    mockApiClient.get.mockResolvedValueOnce({
      data: { success: true, conversations: [conversation], pagination: { page: 1, limit: 20 } },
    })
    let resolveRename
    mockApiClient.patch.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveRename = resolve
      }),
    )

    renderSidebar()
    const titleInput = await beginRename(user, 'Weekend getaway')
    await user.clear(titleInput)
    await user.type(titleInput, 'Cabin weekend')
    await user.click(screen.getByRole('button', { name: 'Save' }))

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled()
    expect(mockApiClient.patch).toHaveBeenCalledTimes(1)
    await act(async () => {
      resolveRename({
        data: {
          success: true,
          conversation: { ...conversation, title: 'Cabin weekend' },
        },
      })
    })
    expect(await screen.findByRole('button', { name: 'More actions for Cabin weekend' })).toBeVisible()
  })

  it('shows a loading state while conversations are being fetched', async () => {
    let resolveRequest
    mockApiClient.get.mockReturnValueOnce(
      new Promise((resolve) => {
        resolveRequest = resolve
      }),
    )

    renderSidebar()

    expect(screen.getByRole('status')).toHaveTextContent('Loading conversations')
    await act(async () => {
      resolveRequest({
        data: { success: true, conversations: [], pagination: { page: 1, limit: 20 } },
      })
    })
  })

  it('shows the backend error when fetching conversations fails', async () => {
    mockApiClient.get.mockRejectedValueOnce(apiError('Please sign in again.'))

    renderSidebar()

    expect(await screen.findByRole('alert')).toHaveTextContent('Please sign in again.')
  })

  it('shows an empty state when the user has no conversations', async () => {
    mockApiClient.get.mockResolvedValueOnce({
      data: {
        success: true,
        conversations: [],
        pagination: { page: 1, limit: 20, total: 0, totalPages: 0 },
      },
    })

    renderSidebar()

    expect(await screen.findByText('No conversations yet.')).toBeVisible()
  })
})
