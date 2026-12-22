import React from 'react'
import {createRoot} from 'react-dom/client'
import App from './App'
import './index.css'

// Apps Script deploy ke baad jo URL mila, yahan paste karein
const API_URL = 'PASTE_APPS_SCRIPT_URL_HERE'

// App mein "actions" par jo request jaati hai, use Apps Script par bhejta hai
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
