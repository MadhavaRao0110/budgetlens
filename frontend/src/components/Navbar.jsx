// FILE: frontend/src/components/Navbar.jsx
import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import UploadModal from './UploadModal'
import {
  FiGrid, FiList, FiTarget, FiUpload,
  FiUser, FiLogOut, FiDollarSign,
} from 'react-icons/fi'

export default function Navbar({ onUploadSuccess }) {
  const { user, logout } = useAuth()
  const [showUpload, setShowUpload] = useState(false)
  const location = useLocation()

  function isActive(path) {
    return location.pathname === path ? 'nav-link active fw-semibold' : 'nav-link'
  }

  return (
    <>
      <nav className="navbar navbar-expand-lg navbar-dark bg-primary">
        <div className="container">
          <Link className="navbar-brand fw-bold d-flex align-items-center gap-2" to="/dashboard">
            <FiDollarSign size={20} />
            BudgetLens
          </Link>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarNav"
          >
            <span className="navbar-toggler-icon" />
          </button>

          <div className="collapse navbar-collapse" id="navbarNav">
            <ul className="navbar-nav me-auto">
              <li className="nav-item">
                <Link className={isActive('/dashboard')} to="/dashboard">
                  <FiGrid className="me-1" />Dashboard
                </Link>
              </li>
              <li className="nav-item">
                <Link className={isActive('/transactions')} to="/transactions">
                  <FiList className="me-1" />Transactions
                </Link>
              </li>
              <li className="nav-item">
                <Link className={isActive('/goals')} to="/goals">
                  <FiTarget className="me-1" />Goals
                </Link>
              </li>
            </ul>

            <ul className="navbar-nav ms-auto align-items-center gap-2">
              <li className="nav-item">
                <button
                  className="btn btn-warning btn-sm fw-semibold d-flex align-items-center gap-1"
                  onClick={() => setShowUpload(true)}
                >
                  <FiUpload size={14} /> Upload CSV
                </button>
              </li>
              <li className="nav-item">
                <span className="text-white-50 small d-flex align-items-center gap-1">
                  <FiUser size={13} /> {user?.name}
                </span>
              </li>
              <li className="nav-item">
                <button
                  className="btn btn-outline-light btn-sm d-flex align-items-center gap-1"
                  onClick={logout}
                >
                  <FiLogOut size={14} /> Logout
                </button>
              </li>
            </ul>
          </div>
        </div>
      </nav>

      {showUpload && (
        <UploadModal
          onClose={() => setShowUpload(false)}
          onSuccess={() => { if (onUploadSuccess) onUploadSuccess() }}
        />
      )}
    </>
  )
}
