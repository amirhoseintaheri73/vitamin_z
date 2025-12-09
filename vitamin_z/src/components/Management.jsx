import '../styles/Management.css'
import ProductsList from './ProductsList'

function Management() {
  // برای مدیر: isEditable = true (می‌تواند محصولات را اضافه/حذف کند)
  return (
    <div className="management-page">
      <div className="page-content">
        <ProductsList isEditable={true} />
      </div>
    </div>
  )
}

export default Management



