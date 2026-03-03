// Este es el componente de barra de navegación que se muestra en la parte superior de todas las páginas del sitio.
// Contiene el logo de Ferromateriales, la barra de búsqueda, el icono de login y el icono del carrito de compras.
import React from 'react';
import { ShoppingCart, User, Search, Hammer, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface NavbarProps {
    searchQuery: string;
    setSearchQuery: (q: string) => void;
    cartCount: number;
    setIsCartOpen: (open: boolean) => void;
    setIsLoginModalOpen: (open: boolean) => void;
}

export default function Navbar({
    searchQuery,
    setSearchQuery,
    cartCount,
    setIsCartOpen,
    setIsLoginModalOpen,
}: NavbarProps) {
    const { user, logout } = useAuth();

    return (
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
                        {user ? (
                            <div className="flex items-center space-x-4">
                                <div className="flex items-center space-x-2">
                                    <User className="w-6 h-6 text-orange-500" />
                                    <span className="hidden sm:inline text-sm font-medium">{user.name}</span>
                                </div>
                                <button
                                    onClick={logout}
                                    className="flex items-center space-x-1 text-gray-400 hover:text-red-500 transition-colors"
                                    title="Cerrar Sesión"
                                >
                                    <LogOut className="w-5 h-5" />
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => setIsLoginModalOpen(true)}
                                className="flex items-center space-x-1 hover:text-orange-500 transition-colors"
                            >
                                <User className="w-6 h-6" />
                                <span className="hidden sm:inline text-sm font-medium">Mi Cuenta</span>
                            </button>
                        )}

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
    );
}
