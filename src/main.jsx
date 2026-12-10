import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import App from './App.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
      <Toaster
        position="top-center"
        toastOptions={{
          duration: 3000,
          style: {
            background: '#1c1c1c',
            color: '#fff',
            border: '1px solid #262626',
            borderRadius: 4,
            fontSize: '14px'
          },
          success: { iconTheme: { primary: '#d4ff3f', secondary: '#0a0a0a' } }
        }}
      />
    </BrowserRouter>
  </React.StrictMode>
)
