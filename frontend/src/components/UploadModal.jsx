// FILE: frontend/src/components/UploadModal.jsx
import { useState, useEffect } from 'react'
import styled from 'styled-components'
import api from '../services/api'
import { useToast } from '../context/ToastContext'
import { FiUploadCloud, FiFile, FiCheck, FiX } from 'react-icons/fi'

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
  max-width: 500px;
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

const FileDropZone = styled.label`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border: 2px dashed ${(props) => (props.$hasFile ? '#198754' : '#0d6efd')};
  border-radius: 10px;
  padding: 2rem 1rem;
  cursor: pointer;
  background: ${(props) => (props.$hasFile ? '#f0fff4' : '#f8f9ff')};
  transition: all 0.2s ease;
  margin-bottom: 1rem;
  &:hover { background: #eef2ff; }
`

const FileName = styled.p`
  margin: 0.5rem 0 0;
  font-size: 0.85rem;
  color: #198754;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 0.3rem;
`

const ErrorBox = styled.div`
  background: #fff5f5;
  border: 1px solid #f5c2c7;
  border-radius: 8px;
  padding: 0.75rem 1rem;
  font-size: 0.82rem;
  color: #842029;
  line-height: 1.6;
`

const MONTHS = [
  'January','February','March','April','May','June',
  'July','August','September','October','November','December',
]
const YEARS = [2024, 2025, 2026]

export default function UploadModal({ onClose, onSuccess }) {
  const today = new Date()
  const { showToast } = useToast()
  const [file, setFile] = useState(null)
  const [name, setName] = useState('')
  const [month, setMonth] = useState(today.getMonth() + 1)
  const [year, setYear] = useState(today.getFullYear())
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (file) {
      const baseName = file.name.replace(/\.csv$/i, '').replace(/[_-]/g, ' ')
      setName(baseName)
    }
  }, [file])

  async function handleSubmit(e) {
    e.preventDefault()
    if (!file) { setError('Please select a CSV file.'); return }
    setError('')
    setLoading(true)
    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('name', name)
      formData.append('month', month)
      formData.append('year', year)
      await api.post('/statements/upload', formData)
      showToast('Statement uploaded successfully!', 'success')
      onSuccess()
      onClose()
    } catch (err) {
      const msg = err.response?.data?.detail || 'Upload failed. Please try again.'
      setError(msg)
      showToast('Upload failed — check the error details.', 'error')
    } finally {
      setLoading(false)
    }
  }

  function renderError(msg) {
    const lines = msg.split(/(?<=\.) (?=[A-Z])|(?<=;) /)
    return lines.map((line, i) => <div key={i}>• {line}</div>)
  }

  return (
    <Overlay onClick={onClose}>
      <ModalBox onClick={(e) => e.stopPropagation()}>
        <ModalHeader>
          <ModalTitle>
            <FiUploadCloud size={20} /> Upload Bank Statement
          </ModalTitle>
          <CloseBtn onClick={onClose}><FiX size={18} /></CloseBtn>
        </ModalHeader>

        <form onSubmit={handleSubmit}>
          <FileDropZone $hasFile={!!file} htmlFor="csv-upload">
            <FiFile size={36} color={file ? '#198754' : '#0d6efd'} />
            <span className="text-muted small mt-2">
              {file ? '' : 'Click to select a CSV file'}
            </span>
            {file && (
              <FileName>
                <FiCheck size={14} /> {file.name}
              </FileName>
            )}
            <input
              id="csv-upload"
              type="file"
              accept=".csv"
              className="d-none"
              onChange={(e) => setFile(e.target.files[0] || null)}
            />
          </FileDropZone>

          <div className="mb-3">
            <label className="form-label fw-semibold small">Statement Name</label>
            <input
              type="text"
              className="form-control form-control-sm"
              placeholder="e.g. HDFC Jan 2026"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="row g-2 mb-3">
            <div className="col-7">
              <label className="form-label fw-semibold small">Month</label>
              <select
                className="form-select form-select-sm"
                value={month}
                onChange={(e) => setMonth(Number(e.target.value))}
              >
                {MONTHS.map((m, i) => (
                  <option key={i} value={i + 1}>{m}</option>
                ))}
              </select>
            </div>
            <div className="col-5">
              <label className="form-label fw-semibold small">Year</label>
              <select
                className="form-select form-select-sm"
                value={year}
                onChange={(e) => setYear(Number(e.target.value))}
              >
                {YEARS.map((y) => (
                  <option key={y} value={y}>{y}</option>
                ))}
              </select>
            </div>
          </div>

          {error && <ErrorBox>{renderError(error)}</ErrorBox>}

          <div className="d-flex gap-2 mt-3">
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
                : <FiUploadCloud size={14} />}
              {loading ? 'Uploading...' : 'Upload Statement'}
            </button>
          </div>
        </form>
      </ModalBox>
    </Overlay>
  )
}
