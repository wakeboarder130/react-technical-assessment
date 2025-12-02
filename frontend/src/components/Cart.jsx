import { useEffect, useState } from 'react';
import { useCart } from '../context/CartContext';
import { getProduct } from '../services/api';
import './Cart.css';

const Cart = () => {
  const { cartItems, updateCartItem, removeFromCart, loading } = useCart();
  const [products, setProducts] = useState({});
  const [loadingProducts, setLoadingProducts] = useState(true);

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        // If cart items already have product data (from API), use it
        // Otherwise fetch product details
        const productsMap = {};
        
        for (const item of cartItems) {
          const productId = item.productId || item.product?.id;
          if (item.product) {
            // Product data already included from API
            productsMap[productId] = item.product;
          } else {
            // Need to fetch product data
            try {
              const response = await getProduct(productId);
              if (response.data.success) {
                productsMap[productId] = response.data.data.product;
              }
            } catch (error) {
              console.error(`Error fetching product ${productId}:`, error);
            }
          }
        }
        
        setProducts(productsMap);
      } catch (error) {
        console.error('Error fetching products:', error);
      } finally {
        setLoadingProducts(false);
      }
    };

    if (cartItems.length > 0) {
      fetchProducts();
    } else {
      setLoadingProducts(false);
    }
  }, [cartItems]);

  const handleQuantityChange = (productId, newQuantity) => {
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      updateCartItem(productId, newQuantity);
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((total, item) => {
      const productId = item.productId || item.product?.id;
      const product = products[productId];
      if (product) {
        return total + (product.price * (item.quantity || 1));
      }
      return total;
    }, 0);
  };

  if (loading || loadingProducts) {
    return <div className="cart-container">Loading cart...</div>;
  }

  if (cartItems.length === 0) {
    return (
      <div className="cart-container">
        <h1>Shopping Cart</h1>
        <p className="empty-cart">Your cart is empty</p>
      </div>
    );
  }

  return (
    <div className="cart-container">
      <h1>Shopping Cart</h1>
      <div className="cart-items">
        {cartItems.map((item) => {
          const productId = item.productId || item.product?.id;
          const product = products[productId];
          if (!product) return null;

          const productImage = product.image || (product.images && product.images[0]);

          return (
            <div key={item.id || productId} className="cart-item">
              <div className="cart-item-image">
                {productImage ? (
                  <img src={productImage} alt={product.name} />
                ) : (
                  <div className="image-placeholder">No Image</div>
                )}
              </div>
              <div className="cart-item-info">
                <h3>{product.name}</h3>
                <p className="cart-item-price">${product.price.toFixed(2)}</p>
              </div>
              <div className="cart-item-controls">
                <button
                  onClick={() => handleQuantityChange(productId, (item.quantity || 1) - 1)}
                  className="quantity-button"
                >
                  -
                </button>
                <span className="quantity">{item.quantity || 1}</span>
                <button
                  onClick={() => handleQuantityChange(productId, (item.quantity || 1) + 1)}
                  className="quantity-button"
                >
                  +
                </button>
                <button
                  onClick={() => removeFromCart(productId)}
                  className="remove-button"
                >
                  Remove
                </button>
              </div>
              <div className="cart-item-total">
                ${((product.price * (item.quantity || 1)).toFixed(2))}
              </div>
            </div>
          );
        })}
      </div>
      <div className="cart-summary">
        <div className="cart-total">
          <strong>Total: ${calculateTotal().toFixed(2)}</strong>
        </div>
      </div>
    </div>
  );
};

export default Cart;

