import React, { useState, useMemo, useEffect } from 'react';
import PromoBar from './components/PromoBar';
import Navbar from './components/Navbar';
import CategorySelector from './components/CategorySelector';
import ProductList from './components/ProductList';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import LoginModal from './components/LoginModal';
import { useAuth } from './context/AuthContext';
import PaymentModal from './components/PaymentModal';

// App es el componente principal de la aplicacion y controla todo lo de la pagina principal
// productos, carrito, categoria, busqueda y concecta con el backend 
export default function App() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeCategory, setActiveCategory] = useState('Todas');
  const [cart, setCart] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  const { token, user } = useAuth();

  useEffect(() => {
    fetch('http://localhost:3000/api/products')
      .then(res => {
        if (!res.ok) throw new Error('Error al obtener productos');
        return res.json();
      })
      .then(data => {
        setProducts(data);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = activeCategory === 'Todas' || p.category === activeCategory;
      const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, products]);

  const addToCart = (product: any) => {
    setCart(prev => {
      const existing = prev.find(item => item._id === product._id);
      if (existing) {
        return prev.map(item => item._id === product._id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (id: string) => {
    setCart(prev => prev.filter(item => item._id !== id));
  };

  const updateQuantity = (id: string, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item._id === id) {
        const newQty = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckoutClick = () => {
    if (cart.length === 0) {
      alert('Tu carrito está vacío.');
      return;
    }

    if (!token || !user) {
      setIsLoginModalOpen(true);
      alert('Debes iniciar sesión como cliente para realizar una compra.');
      return;
    }

    setIsPaymentModalOpen(true);
  };

  const handlePayment = async (cardData: {
    cardNumber: string;
    cardHolder: string;
    expMonth: string;
    expYear: string;
    cvv: string;
  }) => {
    if (cart.length === 0) {
      throw new Error('Tu carrito está vacío.');
    }

    if (!token || !user) {
      setIsLoginModalOpen(true);
      throw new Error('Debes iniciar sesión como cliente para realizar una compra.');
    }

    try {
      const items = cart.map((item) => ({
        productId: item._id,
        quantity: item.quantity,
      }));

      const res = await fetch('http://localhost:3000/api/sales', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          items,
          paymentMethod: 'fake_gateway',
          cardNumber: cardData.cardNumber,
          cardHolder: cardData.cardHolder,
          expMonth: cardData.expMonth,
          expYear: cardData.expYear,
          cvv: cardData.cvv,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'No se pudo procesar la compra.');
      }

      alert('Compra realizada con éxito. Código de pago: ' + (data.paymentReference || 'N/A'));
      setCart([]);
      setIsCartOpen(false);
      setIsPaymentModalOpen(false);
      // Refrescar productos para ver stock actualizado
      setLoading(true);
      fetch('http://localhost:3000/api/products')
        .then(res => {
          if (!res.ok) throw new Error('Error al obtener productos');
          return res.json();
        })
        .then(data => {
          setProducts(data);
          setLoading(false);
        })
        .catch(err => {
          setError(err.message);
          setLoading(false);
        });
    } catch (err: any) {
      alert(err.message || 'Ocurrió un error al procesar la compra.');
      throw err;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-black font-sans">
      <PromoBar />

      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        cartCount={cartCount}
        setIsCartOpen={setIsCartOpen}
        setIsLoginModalOpen={setIsLoginModalOpen}
      />

      <CategorySelector
        activeCategory={activeCategory}
        setActiveCategory={setActiveCategory}
      />

      <ProductList
        activeCategory={activeCategory}
        loading={loading}
        error={error}
        filteredProducts={filteredProducts}
        addToCart={addToCart}
      />

      <Footer />

      <CartDrawer
        isCartOpen={isCartOpen}
        setIsCartOpen={setIsCartOpen}
        cart={cart}
        updateQuantity={updateQuantity}
        removeFromCart={removeFromCart}
        cartTotal={cartTotal}
        onCheckout={handleCheckoutClick}
      />

      <LoginModal
        isLoginModalOpen={isLoginModalOpen}
        setIsLoginModalOpen={setIsLoginModalOpen}
      />

      <PaymentModal
        isOpen={isPaymentModalOpen}
        total={cartTotal}
        onClose={() => setIsPaymentModalOpen(false)}
        onPay={handlePayment}
      />
    </div>
  );
}
