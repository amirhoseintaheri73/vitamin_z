import { useState, useEffect } from 'react'
import '../styles/ShiftsList.css'
import { loadData } from '../utils/storage'
import ShiftForm from './ShiftForm'

function ShiftsList() {
  const [shifts, setShifts] = useState([])
  const [editingShiftId, setEditingShiftId] = useState(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    loadShifts()
  }, [])

  const loadShifts = () => {
    const data = loadData()
    const currentUser = data.currentUser
    
    if (currentUser) {
      const userShifts = (data.shifts || [])
        .filter(s => s.userId === currentUser.id)
        .sort((a, b) => new Date(b.date + ' ' + b.startTime) - new Date(a.date + ' ' + a.startTime))
      setShifts(userShifts)
    }
  }

  const handleEdit = (shiftId) => {
    setEditingShiftId(shiftId)
    setShowForm(true)
  }

  const handleShiftSaved = () => {
    loadShifts()
    setEditingShiftId(null)
    setShowForm(false)
  }

  const handleCancelEdit = () => {
    setEditingShiftId(null)
    setShowForm(false)
  }

  const getTotalRevenue = (shift) => {
    let total = 0
    
    // محاسبه از فروش حضوری
    Object.entries(shift.soldItemsWalkIn || {}).forEach(([productId, quantity]) => {
      const data = loadData()
      const product = data.products?.find(p => p.id === parseInt(productId))
      if (product) {
        total += product.price * quantity
      }
    })
    
    // محاسبه از فروش ولت
    Object.entries(shift.soldItemsDelivery || {}).forEach(([productId, quantity]) => {
      const data = loadData()
      const product = data.products?.find(p => p.id === parseInt(productId))
      if (product) {
        total += product.price * quantity
      }
    })
    
    return total
  }

  const getCashTotal = (cashData) => {
    return Object.entries(cashData || {}).reduce((sum, [value, count]) => {
      return sum + (parseInt(value) * count)
    }, 0)
  }

  if (shifts.length === 0) {
    return (
      <div className="shifts-list-container">
        <h3 className="shifts-list-title">لیست شیفت‌های گذشته</h3>
        <div className="empty-shifts">
          <p>هنوز شیفتی ثبت نشده است</p>
        </div>
      </div>
    )
  }

  return (
    <div className="shifts-list-container">
      <div className="shifts-list-header">
        <h3 className="shifts-list-title">لیست شیفت‌های گذشته</h3>
        {showForm && (
          <button className="cancel-edit-btn" onClick={handleCancelEdit}>
            ✕ لغو
          </button>
        )}
      </div>

      {showForm && (
        <div className="edit-shift-form">
          <ShiftForm 
            currentShiftId={editingShiftId} 
            onShiftSaved={handleShiftSaved}
          />
        </div>
      )}

      <div className="shifts-grid">
        {shifts.map((shift) => (
          <div key={shift.id} className="shift-card">
            <div className="shift-card-header">
              <div className="shift-date-time">
                <span className="shift-date">📅 {shift.date}</span>
                <span className="shift-time">
                  🕐 {shift.startTime} - {shift.endTime}
                </span>
              </div>
              <button 
                className="edit-shift-btn"
                onClick={() => handleEdit(shift.id)}
                title="ویرایش"
              >
                ✏️
              </button>
            </div>

            <div className="shift-details">
              <div className="shift-detail-item">
                <span className="detail-label">دخل ابتدای روز:</span>
                <span className="detail-value">
                  {getCashTotal(shift.cashStart).toLocaleString()} فورینت
                </span>
              </div>

              <div className="shift-detail-item">
                <span className="detail-label">دخل انتهای روز:</span>
                <span className="detail-value">
                  {getCashTotal(shift.cashEnd).toLocaleString()} فورینت
                </span>
              </div>

              <div className="shift-detail-item">
                <span className="detail-label">فروش کل:</span>
                <span className="detail-value revenue">
                  {getTotalRevenue(shift).toLocaleString()} فورینت
                </span>
              </div>
            </div>

            <div className="shift-footer">
              <span className="shift-updated">
                آخرین به‌روزرسانی: {new Date(shift.updatedAt).toLocaleString('fa-IR')}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default ShiftsList

