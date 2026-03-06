// FILE: frontend/src/components/DailyLineChart.jsx
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer
} from 'recharts'

export default function DailyLineChart({ data }) {
  if (!data || data.length === 0) {
    return (
      <div className="text-center text-muted py-5">
        No daily spend data for this period.
      </div>
    )
  }

  const formatted = data.map((d) => ({
    ...d,
    day: d.day.slice(8),  // show only DD from YYYY-MM-DD
  }))

  return (
    <ResponsiveContainer width="100%" height={320}>
      <LineChart data={formatted} margin={{ top: 10, right: 20, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
        <XAxis dataKey="day" tick={{ fontSize: 12 }} />
        <YAxis
          tickFormatter={(v) => `₹${(v / 1000).toFixed(1)}k`}
          tick={{ fontSize: 12 }}
        />
        <Tooltip formatter={(value) => `₹${value.toLocaleString('en-IN')}`} />
        <Line
          type="monotone"
          dataKey="amount"
          name="Spent"
          stroke="#0d6efd"
          strokeWidth={2}
          dot={{ r: 4 }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  )
}
