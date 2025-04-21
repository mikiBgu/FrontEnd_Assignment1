//import './style.css'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'

// Create root and render
const root = document.getElementById('app') || document.getElementById('root')
if (root) {
  ReactDOM.createRoot(root).render(
    <React.StrictMode>
      <App />
    </React.StrictMode>
  )
}