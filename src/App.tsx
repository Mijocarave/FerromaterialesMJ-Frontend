import { useState, useMemo, useEffect } from 'react';
import PromoBar from './components/PromoBar';
import Navbar from './components/Navbar';
import CategorySelector from './components/CategorySelector';
import ProductList from './components/ProductList';
import Footer from './components/Footer';
import CartDrawer from './components/CartDrawer';
import LoginModal from './components/LoginModal';
import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import PaymentModal from './components/PaymentModal';
import PaymentSuccessModal from './components/PaymentSuccessModal';
import { API_URL } from './config';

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
  const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
  const [lastPaymentRef, setLastPaymentRef] = useState('');
  const [lastPaymentTotal, setLastPaymentTotal] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');

  // Paginación
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const PRODUCTS_PER_PAGE = 12;

  const { token, user } = useAuth();
  const { showToast } = useToast();

  const fetchProducts = (page = 1) => {
    setLoading(true);
    fetch(`${API_URL}/api/products?page=${page}&limit=${PRODUCTS_PER_PAGE}`)
      .then(res => {
        if (!res.ok) throw new Error('Error al obtener productos');
        return res.json();
      })
      .then(data => {
        // Soporte para respuesta paginada y no-paginada
        if (data.products) {
          setProducts(data.products);
          setTotalPages(data.totalPages || 1);
          setTotalProducts(data.totalProducts || data.products.length);
          setCurrentPage(data.currentPage || page);
        } else {
          setProducts(data);
          setTotalPages(1);
          setTotalProducts(data.length);
        }
        setLoading(false);
      })
      .catch(err => {
        setError(err.message);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProducts(1);
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchesCategory = activeCategory === 'Todas' || p.category === activeCategory;
      const matchesSearch = p.name?.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, searchQuery, products]);

  const addToCart = (product: any) => {
    // Validación de stock en tiempo real
    const existingInCart = cart.find(item => item._id === product._id);
    const currentQtyInCart = existingInCart ? existingInCart.quantity : 0;

    if (currentQtyInCart >= product.stock) {
      showToast(`No hay más stock disponible de "${product.name}" (${product.stock} un.)`, 'warning');
      return;
    }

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
        // Validación de stock al actualizar cantidad
        if (newQty > item.stock) {
          showToast(`Stock máximo de "${item.name}": ${item.stock} un.`, 'warning');
          return item;
        }
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleCheckoutClick = () => {
    if (cart.length === 0) {
      showToast('Tu carrito está vacío.', 'warning');
      return;
    }

    if (!token || !user) {
      setIsLoginModalOpen(true);
      showToast('Debes iniciar sesión como cliente para realizar una compra.', 'info');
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

      const res = await fetch(`${API_URL}/api/sales`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          items,
          paymentMethod: 'card_payment',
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

      setLastPaymentRef(data.paymentReference || 'N/A');
      setLastPaymentTotal(cartTotal);
      setCart([]);
      setIsCartOpen(false);
      setIsPaymentModalOpen(false);
      setIsSuccessModalOpen(true);
      // Refrescar productos para ver stock actualizado
      fetchProducts(currentPage);
    } catch (err: any) {
      showToast(err.message || 'Ocurrió un error al procesar la compra.', 'error');
      throw err;
    }
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      fetchProducts(page);
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
        currentPage={currentPage}
        totalPages={totalPages}
        totalProducts={totalProducts}
        onPageChange={handlePageChange}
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

      <PaymentSuccessModal
        isOpen={isSuccessModalOpen}
        onClose={() => setIsSuccessModalOpen(false)}
        paymentReference={lastPaymentRef}
        total={lastPaymentTotal}
      />
    </div>
  );
}
