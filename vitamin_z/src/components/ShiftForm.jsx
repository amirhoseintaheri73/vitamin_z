import { useState, useEffect } from 'react'
import '../styles/ShiftForm.css'
import { loadData, saveData } from '../utils/storage'

function ShiftForm({ onShiftSaved, currentShiftId = null }) {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    startTime: '',
    endTime: '',
    cashStart: {},
    cashEnd: {},
    soldItemsWalkIn: {},
    soldItemsDelivery: {}
  })

  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('')

  // اگر در حال ویرایش شیفت هستیم، داده‌ها را بارگذاری کن
  useEffect(() => {
    if (currentShiftId) {
      const data = loadData()
      const shift = data.shifts?.find(s => s.id === currentShiftId)
      if (shift) {
        setFormData({
          date: shift.date,
          startTime: shift.startTime,
          endTime: shift.endTime,
          cashStart: shift.cashStart || {},
          cashEnd: shift.cashEnd || {},
          soldItemsWalkIn: shift.soldItemsWalkIn || {},
          soldItemsDelivery: shift.soldItemsDelivery || {}
        })
      }
    } else {
      // بارگذاری داده‌های فعلی از ProductsList و CashCounter
      const data = loadData()
      const currentData = data.currentShiftData || {}
      setFormData(prev => ({
        ...prev,
        cashStart: currentData.cashStart || prev.cashStart,
        cashEnd: currentData.cashEnd || prev.cashEnd,
        soldItemsWalkIn: currentData.soldItemsWalkIn || prev.soldItemsWalkIn,
        soldItemsDelivery: currentData.soldItemsDelivery || prev.soldItemsDelivery
      }))
    }
    
    // بارگذاری مداوم داده‌ها (فقط اگر در حال ثبت شیفت جدید هستیم)
    if (!currentShiftId) {
      const interval = setInterval(() => {
        const data = loadData()
        const currentData = data.currentShiftData || {}
        setFormData(prev => ({
          ...prev,
          cashStart: currentData.cashStart || prev.cashStart,
          cashEnd: currentData.cashEnd || prev.cashEnd,
          soldItemsWalkIn: currentData.soldItemsWalkIn || prev.soldItemsWalkIn,
          soldItemsDelivery: currentData.soldItemsDelivery || prev.soldItemsDelivery
        }))
      }, 1000)
      
      return () => clearInterval(interval)
    }
  }, [currentShiftId])

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setMessage('')

    // اعتبارسنجی
    if (!formData.date || !formData.startTime || !formData.endTime) {
      showMessage('لطفاً تمام فیلدها را پر کنید', 'error')
      return
    }

    // بارگذاری داده‌های فعلی
    const data = loadData()
    const currentUser = data.currentUser

    if (!currentUser) {
      showMessage('لطفاً ابتدا وارد شوید', 'error')
      return
    }

    // ساخت شیفت
    const shift = {
      id: currentShiftId || Date.now(),
      userId: currentUser.id,
      userName: `${currentUser.firstName} ${currentUser.lastName}`,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      cashStart: formData.cashStart,
      cashEnd: formData.cashEnd,
      soldItemsWalkIn: formData.soldItemsWalkIn,
      soldItemsDelivery: formData.soldItemsDelivery,
      createdAt: currentShiftId ? data.shifts?.find(s => s.id === currentShiftId)?.createdAt : new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // ذخیره شیفت
    if (!data.shifts) {
      data.shifts = []
    }

    if (currentShiftId) {
      // ویرایش شیفت موجود
      const index = data.shifts.findIndex(s => s.id === currentShiftId)
      if (index !== -1) {
        data.shifts[index] = shift
      }
    } else {
      // اضافه کردن شیفت جدید
      data.shifts.push(shift)
    }

    // پاک کردن داده‌های فعلی
    data.currentShiftData = null

    // ذخیره
    saveData(data)

    showMessage(
      currentShiftId 
        ? 'شیفت با موفقیت به‌روزرسانی شد' 
        : 'شیفت با موفقیت ثبت شد',
      'success'
    )

    // فراخوانی callback
    if (onShiftSaved) {
      onShiftSaved(shift)
    }
  }

  const showMessage = (text, type) => {
    setMessage(text)
    setMessageType(type)
    setTimeout(() => {
      setMessage('')
      setMessageType('')
    }, 3000)
  }

  return (
    <div className="shift-form-container">
      <h3 className="shift-form-title">
        {currentShiftId ? '✏️ ویرایش شیفت' : '📝 ثبت شیفت'}
      </h3>

      <form onSubmit={handleSubmit} className="shift-form">
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="date">تاریخ:</label>
            <input
              type="date"
              id="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="startTime">ساعت شروع شیفت:</label>
            <input
              type="time"
              id="startTime"
              name="startTime"
              value={formData.startTime}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="endTime">ساعت اتمام شیفت:</label>
            <input
              type="time"
              id="endTime"
              name="endTime"
              value={formData.endTime}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        {message && (
          <div className={`shift-message ${messageType}`}>
            {message}
          </div>
        )}

        <button type="submit" className="submit-shift-btn">
          {currentShiftId ? '💾 به‌روزرسانی شیفت' : '✅ ثبت نهایی'}
        </button>
      </form>
    </div>
  )
}

export default ShiftForm

