// FILE: frontend/src/context/ToastContext.jsx
import { createContext, useContext, useState, useCallback } from 'react'
import styled, { keyframes } from 'styled-components'
import { FiCheckCircle, FiXCircle, FiInfo, FiX } from 'react-icons/fi'

const slideIn = keyframes`
  from { opacity: 0; transform: translateX(60px); }
  to   { opacity: 1; transform: translateX(0); }
`

const ToastWrapper = styled.div`
  position: fixed;
  top: 1.25rem;
  right: 1.25rem;
  z-index: 2000;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
`

const ToastItem = styled.div`
  min-width: 260px;
  max-width: 360px;
  padding: 0.75rem 1rem;
  border-radius: 10px;
  font-size: 0.875rem;
  font-weight: 500;
  color: #fff;
  background: ${(props) =>
    props.$type === 'success' ? '#198754' :
    props.$type === 'error'   ? '#dc3545' :
                                '#0d6efd'};
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.15);
  animation: ${slideIn} 0.25s ease;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
`

const ToastLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 0.5rem;
`

const DismissBtn = styled.button`
  background: transparent;
  border: none;
  color: rgba(255,255,255,0.75);
  cursor: pointer;
  padding: 0;
  display: flex;
  align-items: center;
  flex-shrink: 0;
  &:hover { color: #fff; }
`

const ToastContext = createContext(null)

const ICONS = {
  success: <FiCheckCircle size={16} />,
  error:   <FiXCircle size={16} />,
  info:    <FiInfo size={16} />,
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const showToast = useCallback((message, type = 'info') => {
    const id = Date.now()
    setToasts((prev) => [...prev, { id, message, type }])
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id))
    }, 4000)
  }, [])

  function dismiss(id) {
    setToasts((prev) => prev.filter((t) => t.id !== id))
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastWrapper>
        {toasts.map((t) => (
          <ToastItem key={t.id} $type={t.type}>
            <ToastLeft>
              {ICONS[t.type] ?? ICONS.info}
              {t.message}
            </ToastLeft>
            <DismissBtn onClick={() => dismiss(t.id)}>
              <FiX size={15} />
            </DismissBtn>
          </ToastItem>
        ))}
      </ToastWrapper>
    </ToastContext.Provider>
  )
}

export function useToast() {
  return useContext(ToastContext)
}
