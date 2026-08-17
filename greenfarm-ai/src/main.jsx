import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from "react-router-dom"
import { MotionConfig } from "framer-motion"
import 'leaflet/dist/leaflet.css'
import './index.css'
import App from './App.jsx'
import { LanguageProvider } from './context/LanguageContext.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import { ThemeProvider } from './context/ThemeContext.jsx'
import { RoleProvider } from './context/RoleContext.jsx'
import { FieldProvider } from './context/FieldContext.jsx'
import { FarmersProvider } from './context/FarmersContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <LanguageProvider>
          <RoleProvider>
            <AuthProvider>
              <FieldProvider>
                <FarmersProvider>
                  <BrowserRouter>
                    <App />
                  </BrowserRouter>
                </FarmersProvider>
              </FieldProvider>
            </AuthProvider>
          </RoleProvider>
        </LanguageProvider>
      </ThemeProvider>
    </MotionConfig>
  </StrictMode>,
)
