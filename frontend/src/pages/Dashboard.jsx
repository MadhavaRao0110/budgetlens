// FILE: frontend/src/pages/Dashboard.jsx
import { useState, useEffect } from 'react'
import styled from 'styled-components'
import Navbar from '../components/Navbar'
import StatCard from '../components/StatCard'
import SpendingPieChart from '../components/SpendingPieChart'
import MonthlyBarChart from '../components/MonthlyBarChart'
import DailyLineChart from '../components/DailyLineChart'
import api from '../services/api'
import { useFilter } from '../context/FilterContext'   // ← add

const PageBg = styled.div`
  min-height: 100vh;
  background: #f0f2f5;
`

const ChartCard = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  height: 100%;
`

const ChartTitle = styled.h6`
  font-weight: 700;
  color: #343a40;
  margin-bottom: 1.25rem;
`

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]
const YEARS = [2024, 2025, 2026]

export default function Dashboard() {
  const { month, setMonth, year, setYear } = useFilter()  // ← use global
  const [refresh, setRefresh] = useState(0)
  const [summary, setSummary] = useState(null)
  const [byCategory, setByCategory] = useState([])
  const [monthlyTrend, setMonthlyTrend] = useState([])
  const [dailySpend, setDailySpend] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function fetchAll() {
      setLoading(true)
      try {
        const [s, c, t, d] = await Promise.all([
          api.get('/dashboard/summary', { params: { month, year } }),
          api.get('/dashboard/by-category', { params: { month, year } }),
          api.get('/dashboard/monthly-trend', { params: { year } }),
          api.get('/dashboard/daily-spend', { params: { month, year } }),
        ])
        setSummary(s.data)
        setByCategory(c.data.data)
        setMonthlyTrend(t.data.data)
        setDailySpend(d.data.data)
      } catch (err) {
        console.error('Dashboard fetch error:', err)
      } finally {
        setLoading(false)
      }
    }
    fetchAll()
  }, [month, year, refresh])

  function fmt(val) {
    return `₹${Number(val).toLocaleString('en-IN', { maximumFractionDigits: 2 })}`
  }

  return (
    <PageBg>
      <Navbar onUploadSuccess={() => setRefresh((r) => r + 1)} />

      <div className="container py-4">
        <div className="d-flex align-items-center gap-3 mb-4 flex-wrap">
          <h4 className="fw-bold mb-0 me-auto">Dashboard</h4>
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
        </div>

        {loading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status" />
          </div>
        ) : (
          <>
            <div className="row g-3 mb-4">
              <div className="col-sm-6 col-xl-3">
                <StatCard label="Total Income" value={fmt(summary?.total_income ?? 0)} accent="#198754" />
              </div>
              <div className="col-sm-6 col-xl-3">
                <StatCard label="Total Expenses" value={fmt(summary?.total_expenses ?? 0)} accent="#dc3545" />
              </div>
              <div className="col-sm-6 col-xl-3">
                <StatCard label="Net Savings" value={fmt(summary?.net_savings ?? 0)} accent="#0d6efd" />
              </div>
              <div className="col-sm-6 col-xl-3">
                <StatCard
                  label="Savings Rate"
                  value={`${summary?.savings_rate ?? 0}%`}
                  sub={summary?.savings_rate >= 20 ? '✅ On track' : '⚠️ Below 20% target'}
                  positive={summary?.savings_rate >= 20}
                  accent="#ffc107"
                />
              </div>
            </div>

            <div className="row g-3 mb-4">
              <div className="col-lg-5">
                <ChartCard>
                  <ChartTitle>Spending by Category</ChartTitle>
                  <SpendingPieChart data={byCategory} />
                </ChartCard>
              </div>
              <div className="col-lg-7">
                <ChartCard>
                  <ChartTitle>Monthly Income vs Expenses ({year})</ChartTitle>
                  <MonthlyBarChart data={monthlyTrend} />
                </ChartCard>
              </div>
            </div>

            <div className="row g-3">
              <div className="col-12">
                <ChartCard>
                  <ChartTitle>Daily Spending — {MONTHS[month - 1]} {year}</ChartTitle>
                  <DailyLineChart data={dailySpend} />
                </ChartCard>
              </div>
            </div>
          </>
        )}
      </div>
    </PageBg>
  )
}
