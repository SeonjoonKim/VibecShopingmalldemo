import { Link } from 'react-router-dom'

const formatPrice = (price) => `${price.toLocaleString('ko-KR')}원`

function StockStatus({ stock }) {
  if (stock === 'plenty') {
    return <span className="stock-status stock-plenty">재고 충분</span>
  }

  return <span className="stock-status stock-low">재고 {stock}개</span>
}

function ProductCard({ product }) {
  return (
    <Link to={`/products/${product.id}`} className="product-card">
      <div className="product-image-wrap">
        {product.sale && <span className="sale-badge">SALE</span>}
        <img src={product.image} alt={product.name} loading="lazy" />
      </div>
      <div className="product-info">
        <p className="product-brand">{product.brand}</p>
        <h3 className="product-name">{product.name}</h3>
        <div className="product-price-row">
          <span className="product-price">{formatPrice(product.price)}</span>
          {product.originalPrice && (
            <span className="product-original-price">{formatPrice(product.originalPrice)}</span>
          )}
        </div>
        <div className="product-meta">
          <StockStatus stock={product.stock} />
          <span className="product-category">{product.category}</span>
        </div>
      </div>
    </Link>
  )
}

export default ProductCard
