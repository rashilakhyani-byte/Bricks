import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { ConnectorsApp } from './connectors/ConnectorsApp'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConnectorsApp />
  </StrictMode>,
)
