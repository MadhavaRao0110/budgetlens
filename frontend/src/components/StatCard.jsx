// FILE: frontend/src/components/StatCard.jsx
import styled from 'styled-components'

const Card = styled.div`
  background: #ffffff;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  border-left: 4px solid ${(props) => props.$accent || '#0d6efd'};
  height: 100%;
`

const Label = styled.p`
  color: #6c757d;
  font-size: 0.85rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-bottom: 0.5rem;
`

const Value = styled.h3`
  color: #212529;
  font-size: 1.75rem;
  font-weight: 700;
  margin-bottom: 0;
`

const Sub = styled.p`
  color: ${(props) => (props.$positive ? '#198754' : '#dc3545')};
  font-size: 0.85rem;
  margin-top: 0.4rem;
  margin-bottom: 0;
  font-weight: 500;
`

export default function StatCard({ label, value, sub, accent, positive }) {
  return (
    <Card $accent={accent}>
      <Label>{label}</Label>
      <Value>{value}</Value>
      {sub && <Sub $positive={positive}>{sub}</Sub>}
    </Card>
  )
}
