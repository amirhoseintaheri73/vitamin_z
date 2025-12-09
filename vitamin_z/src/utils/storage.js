// سیستم ذخیره‌سازی با فایل JSON و localStorage

const STORAGE_KEY = 'vitamin_z_data'
const JSON_FILE_NAME = 'vitamin_z_data.json'

// بارگذاری داده‌ها از localStorage
export const loadFromLocalStorage = () => {
  try {
    const data = localStorage.getItem(STORAGE_KEY)
    return data ? JSON.parse(data) : null
  } catch (error) {
    console.error('Error loading from localStorage:', error)
    return null
  }
}

// ذخیره در localStorage
export const saveToLocalStorage = (data) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('Error saving to localStorage:', error)
    return false
  }
}

// ساختار داده‌های پیش‌فرض
export const getDefaultData = () => ({
  users: [],
  currentUser: null,
  products: [
    {
      id: 1,
      name: 'آب پرتقال',
      price: 450,
      image: null
    },
    {
      id: 2,
      name: 'آب سیب',
      price: 360,
      image: null
    },
    {
      id: 3,
      name: 'آب هویج',
      price: 540,
      image: null
    }
  ],
  activities: [], // فعالیت‌های روزانه
  shifts: [], // شیفت‌های ثبت شده
  currentShiftData: null // داده‌های شیفت فعلی (قبل از ثبت نهایی)
})

// بارگذاری داده‌ها (اول localStorage، اگر نبود پیش‌فرض)
export const loadData = () => {
  const localData = loadFromLocalStorage()
  if (localData) {
    return localData
  }
  return getDefaultData()
}

// ذخیره داده‌ها
export const saveData = (data) => {
  // ذخیره در localStorage
  saveToLocalStorage(data)
  
  // تلاش برای ذخیره در فایل JSON (اگر File System Access API در دسترس باشد)
  saveToJSONFile(data)
}

// ذخیره در فایل JSON با File System Access API
let fileHandle = null

export const requestFileAccess = async () => {
  try {
    if ('showOpenFilePicker' in window) {
      const [handle] = await window.showOpenFilePicker({
        types: [{
          description: 'JSON Files',
          accept: { 'application/json': ['.json'] }
        }],
        suggestedName: JSON_FILE_NAME,
        multiple: false
      })
      fileHandle = handle
      return true
    }
    return false
  } catch (error) {
    console.error('Error requesting file access:', error)
    return false
  }
}

export const saveToJSONFile = async (data) => {
  if (!fileHandle) {
    // اگر فایل انتخاب نشده، سعی می‌کنیم یک فایل جدید بسازیم
    try {
      if ('showSaveFilePicker' in window) {
        fileHandle = await window.showSaveFilePicker({
          types: [{
            description: 'JSON Files',
            accept: { 'application/json': ['.json'] }
          }],
          suggestedName: JSON_FILE_NAME
        })
      } else {
        return false
      }
    } catch (error) {
      // کاربر فایل را انتخاب نکرد
      return false
    }
  }

  try {
    const writable = await fileHandle.createWritable()
    await writable.write(JSON.stringify(data, null, 2))
    await writable.close()
    return true
  } catch (error) {
    console.error('Error saving to file:', error)
    return false
  }
}

// خواندن از فایل JSON
export const loadFromJSONFile = async () => {
  try {
    if ('showOpenFilePicker' in window) {
      const [handle] = await window.showOpenFilePicker({
        types: [{
          description: 'JSON Files',
          accept: { 'application/json': ['.json'] }
        }],
        multiple: false
      })
      
      const file = await handle.getFile()
      const text = await file.text()
      const data = JSON.parse(text)
      
      // ذخیره handle برای استفاده بعدی
      fileHandle = handle
      
      // ذخیره در localStorage هم
      saveToLocalStorage(data)
      
      return data
    }
    return null
  } catch (error) {
    console.error('Error loading from file:', error)
    return null
  }
}

// Export داده‌ها به فایل JSON (دانلود)
export const exportToJSON = (data) => {
  const jsonString = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonString], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = JSON_FILE_NAME
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

// Import داده‌ها از فایل JSON (آپلود)
export const importFromJSON = () => {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = 'application/json'
    input.onchange = (e) => {
      const file = e.target.files[0]
      if (file) {
        const reader = new FileReader()
        reader.onload = (event) => {
          try {
            const data = JSON.parse(event.target.result)
            saveToLocalStorage(data)
            resolve(data)
          } catch (error) {
            reject(new Error('فایل JSON معتبر نیست'))
          }
        }
        reader.onerror = () => reject(new Error('خطا در خواندن فایل'))
        reader.readAsText(file)
      } else {
        reject(new Error('فایلی انتخاب نشد'))
      }
    }
    input.click()
  })
}

// بررسی اینکه آیا File System Access API پشتیبانی می‌شود
export const isFileSystemSupported = () => {
  return 'showOpenFilePicker' in window && 'showSaveFilePicker' in window
}

