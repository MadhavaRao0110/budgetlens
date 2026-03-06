// FILE: frontend/src/components/ChatWidget.jsx
import { useState, useEffect, useRef } from 'react'
import { FiMessageSquare, FiX, FiSend, FiCalendar } from 'react-icons/fi'
import styled, { keyframes } from 'styled-components'
import api from '../services/api'

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(12px); }
  to   { opacity: 1; transform: translateY(0); }
`

const FloatButton = styled.button`
  position: fixed;
  bottom: 1.75rem;
  right: 1.75rem;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  background: #0d6efd;
  color: #fff;
  border: none;
  font-size: 1.5rem;
  box-shadow: 0 4px 20px rgba(13, 110, 253, 0.45);
  cursor: pointer;
  z-index: 1100;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: background 0.2s ease, transform 0.2s ease;

  &:hover {
    background: #0b5ed7;
    transform: scale(1.08);
  }
`

const ChatWindow = styled.div`
  position: fixed;
  bottom: 5.5rem;
  right: 1.75rem;
  width: 360px;
  max-height: 560px;
  background: #ffffff;
  border-radius: 16px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.18);
  display: flex;
  flex-direction: column;
  z-index: 1100;
  animation: ${fadeIn} 0.22s ease;
  overflow: hidden;

  @media (max-width: 480px) {
    width: calc(100vw - 2rem);
    right: 1rem;
  }
`

const ChatHeader = styled.div`
  background: #0d6efd;
  color: #fff;
  padding: 0.9rem 1.1rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-shrink: 0;
`

const HeaderTitle = styled.div`
  font-weight: 700;
  font-size: 0.95rem;

  span {
    font-size: 0.75rem;
    opacity: 0.8;
    display: block;
    font-weight: 400;
  }
`

const CloseBtn = styled.button`
  background: transparent;
  border: none;
  color: #fff;
  font-size: 1.2rem;
  cursor: pointer;
  line-height: 1;
  padding: 0;
  opacity: 0.85;

  &:hover { opacity: 1; }
`

const ContextBar = styled.div`
  background: #e8f0fe;
  padding: 0.5rem 0.75rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  font-size: 0.78rem;
  color: #3d5a99;
  font-weight: 600;
  flex-shrink: 0;
  border-bottom: 1px solid #d0e1fd;

  select {
    font-size: 0.78rem;
    padding: 0.15rem 0.4rem;
    border: 1px solid #b6ccf5;
    border-radius: 6px;
    background: #fff;
    color: #212529;
    cursor: pointer;
  }
`

const MessagesArea = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.65rem;
  background: #f8f9fa;
`

const Bubble = styled.div`
  max-width: 82%;
  padding: 0.6rem 0.9rem;
  border-radius: ${(props) =>
    props.$role === 'user'
      ? '14px 14px 2px 14px'
      : '14px 14px 14px 2px'};
  background: ${(props) =>
    props.$role === 'user' ? '#0d6efd' : '#ffffff'};
  color: ${(props) =>
    props.$role === 'user' ? '#ffffff' : '#212529'};
  align-self: ${(props) =>
    props.$role === 'user' ? 'flex-end' : 'flex-start'};
  font-size: 0.875rem;
  line-height: 1.5;
  box-shadow: ${(props) =>
    props.$role === 'assistant'
      ? '0 1px 6px rgba(0,0,0,0.08)'
      : 'none'};
  white-space: pre-wrap;
  word-break: break-word;
`

const TypingBubble = styled(Bubble)`
  color: #6c757d;
  font-style: italic;
`

const InputRow = styled.div`
  display: flex;
  gap: 0.5rem;
  padding: 0.75rem;
  border-top: 1px solid #e9ecef;
  background: #fff;
  flex-shrink: 0;
`

const ChatInput = styled.input`
  flex: 1;
  border: 1px solid #dee2e6;
  border-radius: 20px;
  padding: 0.45rem 0.9rem;
  font-size: 0.875rem;
  outline: none;
  transition: border-color 0.15s;

  &:focus {
    border-color: #0d6efd;
  }
`

