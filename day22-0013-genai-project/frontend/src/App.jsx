import { useState } from 'react'
import ChatComposer from './features/chat/ui/ChatComposer.jsx'
import ChatHeader from './features/chat/ui/ChatHeader.jsx'
import MessageList from './features/chat/ui/MessageList.jsx'
import ConversationSidebar from './features/conversations/ui/ConversationSidebar.jsx'
import useTheme from './shared/hooks/useTheme.js'

function App() {
  const [isSidebarOpen, setSidebarOpen] = useState(false)
  const { theme, toggleTheme } = useTheme()

  function closeSidebar() {
    setSidebarOpen(false)
  }

  return (
    <div className="flex h-dvh overflow-hidden bg-canvas text-ink">
      {isSidebarOpen && (
        <button
          aria-label="Close conversations menu"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={closeSidebar}
          type="button"
        />
      )}
      <ConversationSidebar isOpen={isSidebarOpen} onClose={closeSidebar} />
      <main className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          onMenuClick={() => setSidebarOpen(true)}
          onToggleTheme={toggleTheme}
          theme={theme}
        />
        <MessageList />
        <ChatComposer />
      </main>
    </div>
  )
}

export default App
