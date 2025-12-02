import { Link } from 'react-router-dom';
import './ProductCard.css';

const ProductCard = ({ product }) => {
  const productImage = product.image || (product.images && product.images[0]);
  
  return (
    <Link to={`/products/${product.id}`} className="product-card">
      <div className="product-image">
        {productImage ? (
          <img src={productImage} alt={product.name} />
        ) : (
          <div className="product-image-placeholder">No Image</div>
        )}
      </div>
      <div className="product-info">
        <h3 className="product-name">{product.name}</h3>
        <p className="product-price">${product.price?.toFixed(2) || '0.00'}</p>
        {product.category && (
          <span className="product-category">{product.category}</span>
        )}
      </div>
    </Link>
  );
};

export default ProductCard;

