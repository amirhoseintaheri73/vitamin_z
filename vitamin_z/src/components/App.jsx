import { useState, useEffect } from 'react'
import '../styles/App.css'
import DailyActivities from './DailyActivities'
import Management from './Management'
import Login from './Login'
import Register from './Register'
import DataManager from './DataManager'
import { loadData, saveData } from '../utils/storage'

function App() {
  const [currentPage, setCurrentPage] = useState('home')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [currentUser, setCurrentUser] = useState(null)
  const [authPage, setAuthPage] = useState('login') // 'login' or 'register'

  // بررسی اینکه آیا کاربر قبلاً لاگین کرده است
  useEffect(() => {
    const data = loadData()
    if (data.currentUser) {
      setCurrentUser(data.currentUser)
      setIsAuthenticated(true)
      // اگر کاربر لاگین کرده، مستقیم به صفحه کارکنان برود
      setCurrentPage('daily-activities')
    }
  }, [])

  const handleLogin = (user) => {
    const data = loadData()
    data.currentUser = user
    saveData(data)
    setCurrentUser(user)
    setIsAuthenticated(true)
    setCurrentPage('daily-activities')
  }

  const handleRegister = (user) => {
    const data = loadData()
    data.currentUser = user
    saveData(data)
    setCurrentUser(user)
    setIsAuthenticated(true)
    setCurrentPage('daily-activities')
  }

  const handleLogout = () => {
    const data = loadData()
    data.currentUser = null
    saveData(data)
    setCurrentUser(null)
    setIsAuthenticated(false)
    setCurrentPage('home')
    setAuthPage('login')
  }

  const handleDataChange = (newData) => {
    saveData(newData)
    // رفرش داده‌ها
    const data = loadData()
    if (data.currentUser) {
      setCurrentUser(data.currentUser)
    }
  }

  // اگر کاربر لاگین نکرده، صفحه لاگین/ثبت نام را نشان بده
  if (!isAuthenticated) {
    if (authPage === 'login') {
      return (
        <Login
          onLogin={handleLogin}
          onSwitchToRegister={() => setAuthPage('register')}
        />
      )
    } else {
      return (
        <Register
          onRegister={handleRegister}
          onSwitchToLogin={() => setAuthPage('login')}
        />
      )
    }
  }

  const sections = [
    {
      id: 'daily-activities',
      title: 'ثبت فعالیت‌های روزانه',
      icon: '📝',
      description: 'ثبت و مدیریت فعالیت‌های روزانه کارکنان',
      color: '#FF6B6B',
      gradient: 'linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%)'
    },
    {
      id: 'management',
      title: 'مدیریت',
      icon: '📊',
      description: 'مدیریت فروش و موجودی',
      color: '#4ECDC4',
      gradient: 'linear-gradient(135deg, #4ECDC4 0%, #6EDDD6 100%)'
    },
    {
      id: 'recipes',
      title: 'دستور تهیه محصولات',
      icon: '🍹',
      description: 'دستورات و فرمول‌های آبمیوه',
      color: '#FFA07A',
      gradient: 'linear-gradient(135deg, #FFA07A 0%, #FFB896 100%)'
    }
  ]

  const handleSectionClick = (sectionId) => {
    setCurrentPage(sectionId)
  }

  const handleBackToHome = () => {
    setCurrentPage('home')
  }

  // نمایش صفحه اصلی
  if (currentPage === 'home') {
    return (
      <div className="app-container">
        <header className="app-header">
          <div className="header-content">
            <h1 className="app-title">
              <span className="title-icon">🥤</span>
              سیستم مدیریت آبمیوه‌فروشی
            </h1>
            <p className="app-subtitle">به پنل مدیریت خوش آمدید</p>
          </div>
        </header>

        <main className="main-content">
          <div className="dashboard-grid">
            {sections.map((section) => (
              <div
                key={section.id}
                className="dashboard-card"
                onClick={() => handleSectionClick(section.id)}
                style={{ '--card-gradient': section.gradient }}
              >
                <div className="card-icon">{section.icon}</div>
                <h2 className="card-title">{section.title}</h2>
                <p className="card-description">{section.description}</p>
                <div className="card-arrow">→</div>
              </div>
            ))}
          </div>
        </main>
      </div>
    )
  }

  // نمایش صفحات دیگر
  if (currentPage === 'daily-activities') {
    return (
      <div className="app-container">
        <header className="app-header">
          <div className="header-content">
            <button className="back-button" onClick={handleBackToHome}>
              ← بازگشت
            </button>
            <div className="header-center">
              <h1 className="app-title">
                <span className="title-icon">📝</span>
                ثبت فعالیت‌های روزانه
              </h1>
              {currentUser && (
                <p className="user-info">
                  خوش آمدید {currentUser.firstName} {currentUser.lastName}
                </p>
              )}
            </div>
            <button className="logout-button" onClick={handleLogout}>
              خروج
            </button>
          </div>
        </header>
        <div className="daily-activities-wrapper">
          <DataManager onDataChange={handleDataChange} />
          <DailyActivities />
        </div>
      </div>
    )
  }

  if (currentPage === 'management') {
    return (
      <div className="app-container">
        <header className="app-header">
          <div className="header-content">
            <button className="back-button" onClick={handleBackToHome}>
              ← بازگشت به صفحه اصلی
            </button>
            <h1 className="app-title">
              <span className="title-icon">📊</span>
              مدیریت محصولات
            </h1>
            <p className="app-subtitle">در این بخش می‌توانید محصولات را اضافه یا حذف کنید</p>
          </div>
        </header>
        <Management />
      </div>
    )
  }

  return null
}

export default App
