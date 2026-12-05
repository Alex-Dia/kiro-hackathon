import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'

<<<<<<< HEAD
// Apply global styles via CSS-in-JS approach; styles are in index.css loaded by vite
import './index.css'

=======
>>>>>>> xuanan
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
