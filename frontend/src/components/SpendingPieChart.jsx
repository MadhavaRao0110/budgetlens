// FILE: frontend/src/components/SpendingPieChart.jsx
import {
  PieChart, Pie, Cell, Tooltip, Legend, ResponsiveContainer
} from 'recharts'

const COLORS = [
  '#0d6efd', '#198754', '#ffc107', '#dc3545', '#0dcaf0',
  '#6f42c1', '#fd7e14', '#20c997', '#6c757d',
]

export default function SpendingPieChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center text-muted py-5">
        No spending data for this period.
      </div>
    )
  }

  return (
    <ResponsiveContainer width="100%" height={320}>
      <PieChart>
        <Pie
          data={data}
          dataKey="total"
          nameKey="category"
          cx="50%"
          cy="50%"
          outerRadius={110}
          label={({ category, percent }) =>
            `${category} ${(percent * 100).toFixed(0)}%`
          }
        >
          {data.map((_, index) => (
            <Cell key={index} fill={COLORS[index % COLORS.length]} />
          ))}
        </Pie>
        <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
        <Legend />
      </PieChart>
    </ResponsiveContainer>
  )
}
