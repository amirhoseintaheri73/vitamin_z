import { useState } from 'react'
import '../styles/DailyActivities.css'
import ProductsList from './ProductsList'
import CashCounter from './CashCounter'
import ShiftForm from './ShiftForm'
import ShiftsList from './ShiftsList'
import { loadData, saveData } from '../utils/storage'

function DailyActivities() {
  const [shiftSaved, setShiftSaved] = useState(false)

  const handleShiftSaved = () => {
    setShiftSaved(true)
    // پاک کردن داده‌های فعلی بعد از ثبت
    const data = loadData()
    data.currentShiftData = null
    saveData(data)
  }

  const handleDataUpdate = (dataType, data) => {
    // ذخیره داده‌های فعلی قبل از ثبت نهایی
    const storageData = loadData()
    if (!storageData.currentShiftData) {
      storageData.currentShiftData = {}
    }
    storageData.currentShiftData[dataType] = data
    saveData(storageData)
  }

  // برای کارکنان: isEditable = false (فقط نمایش و ثبت فروش)
  return (
    <div className="daily-activities-page">
      <div className="page-content">
        <ShiftForm onShiftSaved={handleShiftSaved} />
        
        <div className="products-section">
          <ProductsList 
            isEditable={false} 
            onDataUpdate={handleDataUpdate}
          />
        </div>
        
        <div className="cash-counters-section">
          <CashCounter 
            type="start" 
            onDataUpdate={handleDataUpdate}
          />
          <CashCounter 
            type="end" 
            onDataUpdate={handleDataUpdate}
          />
        </div>

        <ShiftsList />
      </div>
    </div>
  )
}

export default DailyActivities

