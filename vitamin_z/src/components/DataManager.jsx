import { useState } from 'react'
import '../styles/DataManager.css'
import { 
  exportToJSON, 
  importFromJSON, 
  loadData, 
  saveData,
  isFileSystemSupported,
  requestFileAccess,
  saveToJSONFile
} from '../utils/storage'

function DataManager({ onDataChange }) {
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('') // 'success' or 'error'
  const [isFileSystemMode, setIsFileSystemMode] = useState(false)

  const showMessage = (text, type) => {
    setMessage(text)
    setMessageType(type)
    setTimeout(() => {
      setMessage('')
      setMessageType('')
    }, 3000)
  }

  const handleExport = () => {
    try {
      const data = loadData()
      exportToJSON(data)
      showMessage('داده‌ها با موفقیت دانلود شدند', 'success')
    } catch (error) {
      showMessage('خطا در دانلود داده‌ها', 'error')
    }
  }

  const handleImport = async () => {
    try {
      const data = await importFromJSON()
      onDataChange(data)
      showMessage('داده‌ها با موفقیت بارگذاری شدند', 'success')
      // رفرش صفحه برای اعمال تغییرات
      setTimeout(() => {
        window.location.reload()
      }, 1000)
    } catch (error) {
      showMessage(error.message || 'خطا در بارگذاری داده‌ها', 'error')
    }
  }

  const handleEnableFileSystem = async () => {
    const success = await requestFileAccess()
    if (success) {
      setIsFileSystemMode(true)
      showMessage('دسترسی به فایل فعال شد. داده‌ها به صورت خودکار ذخیره می‌شوند.', 'success')
    } else {
      showMessage('نمی‌توان به فایل دسترسی پیدا کرد', 'error')
    }
  }

  const handleSaveToFile = async () => {
    try {
      const data = loadData()
      const success = await saveToJSONFile(data)
      if (success) {
        showMessage('داده‌ها در فایل ذخیره شدند', 'success')
      } else {
        showMessage('لطفاً ابتدا فایل را انتخاب کنید', 'error')
      }
    } catch (error) {
      showMessage('خطا در ذخیره فایل', 'error')
    }
  }

  const fileSystemSupported = isFileSystemSupported()

  return (
    <div className="data-manager">
      <h3 className="data-manager-title">مدیریت داده‌ها</h3>
      
      <div className="data-manager-info">
        <p className="info-text">
          💾 داده‌ها در مرورگر ذخیره می‌شوند. برای انتقال به لپتاپ دیگر:
        </p>
        <ol className="info-steps">
          <li>دکمه "دانلود فایل JSON" را بزنید</li>
          <li>فایل را در کنار فایل HTML قرار دهید</li>
          <li>در لپتاپ جدید، دکمه "بارگذاری فایل JSON" را بزنید</li>
        </ol>
      </div>

      <div className="data-manager-buttons">
        <button className="data-btn export-btn" onClick={handleExport}>
          📥 دانلود فایل JSON
        </button>
        
        <button className="data-btn import-btn" onClick={handleImport}>
          📤 بارگذاری فایل JSON
        </button>

        {fileSystemSupported && (
          <>
            {!isFileSystemMode ? (
              <button className="data-btn filesystem-btn" onClick={handleEnableFileSystem}>
                🔗 فعال‌سازی ذخیره خودکار در فایل
              </button>
            ) : (
              <button className="data-btn save-btn" onClick={handleSaveToFile}>
                💾 ذخیره در فایل
              </button>
            )}
          </>
        )}
      </div>

      {message && (
        <div className={`data-message ${messageType}`}>
          {message}
        </div>
      )}

      {!fileSystemSupported && (
        <div className="data-warning">
          ⚠️ مرورگر شما از ذخیره مستقیم در فایل پشتیبانی نمی‌کند. 
          از دکمه‌های Export/Import استفاده کنید.
        </div>
      )}
    </div>
  )
}

export default DataManager

