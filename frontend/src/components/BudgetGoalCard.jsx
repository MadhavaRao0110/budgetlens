// FILE: frontend/src/components/BudgetGoalCard.jsx
import styled from 'styled-components'
import { FiCheckCircle, FiAlertTriangle } from 'react-icons/fi'

const Card = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  height: 100%;
`

const CategoryLabel = styled.h6`
  font-weight: 700;
  color: #343a40;
  margin-bottom: 0.25rem;
`

const AmountRow = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  margin-bottom: 0.6rem;
`

const SpentAmount = styled.span`
  font-size: 1.2rem;
  font-weight: 700;
  color: ${(props) => (props.$over ? '#dc3545' : '#212529')};
`

const LimitAmount = styled.span`
  font-size: 0.85rem;
  color: #6c757d;
`

const StatusText = styled.p`
  font-size: 0.8rem;
  margin-top: 0.5rem;
  margin-bottom: 0;
  color: ${(props) => (props.$over ? '#dc3545' : '#198754')};
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.3rem;
`

export default function BudgetGoalCard({ goal, spent }) {
  const pct = goal.monthly_limit > 0
    ? Math.min((spent / goal.monthly_limit) * 100, 100)
    : 0
  const isOver = spent > goal.monthly_limit
  const remaining = goal.monthly_limit - spent

  function fmt(val) {
    return `₹${Number(val).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`
  }

  return (
    <Card>
      <CategoryLabel>{goal.category}</CategoryLabel>

      <AmountRow>
        <SpentAmount $over={isOver}>{fmt(spent)}</SpentAmount>
        <LimitAmount>of {fmt(goal.monthly_limit)} limit</LimitAmount>
      </AmountRow>

      <div className="progress" style={{ height: '10px', borderRadius: '5px' }}>
        <div
          className={`progress-bar ${isOver ? 'bg-danger' : 'bg-success'}`}
          role="progressbar"
          style={{ width: `${pct}%`, borderRadius: '5px' }}
          aria-valuenow={pct}
          aria-valuemin={0}
          aria-valuemax={100}
        />
      </div>

      <StatusText $over={isOver}>
        {isOver
          ? <><FiAlertTriangle size={13} /> Over by {fmt(Math.abs(remaining))}</>
          : <><FiCheckCircle size={13} /> {fmt(remaining)} remaining</>}
      </StatusText>
    </Card>
  )
}
