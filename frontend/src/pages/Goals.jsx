// FILE: frontend/src/pages/Goals.jsx
import { useState, useEffect } from 'react'
import styled from 'styled-components'
import { FiPlus, FiX, FiTrash2 } from 'react-icons/fi'
import Navbar from '../components/Navbar'
import BudgetGoalCard from '../components/BudgetGoalCard'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import { useFilter } from '../context/FilterContext'        // ← import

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
  'Groceries','Food & Dining','Transport','Rent & Utilities',
  'Shopping','Health','Education',
]

export default function Goals() {
  const { showToast } = useToast()
  const { month, setMonth, year, setYear } = useFilter()  // ← replaces useState

  // ❌ REMOVE these two lines if they still exist in your file:
  // const [month, setMonth] = useState(today.getMonth() + 1)
  // const [year, setYear] = useState(today.getFullYear())

  const [goals, setGoals] = useState([])
  const [spendMap, setSpendMap] = useState({})
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [newCategory, setNewCategory] = useState('Groceries')
  const [newLimit, setNewLimit] = useState('')
  const [formError, setFormError] = useState('')
  const [formLoading, setFormLoading] = useState(false)

  useEffect(() => { fetchData() }, [month, year])

  async function fetchData() {
    setLoading(true)
    try {
      const [goalsRes, spendRes] = await Promise.all([
        api.get('/goals', { params: { month, year } }),
        api.get('/dashboard/by-category', { params: { month, year } }),
      ])
      setGoals(goalsRes.data)
      const map = {}
      spendRes.data.data.forEach((item) => { map[item.category] = item.total })
      setSpendMap(map)
    } catch (err) {
      showToast('Failed to load goals.', 'error')
    } finally {
      setLoading(false)
    }
  }

  async function handleCreateGoal(e) {
    e.preventDefault()
    setFormError('')
    setFormLoading(true)
    try {
      await api.post('/goals', {
        category: newCategory,
        monthly_limit: parseFloat(newLimit),
        month,
        year,
      })
      showToast(`Goal for ${newCategory} created!`, 'success')
      setNewLimit('')
      setShowForm(false)
      await fetchData()
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to create goal.'
      setFormError(msg)
      showToast(msg, 'error')
    } finally {
      setFormLoading(false)
    }
  }

  async function handleDelete(goalId, category) {
    try {
      await api.delete(`/goals/${goalId}`)
      setGoals((prev) => prev.filter((g) => g.id !== goalId))
      showToast(`Goal for ${category} deleted.`, 'info')
    } catch (err) {
      showToast('Failed to delete goal.', 'error')
    }
  }

  return (
    <PageBg>
      <Navbar />
      <div className="container py-4">
        <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
          <h4 className="fw-bold mb-0 me-auto">Budget Goals</h4>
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

          <button className="btn btn-primary btn-sm d-flex align-items-center gap-1" onClick={() => setShowForm((v) => !v)}>
            {showForm ? <><FiX size={14} /> Cancel</> : <><FiPlus size={14} /> Add Goal</>}
          </button>

        </div>

        {showForm && (
          <div className="card mb-4 border-0 shadow-sm">
            <div className="card-body">
              <h6 className="fw-bold mb-3">
                New Goal — {MONTHS[month - 1]} {year}
              </h6>
              {formError && (
                <div className="alert alert-danger py-2">{formError}</div>
              )}
              <form onSubmit={handleCreateGoal} className="row g-3 align-items-end">
                <div className="col-sm-4">
                  <label className="form-label fw-semibold small">Category</label>
                  <select
                    className="form-select form-select-sm"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="col-sm-4">
                  <label className="form-label fw-semibold small">
                    Monthly Limit (₹)
                  </label>
                  <input
                    type="number"
                    className="form-control form-control-sm"
                    placeholder="e.g. 3000"
                    min="1"
                    value={newLimit}
                    onChange={(e) => setNewLimit(e.target.value)}
                    required
                  />
                </div>
                <div className="col-sm-4">
                  <button
                    type="submit"
                    className="btn btn-success btn-sm w-100"
                    disabled={formLoading}
                  >
                    {formLoading && (
                      <span className="spinner-border spinner-border-sm me-1" />
                    )}
                    Save Goal
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
          </div>
        ) : goals.length === 0 ? (
          <div className="text-center text-muted py-5">
            <p className="fs-5">No goals set for {MONTHS[month - 1]} {year}.</p>
            <p className="small">Click "＋ Add Goal" to set a spending limit.</p>
          </div>
        ) : (
          <div className="row g-3">
            {goals.map((goal) => (
              <div key={goal.id} className="col-sm-6 col-xl-4">
                <div className="position-relative">
                  <BudgetGoalCard
                    goal={goal}
                    spent={spendMap[goal.category] || 0}
                  />

                  <button
                    className="btn btn-sm btn-outline-danger position-absolute d-flex align-items-center"
                    style={{ top: '1rem', right: '1rem' }}
                    onClick={() => handleDelete(goal.id, goal.category)}
                    title="Delete goal"
                  >
                    <FiTrash2 size={14} />
                  </button>

                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </PageBg>
  )
}
