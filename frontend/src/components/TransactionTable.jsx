// FILE: frontend/src/components/TransactionTable.jsx
import styled from 'styled-components'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import { FiEdit2, FiTrash2 } from 'react-icons/fi'

const CATEGORIES = [
  'Groceries','Food & Dining','Transport','Rent & Utilities',
  'Shopping','Health','Education','Income','Uncategorized',
]

const TableWrapper = styled.div`
  overflow-x: auto;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
`

const StyledTable = styled.table`
  margin-bottom: 0;

  thead th {
    background: #f8f9fa;
    font-size: 0.8rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    color: #6c757d;
    border-bottom: 2px solid #dee2e6;
    white-space: nowrap;
  }

  tbody tr:hover { background: #f8f9ff; }
  td { vertical-align: middle; font-size: 0.9rem; }
`

const AmountCell = styled.td`
  font-weight: 600;
  color: ${(props) => (props.$type === 'credit' ? '#198754' : '#dc3545')};
  white-space: nowrap;
`

const ActionBtn = styled.button`
  border: none;
  background: transparent;
  padding: 0.25rem 0.4rem;
  border-radius: 6px;
  cursor: pointer;
  color: ${(props) => props.$danger ? '#dc3545' : '#0d6efd'};
  transition: background 0.15s, color 0.15s;

  &:hover {
    background: ${(props) => props.$danger ? '#fff0f0' : '#f0f4ff'};
  }
`

function formatDate(dateStr) {
  const [year, month, day] = dateStr.split('-')
  const months = ['Jan','Feb','Mar','Apr','May','Jun',
                  'Jul','Aug','Sep','Oct','Nov','Dec']
  return `${parseInt(day)} ${months[parseInt(month) - 1]} ${year}`
}

export default function TransactionTable({ transactions, onEdit, onDelete }) {
  const { showToast } = useToast()

  if (!transactions || transactions.length === 0) {
    return (
      <div className="text-center text-muted py-5">
        <p className="fs-5 mb-1">No transactions found.</p>
        <p className="small">Try a different month, year, or category filter.</p>
      </div>
    )
  }

  async function handleDelete(txn) {
    if (!window.confirm(`Delete "${txn.description}"? This cannot be undone.`)) return
    try {
      await api.delete(`/transactions/${txn.id}`)
      onDelete(txn.id)
      showToast('Transaction deleted.', 'info')
    } catch (err) {
      showToast('Failed to delete transaction.', 'error')
    }
  }

  return (
    <TableWrapper>
      <StyledTable className="table table-hover bg-white mb-0">
        <thead>
          <tr>
            <th>Date</th>
            <th>Description</th>
            <th>Type</th>
            <th>Amount</th>
            <th>Category</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {transactions.map((txn) => (
            <tr key={txn.id}>
              <td className="text-muted" style={{ whiteSpace: 'nowrap' }}>
                {formatDate(txn.date)}
              </td>
              <td>{txn.description}</td>
              <td>
                <span className={`badge bg-${txn.type === 'credit' ? 'success' : 'danger'}`}>
                  {txn.type.toUpperCase()}
                </span>
              </td>
              <AmountCell $type={txn.type}>
                {txn.type === 'credit' ? '+' : '-'}₹
                {Number(txn.amount).toLocaleString('en-IN')}
              </AmountCell>
              <td>
                <span className="badge bg-secondary bg-opacity-10 text-dark border">
                  {txn.category}
                </span>
              </td>
              <td style={{ whiteSpace: 'nowrap' }}>
                <ActionBtn title="Edit" onClick={() => onEdit(txn)}>
                  <FiEdit2 size={15} />
                </ActionBtn>
                <ActionBtn title="Delete" $danger onClick={() => handleDelete(txn)}>
                  <FiTrash2 size={15} />
                </ActionBtn>
              </td>
            </tr>
          ))}
        </tbody>
      </StyledTable>
    </TableWrapper>
  )
}
