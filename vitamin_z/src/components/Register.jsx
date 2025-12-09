import { useState } from 'react'
import '../styles/Register.css'
import { loadData, saveData } from '../utils/storage'

function Register({ onRegister, onSwitchToLogin }) {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    phone: '',
    username: '',
    password: '',
    confirmPassword: ''
  })
  const [error, setError] = useState('')

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
    setError('')
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    // اعتبارسنجی
    if (!formData.firstName || !formData.lastName || !formData.phone || !formData.username || !formData.password) {
      setError('لطفاً تمام فیلدها را پر کنید')
      return
    }

    if (formData.password !== formData.confirmPassword) {
      setError('پسورد و تکرار پسورد یکسان نیستند')
      return
    }

    if (formData.password.length < 4) {
      setError('پسورد باید حداقل 4 کاراکتر باشد')
      return
    }

    // دریافت داده‌ها از storage
    const data = loadData()
    const users = data.users || []
    
    // بررسی اینکه یوزرنیم تکراری نباشد
    const existingUser = users.find(u => u.username === formData.username)
    
    if (existingUser) {
      setError('این یوزرنیم قبلاً استفاده شده است')
      return
    }

    // ایجاد کاربر جدید
    const newUser = {
      id: Date.now(),
      firstName: formData.firstName,
      lastName: formData.lastName,
      phone: formData.phone,
      username: formData.username,
      password: formData.password
    }

    // ذخیره کاربر
    data.users = [...users, newUser]
    data.currentUser = newUser
    saveData(data)
    
    onRegister(newUser)
  }

  return (
    <div className="register-container">
      <div className="register-box">
        <div className="register-header">
          <h1 className="register-title">📝 ثبت نام کارکن جدید</h1>
          <p className="register-subtitle">لطفاً اطلاعات خود را وارد کنید</p>
        </div>

        <form onSubmit={handleSubmit} className="register-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="firstName">نام:</label>
              <input
                type="text"
                id="firstName"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="نام"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="lastName">فامیل:</label>
              <input
                type="text"
                id="lastName"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="فامیل"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="phone">شماره تلفن:</label>
            <input
              type="tel"
              id="phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              placeholder="مثلاً: 09123456789"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="username">یوزرنیم:</label>
            <input
              type="text"
              id="username"
              name="username"
              value={formData.username}
              onChange={handleChange}
              placeholder="یوزرنیم دلخواه"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="password">پسورد:</label>
              <input
                type="password"
                id="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="حداقل 4 کاراکتر"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">تکرار پسورد:</label>
              <input
                type="password"
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                placeholder="تکرار پسورد"
                required
              />
            </div>
          </div>

          <button type="submit" className="register-btn">
            ثبت نام و ورود
          </button>
        </form>

        <div className="register-footer">
          <p>
            قبلاً ثبت نام کرده‌اید؟{' '}
            <button className="link-btn" onClick={onSwitchToLogin}>
              وارد شوید
            </button>
          </p>
        </div>
      </div>
    </div>
  )
}

export default Register

