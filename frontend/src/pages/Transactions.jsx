// FILE: frontend/src/pages/Transactions.jsx
import { useState, useEffect } from 'react'
import styled from 'styled-components'
import { FiPlus } from 'react-icons/fi'
import Navbar from '../components/Navbar'
import TransactionTable from '../components/TransactionTable'
import TransactionModal from '../components/TransactionModal'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import { useFilter } from '../context/FilterContext'   // ← add

const PageBg = styled.div`
  min-height: 100vh;
  background: #f0f2f5;
`

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]
const YEARS = [2024, 2025, 2026]
const CATEGORIES = [
  'All','Groceries','Food & Dining','Transport','Rent & Utilities',
  'Shopping','Health','Education','Income','Uncategorized',
]

export default function Transactions() {
  const { showToast } = useToast()
  const { month, setMonth, year, setYear } = useFilter()  // ← use global
  const [category, setCategory] = useState('All')
  const [transactions, setTransactions] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalOpen, setModalOpen] = useState(false)
  const [editingTxn, setEditingTxn] = useState(null)

  useEffect(() => { fetchTransactions() }, [month, year, category])

  async function fetchTransactions() {
    setLoading(true)
    try {
      const params = { month, year }
      if (category !== 'All') params.category = category
      const res = await api.get('/transactions', { params })
      setTransactions(res.data)
    } catch (err) {
      showToast('Failed to fetch transactions.', 'error')
    } finally {
      setLoading(false)
    }
  }

  function openAddModal() { setEditingTxn(null); setModalOpen(true) }
  function openEditModal(txn) { setEditingTxn(txn); setModalOpen(true) }

  async function handleSave(data) {
    if (editingTxn) {
      const res = await api.patch(`/transactions/${editingTxn.id}`, data)
      setTransactions((prev) =>
        prev.map((t) => (t.id === editingTxn.id ? res.data : t))
      )
      showToast('Transaction updated.', 'success')
    } else {
      const res = await api.post('/transactions', data)
      const txnMonth = new Date(data.date + 'T00:00:00').getMonth() + 1
      const txnYear = new Date(data.date + 'T00:00:00').getFullYear()
      if (txnMonth === month && txnYear === year) {
        setTransactions((prev) => [res.data, ...prev])
      }
      showToast('Transaction added.', 'success')
    }
  }

  function handleDelete(txnId) {
    setTransactions((prev) => prev.filter((t) => t.id !== txnId))
  }

  return (
    <PageBg>
      <Navbar />
      <div className="container py-4">
        <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
          <h4 className="fw-bold mb-0 me-auto">Transactions</h4>
          <select
            className="form-select form-select-sm w-auto"
            value={month}
            onChange={(e) => setMonth(Number(e.target.value))}
          >
            {MONTHS.map((m, i) => (
              <option key={i} value={i + 1}>{m}</option>
            ))}
          </select>
          <select
            className="form-select form-select-sm w-auto"
            value={year}
            onChange={(e) => setYear(Number(e.target.value))}
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
          <select
            className="form-select form-select-sm w-auto"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <button
            className="btn btn-success btn-sm fw-semibold d-flex align-items-center gap-1"
            onClick={openAddModal}
          >
            <FiPlus size={15} /> Add Transaction
          </button>

        </div>

        <p className="text-muted small mb-3">
          Showing <strong>{transactions.length}</strong> transaction
          {transactions.length !== 1 ? 's' : ''} for{' '}
          <strong>{MONTHS[month - 1]} {year}</strong>
          {category !== 'All' ? ` · ${category}` : ''}
        </p>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
          </div>
        ) : (
          <TransactionTable
            transactions={transactions}
            onEdit={openEditModal}
            onDelete={handleDelete}
          />
        )}
      </div>

      {modalOpen && (
        <TransactionModal
          transaction={editingTxn}
          onClose={() => setModalOpen(false)}
          onSave={handleSave}
        />
      )}
    </PageBg>
  )
}
