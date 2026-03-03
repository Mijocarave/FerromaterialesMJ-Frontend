// Este es el carrito de comprar lateral que se muestra al hacer click en el icono del carrito en la barra de navegación.
// Muestra los productos agregados al carrito, permite modificar las cantidades y muestra el total a pagar. 
// Se cierra al hacer click fuera del panel o en la X de cerrar 

import React from 'react';
import { X, ShoppingCart, Minus, Plus } from 'lucide-react';

interface CartDrawerProps {
    isCartOpen: boolean;
    setIsCartOpen: (open: boolean) => void;
    cart: any[];
    updateQuantity: (id: string, delta: number) => void;
    removeFromCart: (id: string) => void;
    cartTotal: number;
    onCheckout: () => void;
}

export default function CartDrawer({
    isCartOpen,
    setIsCartOpen,
    cart,
    updateQuantity,
    removeFromCart,
    cartTotal,
    onCheckout
}: CartDrawerProps) {
    if (!isCartOpen) return null;

    return (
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
                                    src={item.image ? `http://localhost:3000/api/products/image/${item._id}?v=${item.updatedAt}` : "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&q=80&w=400"}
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
                        <button
                            onClick={onCheckout}
                            className="w-full bg-black text-white font-black py-4 rounded-2xl uppercase italic tracking-widest hover:bg-red-600 transition-colors"
                        >
                            Pagar Ahora
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}
