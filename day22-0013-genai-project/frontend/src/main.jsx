import { StrictMode } from 'react'
//Identify development-related problems
import { createRoot } from 'react-dom/client'
//establishes the connection between React and the HTML element
import './index.css'
import { Provider } from 'react-redux'
//Makes Redux state accessible throughout the application
import { RouterProvider } from 'react-router-dom' 
import { router } from './app/router.jsx'
import { store } from './app/store.js'
import AuthInitializer from './features/auth/ui/AuthInitializer.jsx'
// checks whether an existing authenticated session is available

createRoot(document.getElementById('root')).render(
  <StrictMode> 
    <Provider store={store}> 
      <AuthInitializer>
        <RouterProvider router={router} /> 
      </AuthInitializer>
    </Provider>
  </StrictMode>,
)
