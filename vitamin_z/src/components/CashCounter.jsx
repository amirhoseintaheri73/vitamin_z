import { useState, useEffect } from 'react'
import '../styles/CashCounter.css'
import { loadData, saveData } from '../utils/storage'

function CashCounter({ type = 'start', onDataUpdate }) {
  // سکه‌ها و اسکناس‌های مجارستان
  const denominations = [
    { value: 5, type: 'coin', label: '۵ فورینت', emoji: '🪙' },
    { value: 10, type: 'coin', label: '۱۰ فورینت', emoji: '🪙' },
    { value: 20, type: 'coin', label: '۲۰ فورینت', emoji: '🪙' },
    { value: 50, type: 'coin', label: '۵۰ فورینت', emoji: '🪙' },
    { value: 100, type: 'coin', label: '۱۰۰ فورینت', emoji: '🪙' },
    { value: 200, type: 'coin', label: '۲۰۰ فورینت', emoji: '🪙' },
    { value: 500, type: 'bill', label: '۵۰۰ فورینت', emoji: '💵' },
    { value: 1000, type: 'bill', label: '۱۰۰۰ فورینت', emoji: '💵' },
    { value: 2000, type: 'bill', label: '۲۰۰۰ فورینت', emoji: '💵' },
    { value: 5000, type: 'bill', label: '۵۰۰۰ فورینت', emoji: '💵' },
    { value: 10000, type: 'bill', label: '۱۰۰۰۰ فورینت', emoji: '💵' },
    { value: 20000, type: 'bill', label: '۲۰۰۰۰ فورینت', emoji: '💵' }
  ]

  // state برای تعداد هر سکه/اسکناس: { value: count }
  const [counts, setCounts] = useState({})

  // بارگذاری داده‌ها از storage
  useEffect(() => {
    const data = loadData()
    const currentData = data.currentShiftData || {}
    const key = type === 'start' ? 'cashStart' : 'cashEnd'
    if (currentData[key]) {
      setCounts(currentData[key])
    }
  }, [type])

  // ذخیره در storage
  const saveCounts = (newCounts) => {
    setCounts(newCounts)
    const data = loadData()
    if (!data.currentShiftData) {
      data.currentShiftData = {}
    }
    const key = type === 'start' ? 'cashStart' : 'cashEnd'
    data.currentShiftData[key] = newCounts
    saveData(data)
    if (onDataUpdate) {
      onDataUpdate(key, newCounts)
    }
  }

  // افزایش تعداد
  const handleIncrement = (value) => {
    const newCounts = {
      ...counts,
      [value]: (counts[value] || 0) + 1
    }
    saveCounts(newCounts)
  }

  // کاهش تعداد
  const handleDecrement = (value) => {
    const currentCount = counts[value] || 0
    let newCounts
    if (currentCount <= 1) {
      newCounts = { ...counts }
      delete newCounts[value]
    } else {
      newCounts = {
        ...counts,
        [value]: currentCount - 1
      }
    }
    saveCounts(newCounts)
  }

  // محاسبه مجموع کل
  const getTotal = () => {
    return Object.entries(counts).reduce((sum, [value, count]) => {
      return sum + (parseInt(value) * count)
    }, 0)
  }

  // تبدیل به لیست برای نمایش
  const getItemsList = () => {
    return Object.entries(counts)
      .map(([value, count]) => {
        const denomination = denominations.find(d => d.value === parseInt(value))
        if (!denomination) return null
        return {
          ...denomination,
          count,
          total: denomination.value * count
        }
      })
      .filter(item => item !== null)
      .sort((a, b) => b.value - a.value) // مرتب‌سازی از بزرگ به کوچک
  }

  const itemsList = getItemsList()
  const total = getTotal()
  const title = type === 'start' ? 'شمردن دخل ابتدای روز' : 'شمردن دخل انتهای روز'

  return (
    <div className="cash-counter-container">
      <h3 className="cash-counter-title">{title}</h3>
      
      <div className="denominations-grid">
        {denominations.map((denomination) => {
          const count = counts[denomination.value] || 0
          return (
            <div
              key={denomination.value}
              className={`denomination-item ${denomination.type}`}
              onClick={() => handleIncrement(denomination.value)}
            >
              <div className="denomination-emoji">{denomination.emoji}</div>
              <div className="denomination-label">{denomination.label}</div>
              {count > 0 && (
                <div className="denomination-count">{count}</div>
              )}
            </div>
          )
        })}
      </div>

      {itemsList.length > 0 && (
        <div className="cash-summary">
          <div className="cash-list">
            <h4 className="cash-list-title">لیست:</h4>
            <div className="cash-items">
              {itemsList.map((item) => (
                <div key={item.value} className="cash-item-row">
                  <span className="cash-item-emoji">{item.emoji}</span>
                  <span className="cash-item-info">
                    {item.count} {item.type === 'coin' ? 'سکه' : 'اسکناس'} {item.label}
                  </span>
                  <span className="cash-item-total">{item.total.toLocaleString()} فورینت</span>
                  <button
                    className="cash-item-remove"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleDecrement(item.value)
                    }}
                    title="کاهش"
                  >
                    −
                  </button>
                </div>
              ))}
            </div>
          </div>
          
          <div className="cash-total-section">
            <div className="cash-total-label">مجموع کل:</div>
            <div className="cash-total-value">{total.toLocaleString()} فورینت</div>
          </div>
        </div>
      )}
    </div>
  )
}

export default CashCounter

