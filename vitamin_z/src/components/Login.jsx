import { useState } from 'react'
import '../styles/Login.css'
import { loadData, saveData } from '../utils/storage'

function Login({ onLogin, onSwitchToRegister }) {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    // دریافت داده‌ها از storage
    const data = loadData()
    const users = data.users || []
    
    // بررسی یوزرنیم و پسورد
    const user = users.find(
      u => u.username === username && u.password === password
    )

    if (user) {
      // ذخیره کاربر فعلی
      data.currentUser = user
      saveData(data)
      onLogin(user)
    } else {
      setError('یوزرنیم یا پسورد اشتباه است')
    }
  }

  return (
    <div className="login-container">
      <div className="login-box">
        <div className="login-header">
          <h1 className="login-title">🥤 ورود کارکنان</h1>
          <p className="login-subtitle">لطفاً یوزرنیم و پسورد خود را وارد کنید</p>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="username">یوزرنیم:</label>
            <input
              type="text"
              id="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="یوزرنیم خود را وارد کنید"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">پسورد:</label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="پسورد خود را وارد کنید"
              required
            />
          </div>

          <button type="submit" className="login-btn">
            ورود
          </button>
        </form>

        <div className="login-footer">
          <p>
            حساب کاربری ندارید؟{' '}
            <button className="link-btn" onClick={onSwitchToRegister}>
              ثبت نام کنید
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Login

