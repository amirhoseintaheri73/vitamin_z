import { useState, useEffect } from 'react'
import '../styles/ProductsList.css'
import { loadData, saveData } from '../utils/storage'

function ProductsList({ isEditable = false, onDataUpdate }) {
  const [products, setProducts] = useState([])

  // بارگذاری محصولات از storage
  useEffect(() => {
    const data = loadData()
    if (data.products && data.products.length > 0) {
      setProducts(data.products)
    } else {
      // محصولات پیش‌فرض
      const defaultProducts = [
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
      ]
      setProducts(defaultProducts)
      const dataToSave = loadData()
      dataToSave.products = defaultProducts
      saveData(dataToSave)
    }
  }, [])

  // ذخیره محصولات در storage
  const saveProducts = (newProducts) => {
    setProducts(newProducts)
    const data = loadData()
    data.products = newProducts
    saveData(data)
  }

  // لیست فروخته شده‌ها: حضوری و ولت
  const [soldItemsWalkIn, setSoldItemsWalkIn] = useState({}) // مشتری‌های حضوری
  const [soldItemsDelivery, setSoldItemsDelivery] = useState({}) // دلیوری ولت

  // بارگذاری داده‌های فروش از storage
  useEffect(() => {
    const data = loadData()
    const currentData = data.currentShiftData || {}
    if (currentData.soldItemsWalkIn) {
      setSoldItemsWalkIn(currentData.soldItemsWalkIn)
    }
    if (currentData.soldItemsDelivery) {
      setSoldItemsDelivery(currentData.soldItemsDelivery)
    }
  }, [])

  // ذخیره فروش در storage
  const saveSoldItems = (walkIn, delivery) => {
    setSoldItemsWalkIn(walkIn)
    setSoldItemsDelivery(delivery)
    const data = loadData()
    if (!data.currentShiftData) {
      data.currentShiftData = {}
    }
    data.currentShiftData.soldItemsWalkIn = walkIn
    data.currentShiftData.soldItemsDelivery = delivery
    saveData(data)
    if (onDataUpdate) {
      onDataUpdate('soldItemsWalkIn', walkIn)
      onDataUpdate('soldItemsDelivery', delivery)
    }
  }

  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    image: null
  })

  const [showAddForm, setShowAddForm] = useState(false)

  const handleAddProduct = () => {
    if (newProduct.name.trim() && newProduct.price) {
      const product = {
        id: Date.now(),
        name: newProduct.name,
        price: parseInt(newProduct.price),
        image: newProduct.image
      }
      const newProducts = [...products, product]
      saveProducts(newProducts)
      setNewProduct({ name: '', price: '', image: null })
      setShowAddForm(false)
    }
  }

  const handleDeleteProduct = (id) => {
    const newProducts = products.filter(product => product.id !== id)
    saveProducts(newProducts)
    // حذف از لیست فروخته شده‌ها هم
    const newWalkIn = { ...soldItemsWalkIn }
    const newDelivery = { ...soldItemsDelivery }
    delete newWalkIn[id]
    delete newDelivery[id]
    saveSoldItems(newWalkIn, newDelivery)
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setNewProduct({ ...newProduct, image: reader.result })
      }
      reader.readAsDataURL(file)
    }
  }

  // اضافه کردن به لیست حضوری
  const handleAddToWalkIn = (productId) => {
    const newWalkIn = {
      ...soldItemsWalkIn,
      [productId]: (soldItemsWalkIn[productId] || 0) + 1
    }
    saveSoldItems(newWalkIn, soldItemsDelivery)
  }

  // اضافه کردن به لیست ولت
  const handleAddToDelivery = (productId) => {
    const newDelivery = {
      ...soldItemsDelivery,
      [productId]: (soldItemsDelivery[productId] || 0) + 1
    }
    saveSoldItems(soldItemsWalkIn, newDelivery)
  }

  // کاهش از لیست حضوری
  const handleRemoveFromWalkIn = (productId) => {
    const currentQuantity = soldItemsWalkIn[productId] || 0
    let newWalkIn
    if (currentQuantity <= 1) {
      newWalkIn = { ...soldItemsWalkIn }
      delete newWalkIn[productId]
    } else {
      newWalkIn = {
        ...soldItemsWalkIn,
        [productId]: currentQuantity - 1
      }
    }
    saveSoldItems(newWalkIn, soldItemsDelivery)
  }

  // کاهش از لیست ولت
  const handleRemoveFromDelivery = (productId) => {
    const currentQuantity = soldItemsDelivery[productId] || 0
    let newDelivery
    if (currentQuantity <= 1) {
      newDelivery = { ...soldItemsDelivery }
      delete newDelivery[productId]
    } else {
      newDelivery = {
        ...soldItemsDelivery,
        [productId]: currentQuantity - 1
      }
    }
    saveSoldItems(soldItemsWalkIn, newDelivery)
  }

  // تبدیل soldItems به آرایه برای نمایش در لیست
  const getSoldItemsList = (soldItems) => {
    return Object.entries(soldItems)
      .map(([productId, quantity]) => {
        const product = products.find(p => p.id === parseInt(productId))
        if (!product) return null
        return {
          ...product,
          quantity,
          total: product.price * quantity
        }
      })
      .filter(item => item !== null)
  }

  // محاسبه مجموع برای هر لیست
  const getListTotal = (soldItems) => {
    return Object.entries(soldItems).reduce((sum, [productId, quantity]) => {
      const product = products.find(p => p.id === parseInt(productId))
      return sum + (product ? product.price * quantity : 0)
    }, 0)
  }

  // محاسبه تعداد کل برای هر لیست
  const getListCount = (soldItems) => {
    return Object.values(soldItems).reduce((sum, qty) => sum + qty, 0)
  }

  // محاسبه مجموع کل (حضوری + ولت)
  const getTotalRevenue = () => {
    return getListTotal(soldItemsWalkIn) + getListTotal(soldItemsDelivery)
  }

  const getTotalCount = () => {
    return getListCount(soldItemsWalkIn) + getListCount(soldItemsDelivery)
  }

  // محاسبه لیست مجموع (ترکیب حضوری و ولت)
  const getCombinedList = () => {
    const combined = {}
    
    // اضافه کردن آیتم‌های حضوری
    Object.entries(soldItemsWalkIn).forEach(([productId, quantity]) => {
      combined[productId] = (combined[productId] || 0) + quantity
    })
    
    // اضافه کردن آیتم‌های ولت
    Object.entries(soldItemsDelivery).forEach(([productId, quantity]) => {
      combined[productId] = (combined[productId] || 0) + quantity
    })
    
    return getSoldItemsList(combined)
  }

  const walkInList = getSoldItemsList(soldItemsWalkIn)
  const deliveryList = getSoldItemsList(soldItemsDelivery)
  const combinedList = getCombinedList()

  return (
    <div className="products-list-container">
      <div className="products-header">
        <div>
          <h2 className="section-title">محصولات</h2>
          {!isEditable && (
            <div className="sales-summary">
              <span className="summary-item">
                <span className="summary-label">تعداد کل:</span>
                <span className="summary-value">{getTotalCount()}</span>
              </span>
              <span className="summary-item">
                <span className="summary-label">درآمد کل:</span>
                <span className="summary-value revenue">{getTotalRevenue().toLocaleString()} فورینت</span>
              </span>
            </div>
          )}
        </div>
        {isEditable && (
          <button 
            className="add-product-btn"
            onClick={() => setShowAddForm(!showAddForm)}
          >
            {showAddForm ? '✕ لغو' : '+ افزودن محصول'}
          </button>
        )}
      </div>

      {isEditable && showAddForm && (
        <div className="add-product-form">
          <div className="form-group">
            <label>نام محصول:</label>
            <input
              type="text"
              value={newProduct.name}
              onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
              placeholder="مثلاً: آب پرتقال"
            />
          </div>
          <div className="form-group">
            <label>قیمت (فورینت):</label>
            <input
              type="number"
              value={newProduct.price}
              onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
              placeholder="مثلاً: 450"
            />
          </div>
          <div className="form-group">
            <label>عکس محصول (اختیاری):</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleImageChange}
            />
            {newProduct.image && (
              <div className="image-preview">
                <img src={newProduct.image} alt="Preview" />
              </div>
            )}
          </div>
          <button className="submit-btn" onClick={handleAddProduct}>
            افزودن
          </button>
        </div>
      )}

      <div className="products-grid">
        {products.length === 0 ? (
          <div className="empty-state">
            <p>هنوز محصولی اضافه نشده است</p>
          </div>
        ) : (
          products.map((product) => {
            const walkInQuantity = soldItemsWalkIn[product.id] || 0
            const deliveryQuantity = soldItemsDelivery[product.id] || 0
            
            return (
              <div key={product.id} className="product-card">
                {isEditable && (
                  <button
                    className="delete-product-btn"
                    onClick={() => handleDeleteProduct(product.id)}
                    title="حذف محصول"
                  >
                    🗑️
                  </button>
                )}
                
                <div className="product-image-container">
                  {product.image ? (
                    <img src={product.image} alt={product.name} className="product-image" />
                  ) : (
                    <div className="product-image-placeholder">
                      <span className="placeholder-icon">🍹</span>
                      <span className="placeholder-text">بدون عکس</span>
                    </div>
                  )}
                </div>

                <div className="product-info">
                  <h3 className="product-name">{product.name}</h3>
                  <p className="product-price">{product.price.toLocaleString()} فورینت</p>
                  
                  {!isEditable && (
                    <div className="product-action-buttons">
                      <button
                        className="action-btn walk-in-btn"
                        onClick={() => handleAddToWalkIn(product.id)}
                      >
                        🏪 حضوری
                      </button>
                      <button
                        className="action-btn delivery-btn"
                        onClick={() => handleAddToDelivery(product.id)}
                      >
                        🚚 ولت
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* لیست‌های فروخته شده */}
      {!isEditable && (walkInList.length > 0 || deliveryList.length > 0) && (
        <div className="sold-items-sections">
          {/* لیست حضوری */}
          {walkInList.length > 0 && (
            <div className="sold-items-section">
              <div className="sold-section-header">
                <h3 className="sold-items-title">مشتری‌های حضوری</h3>
                <div className="section-total">
                  <span>مجموع: {getListTotal(soldItemsWalkIn).toLocaleString()} فورینت</span>
                </div>
              </div>
              <div className="sold-items-list">
                {walkInList.map((item) => (
                  <div key={item.id} className="sold-item-row">
                    <div className="sold-item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <div className="sold-item-placeholder">🍹</div>
                      )}
                    </div>
                    <div className="sold-item-info">
                      <span className="sold-item-name">{item.name}</span>
                      <span className="sold-item-details">
                        {item.quantity} × {item.price.toLocaleString()} فورینت
                      </span>
                    </div>
                    <div className="sold-item-actions">
                      <span className="sold-item-total">{item.total.toLocaleString()} فورینت</span>
                      <button
                        className="remove-sold-item-btn"
                        onClick={() => handleRemoveFromWalkIn(item.id)}
                        title="حذف از لیست"
                      >
                        −
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* لیست ولت */}
          {deliveryList.length > 0 && (
            <div className="sold-items-section">
              <div className="sold-section-header">
                <h3 className="sold-items-title">دلیوری ولت</h3>
                <div className="section-total">
                  <span>مجموع: {getListTotal(soldItemsDelivery).toLocaleString()} فورینت</span>
                </div>
              </div>
              <div className="sold-items-list">
                {deliveryList.map((item) => (
                  <div key={item.id} className="sold-item-row">
                    <div className="sold-item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <div className="sold-item-placeholder">🍹</div>
                      )}
                    </div>
                    <div className="sold-item-info">
                      <span className="sold-item-name">{item.name}</span>
                      <span className="sold-item-details">
                        {item.quantity} × {item.price.toLocaleString()} فورینت
                      </span>
                    </div>
                    <div className="sold-item-actions">
                      <span className="sold-item-total">{item.total.toLocaleString()} فورینت</span>
                      <button
                        className="remove-sold-item-btn"
                        onClick={() => handleRemoveFromDelivery(item.id)}
                        title="حذف از لیست"
                      >
                        −
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* لیست مجموع */}
          {combinedList.length > 0 && (
            <div className="sold-items-section combined-section">
              <div className="sold-section-header">
                <h3 className="sold-items-title">مجموع کل</h3>
                <div className="section-total">
                  <span>مجموع: {getTotalRevenue().toLocaleString()} فورینت</span>
                </div>
              </div>
              <div className="sold-items-list">
                {combinedList.map((item) => (
                  <div key={item.id} className="sold-item-row">
                    <div className="sold-item-image">
                      {item.image ? (
                        <img src={item.image} alt={item.name} />
                      ) : (
                        <div className="sold-item-placeholder">🍹</div>
                      )}
                    </div>
                    <div className="sold-item-info">
                      <span className="sold-item-name">{item.name}</span>
                      <span className="sold-item-details">
                        {item.quantity} × {item.price.toLocaleString()} فورینت
                      </span>
                    </div>
                    <div className="sold-item-actions">
                      <span className="sold-item-total">{item.total.toLocaleString()} فورینت</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default ProductsList
