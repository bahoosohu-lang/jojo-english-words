import React from 'react'
import {createRoot} from 'react-dom/client'
import App from './App'
import './index.css'

// STEP: Apps Script deploy ke baad jo URL mile (https://script.google.com/macros/s/.../exec) yahan paste karein
const API_URL = 'https://script.google.com/macros/s/AKfycbxYhO_0BxNsi2DRNHBcHZKSINm9KCLdd6O6nk7jUYo2-hQyJnyJaTUDiCr2BzsnHldN/exec'

// App mein "actions" par jo request jaati hai, use Apps Script par redirect karta hai
const nativeFetch = window.fetch.bind(window)
window.fetch = ((input: any, init?: any) => {
  if (input === 'actions') {
    return nativeFetch(API_URL, {
      ...init,
      method: 'POST',
      headers: { 'content-type': 'text/plain;charset=utf-8' },
    })
  }
  return nativeFetch(input, init)
}) as typeof fetch

class ErrorBox extends React.Component<{children: React.ReactNode}, {err: string | null}> {
  state = { err: null as string | null }
  static getDerivedStateFromError(e: any) {
    return { err: String((e && (e.stack || e.message)) || e) }
  }
  render() {
    if (this.state.err) {
      return (
        <pre style={{ padding: 16, whiteSpace: 'pre-wrap', fontSize: 13, color: '#b91c1c', background: '#fff' }}>
          {'APP ERROR:\n\n' + this.state.err}
        </pre>
      )
    }
    return this.props.children
  }
}

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <ErrorBox>
      <App />
    </ErrorBox>
  </React.StrictMode>
)
