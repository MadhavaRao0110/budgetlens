// FILE: frontend/src/components/TransactionModal.jsx
import { useState, useEffect } from 'react'
import styled from 'styled-components'
import { FiEdit2, FiPlus, FiX } from 'react-icons/fi'

const Overlay = styled.div`
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 1050;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 1rem;
`

const ModalBox = styled.div`
  background: #ffffff;
  border-radius: 14px;
  padding: 2rem;
  width: 100%;
  max-width: 480px;
  box-shadow: 0 8px 40px rgba(0, 0, 0, 0.18);
`

const ModalHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 1.5rem;
`

const ModalTitle = styled.h5`
  font-weight: 700;
  color: #212529;
  margin: 0;
  display: flex;
  align-items: center;
  gap: 0.5rem;
`

const CloseBtn = styled.button`
  background: transparent;
  border: none;
  color: #6c757d;
  cursor: pointer;
  padding: 0.2rem;
  border-radius: 6px;
  display: flex;
  align-items: center;

  &:hover { background: #f0f0f0; color: #212529; }
`

const CATEGORIES = [
  'Groceries','Food & Dining','Transport','Rent & Utilities',
  'Shopping','Health','Education','Income','Uncategorized',
]

export default function TransactionModal({ transaction, onClose, onSave }) {
  const isEdit = !!transaction
  const [date, setDate] = useState('')
  const [description, setDescription] = useState('')
  const [amount, setAmount] = useState('')
  const [type, setType] = useState('debit')
  const [category, setCategory] = useState('Uncategorized')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (isEdit) {
      setDate(transaction.date)
      setDescription(transaction.description)
      setAmount(String(transaction.amount))
      setType(transaction.type)
      setCategory(transaction.category)
    }
  }, [transaction])

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await onSave({ date, description, amount: parseFloat(amount), type, category })
      onClose()
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to save transaction.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Overlay onClick={onClose}>
      <ModalBox onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            {isEdit ? <FiEdit2 size={18} /> : <FiPlus size={18} />}
            {isEdit ? 'Edit Transaction' : 'Add Transaction'}
          </ModalTitle>
          <CloseBtn onClick={onClose}><FiX size={18} /></CloseBtn>
        </ModalHeader>

        {error && <div className="alert alert-danger py-2 small">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="row g-3">
            <div className="col-sm-6">
              <label className="form-label fw-semibold small">Date</label>
              <input
                type="date"
                className="form-control form-control-sm"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label fw-semibold small">Type</label>
              <select
                className="form-select form-select-sm"
                value={type}
                onChange={(e) => setType(e.target.value)}
              >
                <option value="debit">Debit (Expense)</option>
                <option value="credit">Credit (Income)</option>
              </select>
            </div>
            <div className="col-12">
              <label className="form-label fw-semibold small">Description</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="e.g. Swiggy Order"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label fw-semibold small">Amount (₹)</label>
              <input
                type="number"
                className="form-control form-control-sm"
                placeholder="e.g. 450"
                min="0.01"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label fw-semibold small">Category</label>
              <select
                className="form-select form-select-sm"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="d-flex gap-2 mt-4">
            <button
              type="button"
              className="btn btn-outline-secondary btn-sm flex-fill"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary btn-sm flex-fill d-flex align-items-center justify-content-center gap-2"
              disabled={loading}
            >
              {loading
                ? <span className="spinner-border spinner-border-sm" />
                : isEdit ? <FiEdit2 size={14} /> : <FiPlus size={14} />}
              {loading ? 'Saving...' : isEdit ? 'Save Changes' : 'Add Transaction'}
            </button>
          </div>
        </form>
      </ModalBox>
    </Overlay>
  )
}
