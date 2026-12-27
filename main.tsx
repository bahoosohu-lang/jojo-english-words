import React from 'react'
import {createRoot} from 'react-dom/client'
import App from './App'
import './index.css'
import Gate from './gate'
createRoot(document.getElementById('root')!).render(<React.StrictMode><Gate><App/></Gate></React.StrictMode>)

// Offline support (only in the built app)
if ((import.meta as any).env?.PROD && 'serviceWorker' in navigator) {
  navigator.serviceWorker.register('sw.js').catch(err => console.warn('Offline cache not available', err))
}
