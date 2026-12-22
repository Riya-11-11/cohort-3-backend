import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { logout } from './features/auth/authSlice.js'
import ChatComposer from './features/chat/ui/ChatComposer.jsx'
import ChatHeader from './features/chat/ui/ChatHeader.jsx'
import MessageList from './features/chat/ui/MessageList.jsx'
import ConversationSidebar from './features/conversations/ui/ConversationSidebar.jsx'
import LogoutDialog from './features/auth/ui/LogoutDialog.jsx'
import useTheme from './shared/hooks/useTheme.js'

function App() {
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const [isLogoutDialogOpen, setLogoutDialogOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const isLoggingOut = useSelector((state) => state.auth.requestStatus === 'pending')

  function closeSidebar() {
    setSidebarOpen(false)
  }

  async function handleLogout() {
    await dispatch(logout())
    navigate('/', { replace: true })
  }

  return (
    <div className="chat-app flex h-dvh overflow-hidden bg-marketing-bg text-marketing-ink">
      {isSidebarOpen && (
        <button
          aria-label="Close conversations menu"
          className="fixed inset-0 z-30 bg-slate-950/55 backdrop-blur-sm lg:hidden"
          onClick={closeSidebar}
          type="button"
        />
      )}
      <ConversationSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      <main className="chat-workspace flex min-w-0 flex-1 flex-col">
        <ChatHeader
          onMenuClick={() => setSidebarOpen(true)}
          onLogout={() => setLogoutDialogOpen(true)}
          onToggleTheme={toggleTheme}
          isLoggingOut={isLoggingOut}
          theme={theme}
        />
        <MessageList />
        <ChatComposer />
      </main>
      {isLogoutDialogOpen && (
        <LogoutDialog
          isLoggingOut={isLoggingOut}
          onCancel={() => setLogoutDialogOpen(false)}
          onConfirm={handleLogout}
        />
      )}
    </div>
  )
}

export default App
