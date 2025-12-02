import { createContext, useContext, useState, useEffect } from 'react';
import { useAuth } from './AuthContext';
import { getCart, addToCart as addToCartAPI, updateCartItem as updateCartItemAPI, removeFromCart as removeFromCartAPI } from '../services/api';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const { isAuthenticated } = useAuth();

  // Load cart from localStorage for non-authenticated users
  useEffect(() => {
    if (!isAuthenticated) {
      const localCart = localStorage.getItem('localCart');
      if (localCart) {
        setCartItems(JSON.parse(localCart));
      }
    }
  }, [isAuthenticated]);

  // Fetch cart from API when authenticated
  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    } else {
      // Clear API cart when logged out
      setCartItems([]);
    }
  }, [isAuthenticated]);

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await getCart();
      if (response.data.success) {
        setCartItems(response.data.data.items || []);
      }
    } catch (error) {
      console.error('Error fetching cart:', error);
      setCartItems([]);
    } finally {
      setLoading(false);
    }
  };

  const addToCart = async (productId, quantity = 1) => {
    try {
      if (isAuthenticated) {
        await addToCartAPI(productId, quantity);
        await fetchCart();
      } else {
        // Local cart for non-authenticated users
        const localCart = JSON.parse(localStorage.getItem('localCart') || '[]');
        const existingItem = localCart.find(item => item.productId === productId);
        
        if (existingItem) {
          existingItem.quantity += quantity;
        } else {
          localCart.push({ productId, quantity });
        }
        
        localStorage.setItem('localCart', JSON.stringify(localCart));
        setCartItems(localCart);
      }
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw error;
    }
  };

  const updateCartItem = async (productId, quantity) => {
    try {
      if (isAuthenticated) {
        await updateCartItemAPI(productId, quantity);
        await fetchCart();
      } else {
        // Local cart update
        const localCart = JSON.parse(localStorage.getItem('localCart') || '[]');
        const item = localCart.find(item => item.productId === productId);
        if (item) {
          item.quantity = quantity;
          localStorage.setItem('localCart', JSON.stringify(localCart));
          setCartItems(localCart);
        }
      }
    } catch (error) {
      console.error('Error updating cart:', error);
      throw error;
    }
  };

  const removeFromCart = async (productId) => {
    try {
      if (isAuthenticated) {
        await removeFromCartAPI(productId);
        await fetchCart();
      } else {
        // Local cart removal
        const localCart = JSON.parse(localStorage.getItem('localCart') || '[]');
        const filtered = localCart.filter(item => item.productId !== productId);
        localStorage.setItem('localCart', JSON.stringify(filtered));
        setCartItems(filtered);
      }
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw error;
    }
  };

  const getCartItemsCount = () => {
    return cartItems.reduce((total, item) => total + (item.quantity || 0), 0);
  };

  const value = {
    cartItems,
    addToCart,
    updateCartItem,
    removeFromCart,
    fetchCart,
    getCartItemsCount,
    loading
  };

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};

