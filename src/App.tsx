import React, { useState, useMemo, useEffect } from 'react';
import {
  ShoppingCart,
  User,
  Search,
  Hammer,
  Droplets,
  Zap,
  HardHat,
  X,
  Plus,
  Minus,
} from 'lucide-react';

const CATEGORIES = [
  { name: 'Herramientas y Maquinaria', icon: <Hammer className="w-5 h-5" /> },
  { name: 'Construcción y Materiales', icon: <HardHat className="w-5 h-5" /> },
  { name: 'Electricidad', icon: <Zap className="w-5 h-5" /> },
  { name: 'Plomería', icon: <Droplets className="w-5 h-5" /> },
];

export default function App() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [activeCategory, setActiveCategory] = useState('Todas');
  const [cart, setCart] = useState<any[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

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

  return (
    <div className="min-h-screen bg-gray-50 text-black font-sans">
      {/* Barra de Promoción */}
      <div className="bg-red-600 text-white text-center py-1 text-sm font-bold uppercase tracking-wider">
        ¡Grandes descuentos este mes en Materiales de Construcción!
      </div>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 bg-black text-white shadow-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-20">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              <div className="bg-orange-500 p-2 rounded-lg">
                <Hammer className="text-black" />
              </div>
              <div>
                <h1 className="text-2xl font-black tracking-tighter leading-none italic">
                  FERROMATERIALES <span className="text-orange-500">MJ</span>
                </h1>
                <p className="text-[10px] uppercase tracking-[0.2em] text-yellow-400">Fuerza en cada obra</p>
              </div>
            </div>

            {/* Barra de Búsqueda */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <input
                  type="text"
                  placeholder="Busca un producto..."
                  className="w-full bg-zinc-800 border-none rounded-full py-2 pl-10 pr-4 text-sm focus:ring-2 focus:ring-orange-500 text-white outline-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Search className="absolute left-3 top-2.5 w-4 h-4 text-gray-400" />
              </div>
            </div>

            {/* Acciones */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsLoginModalOpen(true)}
                className="flex items-center space-x-1 hover:text-orange-500 transition-colors"
              >
                <User className="w-6 h-6" />
                <span className="hidden sm:inline text-sm font-medium">Mi Cuenta</span>
              </button>

              <button
                onClick={() => setIsCartOpen(true)}
                className="relative p-2 bg-orange-500 rounded-full hover:bg-orange-600 transition-transform active:scale-95"
              >
                <ShoppingCart className="w-6 h-6 text-black" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border-2 border-black">
                    {cartCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Selector de Categorías */}
      <div className="bg-yellow-400 shadow-md">
        <div className="max-w-7xl mx-auto px-4 overflow-x-auto">
          <div className="flex space-x-4 py-3 whitespace-nowrap justify-center">
            <button
              onClick={() => setActiveCategory('Todas')}
              className={`px-4 py-1 rounded-full font-bold text-xs uppercase transition-all ${activeCategory === 'Todas' ? 'bg-black text-white' : 'text-black hover:bg-black/10'}`}
            >
              Todas
            </button>
            {CATEGORIES.map(cat => (
              <button
                key={cat.name}
                onClick={() => setActiveCategory(cat.name)}
                className={`flex items-center space-x-2 px-4 py-1 rounded-full font-bold text-xs uppercase transition-all ${activeCategory === cat.name ? 'bg-black text-white' : 'text-black hover:bg-black/10'}`}
              >
                {cat.icon}
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Contenido Principal */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Título de Sección */}
        <div className="flex items-center justify-between mb-12 border-l-8 border-orange-500 pl-4">
          <h3 className="text-3xl font-black uppercase italic">
            {activeCategory === 'Todas' ? 'Productos Destacados' : activeCategory}
          </h3>
        </div>

        {loading ? (
          <div className="text-center py-20 text-gray-500 font-bold text-xl uppercase tracking-widest animate-pulse">
            Cargando catálogo...
          </div>
        ) : error ? (
          <div className="text-center py-20 text-red-500 font-bold text-xl">
            {error}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-20 text-gray-500 font-bold">
            No se encontraron productos.
          </div>
        ) : (
          /* Rejilla de Productos */
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {filteredProducts.map(product => (
              <div key={product._id} className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-gray-100 flex flex-col">
                <div className="relative h-64 overflow-hidden bg-gray-200">
                  <img
                    src={product.image
                      ? `http://localhost:3000/api/products/image/${product._id}`
                      : "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&q=80&w=400"}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&q=80&w=400";
                    }}
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col">
                  <span className="text-orange-600 text-[10px] font-black uppercase tracking-widest mb-1">{product.category || 'General'}</span>
                  <h4 className="font-bold text-xl mb-3 group-hover:text-red-600 transition-colors">{product.name}</h4>
                  <div className="mt-auto flex items-center justify-between">
                    <span className="text-2xl font-black text-black">${Number(product.price).toFixed(2)}</span>
                    <button
                      onClick={() => addToCart(product)}
                      className="bg-black text-white p-3 rounded-2xl hover:bg-orange-500 hover:text-black transition-all active:scale-90"
                    >
                      <Plus className="w-6 h-6" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Footer Simplificado */}
      <footer className="bg-black text-white py-12 border-t-4 border-orange-500">
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl font-black italic mb-2">FERROMATERIALES <span className="text-orange-500">MJ</span></h2>
          <p className="text-gray-500 text-sm mb-6 uppercase tracking-widest">Calidad y Servicio Garantizado</p>
          <div className="text-gray-600 text-[10px] uppercase">
            © {new Date().getFullYear()} - Tu ferretería de confianza
          </div>
        </div>
      </footer>

      {/* Carrito Lateral */}
      {isCartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setIsCartOpen(false)} />
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col">
            <div className="p-6 border-b flex items-center justify-between bg-black text-white">
              <h2 className="text-xl font-black italic uppercase">Tu Carrito</h2>
              <button onClick={() => setIsCartOpen(false)} className="p-2 hover:bg-zinc-800 rounded-full text-white">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center opacity-30 text-black">
                  <ShoppingCart className="w-20 h-20 mb-4" />
                  <p className="font-bold uppercase tracking-widest text-sm">Carrito Vacío</p>
                </div>
              ) : (
                cart.map(item => (
                  <div key={item._id} className="flex items-center space-x-4 pt-4 border-t border-gray-100 first:border-0 first:pt-0 text-black">
                    <img
                      src={item.image ? `http://localhost:3000/api/products/image/${item._id}` : "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&q=80&w=400"}
                      className="w-16 h-16 object-cover rounded-xl"
                      alt=""
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&q=80&w=400";
                      }}
                    />
                    <div className="flex-1">
                      <h5 className="font-bold text-sm leading-tight">{item.name}</h5>
                      <p className="text-orange-600 font-black text-lg">${(item.price * item.quantity).toFixed(2)}</p>
                      <div className="flex items-center space-x-3 mt-1">
                        <button onClick={() => updateQuantity(item._id, -1)} className="w-6 h-6 border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-100"><Minus className="w-3 h-3 text-black" /></button>
                        <span className="text-sm font-bold">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item._id, 1)} className="w-6 h-6 border border-gray-200 rounded-full flex items-center justify-center hover:bg-gray-100"><Plus className="w-3 h-3 text-black" /></button>
                      </div>
                    </div>
                    <button onClick={() => removeFromCart(item._id)} className="text-red-500 hover:bg-red-50 p-1 rounded-full"><X className="w-5 h-5" /></button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 bg-yellow-400">
                <div className="flex justify-between items-center mb-4 text-black">
                  <span className="font-black uppercase italic">Total</span>
                  <span className="text-3xl font-black">${cartTotal.toFixed(2)}</span>
                </div>
                <button className="w-full bg-black text-white font-black py-4 rounded-2xl uppercase italic tracking-widest hover:bg-red-600 transition-colors">
                  Pagar Ahora
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Modal de Login */}
      {isLoginModalOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl">
            <div className="bg-orange-500 p-8 text-center">
              <User className="w-12 h-12 mx-auto mb-2 text-black" />
              <h4 className="text-xl font-black italic uppercase text-black">Acceso Clientes</h4>
            </div>
            <div className="p-8 space-y-4">
              <input type="email" placeholder="Correo" className="w-full p-3 bg-gray-100 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-black" />
              <input type="password" placeholder="Contraseña" className="w-full p-3 bg-gray-100 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-black" />
              <button className="w-full bg-black text-white font-black py-4 rounded-xl uppercase tracking-widest hover:bg-red-600 transition-all">Entrar</button>
              <button onClick={() => setIsLoginModalOpen(false)} className="w-full text-xs font-bold text-gray-500 hover:text-black uppercase">Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
