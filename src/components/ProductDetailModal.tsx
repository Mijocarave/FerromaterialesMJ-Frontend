// Modal de detalle de producto — se abre al hacer clic en una tarjeta de producto.
// Muestra la imagen grande, nombre, categoría, precio, stock, descripción y botón de agregar al carrito.

import React, { useState } from 'react';
import { X, ShoppingCart, Plus, Minus, Package, Tag } from 'lucide-react';

interface ProductDetailModalProps {
    product: any;
    onClose: () => void;
    addToCart: (product: any) => void;
}

export default function ProductDetailModal({ product, onClose, addToCart }: ProductDetailModalProps) {
    const [quantity, setQuantity] = useState(1);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [added, setAdded] = useState(false);

    if (!product) return null;

    const imageUrl = product.image
        ? `http://localhost:3000/api/products/image/${product._id}?v=${product.updatedAt}`
        : 'https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&q=80&w=800';

    const handleAddToCart = () => {
        for (let i = 0; i < quantity; i++) {
            addToCart(product);
        }
        setAdded(true);
        setTimeout(() => setAdded(false), 1500);
    };

    const inStock = product.stock > 0;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm"
                onClick={onClose}
                style={{ animation: 'fadeIn 0.2s ease-out' }}
            />

            {/* Modal */}
            <div
                className="relative w-full max-w-3xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col md:flex-row"
                style={{ animation: 'slideUp 0.3s ease-out', maxHeight: '90vh' }}
            >
                {/* Botón Cerrar */}
                <button
                    onClick={onClose}
                    className="absolute top-4 right-4 z-10 bg-black/60 hover:bg-black text-white p-2 rounded-full transition-colors"
                >
                    <X className="w-5 h-5" />
                </button>

                {/* Imagen */}
                <div className="relative w-full md:w-1/2 h-72 md:h-auto bg-gray-100 flex-shrink-0">
                    {!imageLoaded && (
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-10 h-10 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
                        </div>
                    )}
                    <img
                        src={imageUrl}
                        alt={product.name}
                        className={`w-full h-full object-cover transition-opacity duration-300 ${imageLoaded ? 'opacity-100' : 'opacity-0'}`}
                        onLoad={() => setImageLoaded(true)}
                        onError={(e) => {
                            (e.target as HTMLImageElement).src =
                                'https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&q=80&w=800';
                            setImageLoaded(true);
                        }}
                    />
                </div>

                {/* Info del Producto */}
                <div className="flex flex-col p-6 md:p-8 w-full md:w-1/2 overflow-y-auto">
                    {/* Categoría */}
                    <div className="flex items-center space-x-2 mb-3">
                        <Tag className="w-3.5 h-3.5 text-orange-500" />
                        <span className="text-orange-600 text-[11px] font-black uppercase tracking-widest">
                            {product.category || 'General'}
                        </span>
                    </div>

                    {/* Nombre */}
                    <h2 className="text-2xl md:text-3xl font-black text-black leading-tight mb-4">
                        {product.name}
                    </h2>

                    {/* Descripción */}
                    {product.description && (
                        <p className="text-gray-600 text-sm leading-relaxed mb-6">
                            {product.description}
                        </p>
                    )}

                    {/* Precio */}
                    <div className="mb-6">
                        <span className="text-4xl font-black text-black">${Number(product.price).toFixed(2)}</span>
                        <span className="text-sm text-gray-400 ml-2">MXN</span>
                    </div>

                    {/* Stock */}
                    <div className="flex items-center space-x-2 mb-6">
                        <Package className="w-4 h-4 text-gray-400" />
                        {inStock ? (
                            <span className={`text-sm font-bold ${product.stock < 10 ? 'text-amber-600' : 'text-green-600'}`}>
                                {product.stock} unidades disponibles
                            </span>
                        ) : (
                            <span className="text-sm font-bold text-red-500">Agotado</span>
                        )}
                    </div>

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* Selector de Cantidad + Botón */}
                    {inStock && (
                        <div className="space-y-4 pt-4 border-t border-gray-100">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-black uppercase tracking-widest text-gray-400">Cantidad</span>
                                <div className="flex items-center space-x-3 bg-gray-100 rounded-xl p-1">
                                    <button
                                        onClick={() => setQuantity(q => Math.max(1, q - 1))}
                                        className="p-2 hover:bg-white rounded-lg transition-colors"
                                    >
                                        <Minus className="w-4 h-4" />
                                    </button>
                                    <span className="font-black text-lg w-8 text-center">{quantity}</span>
                                    <button
                                        onClick={() => setQuantity(q => Math.min(product.stock, q + 1))}
                                        className="p-2 hover:bg-white rounded-lg transition-colors"
                                    >
                                        <Plus className="w-4 h-4" />
                                    </button>
                                </div>
                            </div>

                            <button
                                onClick={handleAddToCart}
                                className={`w-full flex items-center justify-center space-x-3 py-4 rounded-2xl font-black uppercase tracking-wider text-sm transition-all active:scale-95 ${added
                                        ? 'bg-green-500 text-white'
                                        : 'bg-black text-white hover:bg-orange-500 hover:text-black'
                                    }`}
                            >
                                <ShoppingCart className="w-5 h-5" />
                                <span>{added ? '¡Agregado!' : 'Agregar al Carrito'}</span>
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Keyframe Animations */}
            <style>{`
                @keyframes fadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }
                @keyframes slideUp {
                    from { opacity: 0; transform: translateY(30px) scale(0.97); }
                    to { opacity: 1; transform: translateY(0) scale(1); }
                }
            `}</style>
        </div>
    );
}
