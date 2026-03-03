// AdminView es la vista de administrador de Ferromateriales MJ
// permite gestionar los productos de la tienda
// agregar, editar, eliminar y ver los productos
// se conecta con el backend para obtener y guardar los productos

import React, { useState, useEffect } from 'react';
import { Pencil, Trash2, Plus, ArrowLeft, Image as ImageIcon, X, Users, LogOut, ReceiptText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AdminView() {
    const { token, user, logout } = useAuth();
    const [products, setProducts] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState<any>(null);
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        price: '',
        stock: '',
        category: 'Todas'
    });
    const [imageFile, setImageFile] = useState<File | null>(null);

    const navigate = useNavigate();

    const fetchProducts = () => {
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
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleDelete = async (id: string) => {
        if (!window.confirm('¿Estás seguro de que deseas eliminar este producto?')) return;

        try {
            const res = await fetch(`http://localhost:3000/api/products/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': `Bearer ${token}`
                }
            });
            if (!res.ok) throw new Error('Error al eliminar');
            fetchProducts();
        } catch (err: any) {
            alert(err.message);
        }
    };

    const handleOpenModal = (product: any = null) => {
        if (product) {
            setEditingProduct(product);
            setFormData({
                name: product.name,
                description: product.description || '',
                price: product.price.toString(),
                stock: product.stock.toString(),
                category: product.category || 'Todas'
            });
        } else {
            setEditingProduct(null);
            setFormData({
                name: '',
                description: '',
                price: '',
                stock: '',
                category: 'Herramientas y Maquinaria'
            });
        }
        setImageFile(null);
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const url = editingProduct
                ? `http://localhost:3000/api/products/${editingProduct._id}`
                : 'http://localhost:3000/api/products';

            const method = editingProduct ? 'PUT' : 'POST';

            const productData = {
                name: formData.name,
                description: formData.description || '',
                price: Number(formData.price),
                stock: Number(formData.stock),
                category: formData.category,
                image: editingProduct?.image || 'placeholder'
            };

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(productData),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || 'Error al guardar el producto');
            }

            const savedProduct = await res.json();
            const productId = editingProduct ? editingProduct._id : savedProduct._id;

            if (imageFile) {
                const imageFormData = new FormData();
                imageFormData.append('image', imageFile);

                const imgRes = await fetch(`http://localhost:3000/api/products/upload-image/${productId}`, {
                    method: 'POST',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    },
                    body: imageFormData
                });

                if (!imgRes.ok) throw new Error('Error al subir la imagen');
            }

            setIsModalOpen(false);
            fetchProducts();
        } catch (err: any) {
            alert(err.message);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    return (
        <div className="min-h-screen bg-gray-50 text-black font-sans pb-12">
            {/* Header Admin */}
            <nav className="sticky top-0 z-40 bg-black text-white shadow-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => navigate('/')}
                                className="p-2 hover:bg-zinc-800 rounded-full transition-colors flex items-center space-x-2 text-gray-300 hover:text-white"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                <span className="font-bold text-sm hidden sm:inline">Volver a Tienda</span>
                            </button>
                            <div className="h-8 w-px bg-zinc-700 mx-2 hidden sm:block"></div>
                            <div>
                                <h1 className="text-2xl font-black tracking-tighter leading-none italic">
                                    PANEL ADMINISTRATIVO <span className="text-orange-500">MJ</span>
                                </h1>
                                <p className="text-[10px] uppercase tracking-[0.2em] text-yellow-400">Gestión de Inventario</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            {user?.role === 'superadmin' && (
                                <button
                                    onClick={() => navigate('/admin/users')}
                                    className="flex items-center space-x-2 bg-zinc-800 text-white px-4 py-2 rounded-xl font-bold hover:bg-zinc-700 transition-colors"
                                    title="Gestionar Usuarios"
                                >
                                    <Users className="w-5 h-5" />
                                    <span className="hidden sm:inline">Usuarios</span>
                                </button>
                            )}
                            <button
                                onClick={() => navigate('/admin/sales')}
                                className="flex items-center space-x-2 bg-zinc-800 text-white px-4 py-2 rounded-xl font-bold hover:bg-zinc-700 transition-colors"
                                title="Ver Ventas"
                            >
                                <ReceiptText className="w-5 h-5" />
                                <span className="hidden sm:inline">Ventas</span>
                            </button>
                            <button
                                onClick={() => handleOpenModal()}
                                className="flex items-center space-x-2 bg-orange-500 text-black px-4 py-2 rounded-xl font-bold hover:bg-orange-600 transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                                <span className="hidden sm:inline">Nuevo Producto</span>
                            </button>
                            <button
                                onClick={handleLogout}
                                className="p-2 hover:bg-zinc-800 rounded-full transition-colors text-gray-400 hover:text-red-400"
                                title="Cerrar sesión"
                            >
                                <LogOut className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>
            </nav>

            {/* Main Content */}
            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <h2 className="text-xl font-black uppercase italic">Catálogo Actual</h2>
                        <span className="bg-black text-white text-xs font-bold px-3 py-1 rounded-full">
                            {products.length} Productos
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-zinc-900 text-white text-xs uppercase tracking-wider">
                                    <th className="p-4 font-bold">Producto</th>
                                    <th className="p-4 font-bold">Categoría</th>
                                    <th className="p-4 font-bold">Precio</th>
                                    <th className="p-4 font-bold">Stock</th>
                                    <th className="p-4 font-bold text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-400 font-bold uppercase animate-pulse">
                                            Cargando inventario...
                                        </td>
                                    </tr>
                                ) : products.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-400 font-bold uppercase">
                                            No hay productos registrados
                                        </td>
                                    </tr>
                                ) : (
                                    products.map((product) => (
                                        <tr key={product._id} className="hover:bg-gray-50 transition-colors group">
                                            <td className="p-4">
                                                <div className="flex items-center space-x-4">
                                                    <img
                                                        src={product.image ? `http://localhost:3000/api/products/image/${product._id}?v=${product.updatedAt}` : "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&q=80&w=400"}
                                                        alt={product.name}
                                                        className="w-12 h-12 rounded-lg object-cover bg-gray-200"
                                                        onError={(e) => {
                                                            (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1542013936693-884638332954?auto=format&fit=crop&q=80&w=400";
                                                        }}
                                                    />
                                                    <div>
                                                        <p className="font-bold text-sm text-black">{product.name}</p>
                                                        <p className="text-xs text-gray-500 truncate max-w-[200px]">{product.description || 'Sin descripción'}</p>
                                                    </div>
                                                </div>
                                            </td>
                                            <td className="p-4">
                                                <span className="bg-orange-100 text-orange-800 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                                                    {product.category || 'General'}
                                                </span>
                                            </td>
                                            <td className="p-4 font-black">${Number(product.price).toFixed(2)}</td>
                                            <td className="p-4">
                                                <span className={`font-bold ${product.stock < 10 ? 'text-red-500' : 'text-green-600'}`}>
                                                    {product.stock} un.
                                                </span>
                                            </td>
                                            <td className="p-4">
                                                <div className="flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => handleOpenModal(product)}
                                                        className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-colors"
                                                        title="Editar"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(product._id)}
                                                        className="p-2 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white rounded-lg transition-colors"
                                                        title="Eliminar"
                                                    >
                                                        <Trash2 className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>

            {/* Modal Form */}
            {isModalOpen && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={() => setIsModalOpen(false)} />
                    <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col overflow-y-auto">
                        <div className="p-6 border-b flex items-center justify-between bg-black text-white sticky top-0 z-10">
                            <h2 className="text-xl font-black italic uppercase">
                                {editingProduct ? 'Editar Producto' : 'Nuevo Producto'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-zinc-800 rounded-full">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Nombre del Producto</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Precio ($)</label>
                                    <input
                                        type="number"
                                        step="0.01"
                                        required
                                        value={formData.price}
                                        onChange={e => setFormData({ ...formData, price: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold text-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Stock Inicial</label>
                                    <input
                                        type="number"
                                        required
                                        value={formData.stock}
                                        onChange={e => setFormData({ ...formData, stock: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-bold text-lg"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Categoría</label>
                                <select
                                    value={formData.category}
                                    onChange={e => setFormData({ ...formData, category: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium"
                                >
                                    <option value="Herramientas y Maquinaria">Herramientas y Maquinaria</option>
                                    <option value="Construcción y Materiales">Construcción y Materiales</option>
                                    <option value="Electricidad">Electricidad</option>
                                    <option value="Plomería">Plomería</option>
                                    <option value="General">General</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Descripción</label>
                                <textarea
                                    rows={3}
                                    value={formData.description}
                                    onChange={e => setFormData({ ...formData, description: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium resize-none"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Imagen del Producto</label>
                                <div className="border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-orange-500 transition-colors bg-gray-50">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={e => setImageFile(e.target.files?.[0] || null)}
                                        className="hidden"
                                        id="image-upload"
                                    />
                                    <label htmlFor="image-upload" className="cursor-pointer flex flex-col items-center">
                                        <ImageIcon className="w-8 h-8 text-gray-400 mb-2" />
                                        <span className="text-sm font-bold text-black border-b border-black pb-0.5">Seleccionar archivo</span>
                                        <span className="text-xs text-gray-500 mt-1">JPG, PNG o WEBP (Max. 5MB)</span>
                                        {imageFile && (
                                            <span className="mt-4 text-sm font-bold text-orange-600 bg-orange-100 px-3 py-1 rounded-full">
                                                {imageFile.name}
                                            </span>
                                        )}
                                    </label>
                                </div>
                                {editingProduct && !imageFile && (
                                    <p className="text-xs text-gray-500 mt-2 italic">* Si no seleccionas ninguna, se mantendrá la imagen actual.</p>
                                )}
                            </div>

                            <div className="pt-6 border-t border-gray-100">
                                <button
                                    type="submit"
                                    className="w-full bg-black text-white font-black py-4 rounded-xl uppercase tracking-widest hover:bg-orange-500 hover:text-black transition-all"
                                >
                                    {editingProduct ? 'Actualizar Producto' : 'Guardar Producto'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
