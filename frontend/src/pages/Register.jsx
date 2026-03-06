// FILE: frontend/src/pages/Register.jsx
import { useState } from 'react'
import { Link } from 'react-router-dom'
import styled from 'styled-components'
import { useAuth } from '../context/AuthContext'
import { FiDollarSign, FiUser, FiMail, FiLock, FiUserPlus } from 'react-icons/fi'

const PageWrapper = styled.div`
  min-height: 100vh;
  background: #f0f2f5;
  display: flex;
  align-items: center;
  justify-content: center;
`

const Card = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 2.5rem;
  width: 100%;
  max-width: 420px;
  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);
`

const LogoRow = styled.div`
  display: flex;
  align-items: center;
  gap: 0.6rem;
  margin-bottom: 0.25rem;
`

const LogoIcon = styled.div`
  background: #0d6efd;
  color: #fff;
  border-radius: 10px;
  width: 38px;
  height: 38px;
  display: flex;
  align-items: center;
  justify-content: center;
`

const LogoText = styled.h2`
  color: #0d6efd;
  font-weight: 700;
  margin: 0;
`

const Subtitle = styled.p`
  color: #6c757d;
  margin-bottom: 1.75rem;
  font-size: 0.95rem;
`

export default function Register() {
  const { register } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await register(name, email, password)
    } catch (err) {
      setError(err.response?.data?.detail || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <PageWrapper>
      <Card>
        <LogoRow>
          <LogoIcon><FiDollarSign size={20} /></LogoIcon>
          <LogoText>BudgetLens</LogoText>
        </LogoRow>
        <Subtitle>Create your free account</Subtitle>

        {error && (
          <div className="alert alert-danger py-2" role="alert">{error}</div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="form-label fw-semibold">Full Name</label>
            <div className="input-group">
              <span className="input-group-text"><FiUser size={15} /></span>
              <input
                type="text"
                className="form-control"
                placeholder="Madhav Rao"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-3">
            <label className="form-label fw-semibold">Email</label>
            <div className="input-group">
              <span className="input-group-text"><FiMail size={15} /></span>
              <input
                type="email"
                className="form-control"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="form-label fw-semibold">Password</label>
            <div className="input-group">
              <span className="input-group-text"><FiLock size={15} /></span>
              <input
                type="password"
                className="form-control"
                placeholder="Min. 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
            disabled={loading}
          >
            {loading
              ? <span className="spinner-border spinner-border-sm" />
              : <FiUserPlus size={16} />}
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center mt-3 mb-0 text-muted small">
          Already have an account?{' '}
          <Link to="/login" className="text-primary fw-semibold">Sign In</Link>
        </p>
      </Card>
    </PageWrapper>
  )
}