const SendBtn = styled.button`
  background: #0d6efd;
  border: none;
  color: #fff;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1rem;
  cursor: pointer;
  flex-shrink: 0;
  transition: background 0.2s;

  &:hover { background: #0b5ed7; }
  &:disabled { background: #adb5bd; cursor: not-allowed; }
`

const EmptyState = styled.div`
  text-align: center;
  color: #adb5bd;
  font-size: 0.82rem;
  margin: auto;
  padding: 1rem;
  line-height: 1.6;
`

const MONTHS = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
]

const YEARS = [2024, 2025, 2026]

export default function ChatWidget() {
  const today = new Date()
  const [open, setOpen] = useState(false)
  const [month, setMonth] = useState(today.getMonth() + 1)
  const [year, setYear] = useState(today.getFullYear())
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [historyLoaded, setHistoryLoaded] = useState(false)
  const bottomRef = useRef(null)

  useEffect(() => {
    if (open && !historyLoaded) {
      loadHistory()
    }
  }, [open])

  useEffect(() => {
    if (open) {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }
  }, [messages, open])

  async function loadHistory() {
    try {
      const res = await api.get('/chat/history')
      setMessages(res.data.data)
      setHistoryLoaded(true)
    } catch (err) {
      console.error('Failed to load chat history:', err)
    }
  }

  async function handleSend() {
    const text = input.trim()
    if (!text || sending) return

    const userMsg = { id: Date.now(), role: 'user', content: text }
    setMessages((prev) => [...prev, userMsg])
    setInput('')
    setSending(true)

    try {
      const res = await api.post('/chat', {
        message: text,
        month,
        year,
      })
      setMessages((prev) => [...prev, res.data])
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: 'assistant',
          content: '⚠️ Something went wrong. Please try again.',
        },
      ])
    } finally {
      setSending(false)
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <>
      <FloatButton onClick={() => setOpen((v) => !v)} title="Open AI Chat">
        {open ? <FiX size={20} /> : <FiMessageSquare size={22} />}
      </FloatButton>

      {open && (
        <ChatWindow>
          <ChatHeader>
            <HeaderTitle>
              BudgetLens AI
              <span>Powered by Groq · llama-3.3-70b</span>
            </HeaderTitle>
            <CloseBtn onClick={() => setOpen(false)}><FiX size={16} /></CloseBtn>
          </ChatHeader>

          {/* Month/Year context selector */}
          <ContextBar>
            <FiCalendar size={13} /> Analysing:
            <select
              value={month}
              onChange={(e) => setMonth(Number(e.target.value))}
            >
              {MONTHS.map((m, i) => (
                <option key={i} value={i + 1}>{m}</option>
              ))}
            </select>
            <select
              value={year}
              onChange={(e) => setYear(Number(e.target.value))}
            >
              {YEARS.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </select>
          </ContextBar>

          <MessagesArea>
            {messages.length === 0 ? (
              <EmptyState>
                👋 Hi! Ask me anything about your spending.
                <br />
                e.g. "How much did I spend on food?"
                <br />
                "Where can I save money this month?"
              </EmptyState>
            ) : (
              messages.map((msg, i) => (
                <Bubble key={msg.id ?? i} $role={msg.role}>
                  {msg.content}
                </Bubble>
              ))
            )}
            {sending && (
              <TypingBubble $role="assistant">
                ✦ Thinking...
              </TypingBubble>
            )}
            <div ref={bottomRef} />
          </MessagesArea>

          <InputRow>
            <ChatInput
              type="text"
              placeholder="Ask about your spending..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={sending}
            />
            <SendBtn onClick={handleSend} disabled={sending || !input.trim()}>
              <FiSend size={14} />
            </SendBtn>
          </InputRow>
        </ChatWindow>
      )}
    </>
  )
}
