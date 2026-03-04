// Este es el componente que muestra la lista de productos en la página principal.
// Muestra un título con la categoría seleccionada, y debajo una rejilla de productos filtrados por esa categoría y por el término de búsqueda. 
// Cada producto se muestra en una tarjeta con su imagen, nombre, precio y un botón para agregar al carrito. 
// Al hacer clic en la tarjeta se abre un modal con el detalle completo del producto.

import { useState } from 'react';
import { Plus } from 'lucide-react';
import ProductDetailModal from './ProductDetailModal';

interface ProductListProps {
    activeCategory: string;
    loading: boolean;
    error: string;
    filteredProducts: any[];
    addToCart: (product: any) => void;
}

export default function ProductList({ activeCategory, loading, error, filteredProducts, addToCart }: ProductListProps) {
    const [selectedProduct, setSelectedProduct] = useState<any>(null);

    return (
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
                        <div
                            key={product._id}
                            className="group bg-white rounded-3xl overflow-hidden shadow-sm hover:shadow-2xl transition-all border border-gray-100 flex flex-col cursor-pointer"
                            onClick={() => setSelectedProduct(product)}
                        >
                            <div className="relative h-64 overflow-hidden bg-gray-200">
                                <img
                                    src={product.image
                                        ? `http://localhost:3000/api/products/image/${product._id}?v=${product.updatedAt}`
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
                                    <span className="text-2xl font-black text-black">${Number(product.price).toFixed(0)}</span>
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            addToCart(product);
                                        }}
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

            {/* Modal de Detalle de Producto */}
            {selectedProduct && (
                <ProductDetailModal
                    product={selectedProduct}
                    onClose={() => setSelectedProduct(null)}
                    addToCart={addToCart}
                />
            )}
        </main>
    );
}
