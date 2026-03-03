import React, { useEffect, useState } from 'react';
import { ArrowLeft, ReceiptText, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface SaleItem {
    product: {
        _id: string;
        name: string;
        category?: string;
    } | null;
    name: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
}

interface Sale {
    _id: string;
    user: {
        name: string;
        email: string;
        role: string;
    } | null;
    items: SaleItem[];
    totalAmount: number;
    paymentMethod: string;
    paymentStatus: 'pending' | 'approved' | 'rejected';
    paymentReference?: string;
    createdAt: string;
}

export default function AdminSalesView() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [sales, setSales] = useState<Sale[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const API_BASE = 'http://localhost:3000/api/sales';

    const fetchSales = async () => {
        try {
            const res = await fetch(API_BASE, {
                headers: {
                    'Authorization': `Bearer ${token}`,
                },
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.message || 'Error al obtener ventas');
            }
            setSales(data);
            setLoading(false);
        } catch (err: any) {
            setError(err.message || 'Error al obtener ventas');
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchSales();
    }, []);

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    const formatDate = (iso: string) =>
        new Date(iso).toLocaleString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
        });

    const getStatusBadge = (status: Sale['paymentStatus']) => {
        if (status === 'approved') {
            return (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-green-100 text-green-800">
                    Aprobado
                </span>
            );
        }
        if (status === 'rejected') {
            return (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-100 text-red-800">
                    Rechazado
                </span>
            );
        }
        return (
            <span className="inline-flex items-center px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-yellow-100 text-yellow-800">
                Pendiente
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 text-black font-sans pb-12">
            <nav className="sticky top-0 z-40 bg-black text-white shadow-xl">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between items-center h-20">
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => navigate('/admin')}
                                className="p-2 hover:bg-zinc-800 rounded-full transition-colors flex items-center space-x-2 text-gray-300 hover:text-white"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                <span className="font-bold text-sm hidden sm:inline">Volver a Productos</span>
                            </button>
                            <div className="h-8 w-px bg-zinc-700 mx-2 hidden sm:block"></div>
                            <div>
                                <h1 className="text-2xl font-black tracking-tighter leading-none italic">
                                    REGISTRO DE VENTAS <span className="text-orange-500">MJ</span>
                                </h1>
                                <p className="text-[10px] uppercase tracking-[0.2em] text-yellow-400">Historial de Operaciones</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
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

            <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
                    <div className="p-6 border-b border-gray-100 bg-gray-50 flex justify-between items-center">
                        <div className="flex items-center space-x-3">
                            <ReceiptText className="w-6 h-6 text-orange-500" />
                            <h2 className="text-xl font-black uppercase italic">Ventas Registradas</h2>
                        </div>
                        <span className="bg-black text-white text-xs font-bold px-3 py-1 rounded-full">
                            {sales.length} Ventas
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-zinc-900 text-white text-xs uppercase tracking-wider">
                                    <th className="p-4 font-bold">Fecha</th>
                                    <th className="p-4 font-bold">Cliente</th>
                                    <th className="p-4 font-bold">Productos</th>
                                    <th className="p-4 font-bold">Total</th>
                                    <th className="p-4 font-bold">Estado</th>
                                    <th className="p-4 font-bold">Referencia</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-gray-400 font-bold uppercase animate-pulse">
                                            Cargando ventas...
                                        </td>
                                    </tr>
                                ) : error ? (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-red-400 font-bold">
                                            {error}
                                        </td>
                                    </tr>
                                ) : sales.length === 0 ? (
                                    <tr>
                                        <td colSpan={6} className="p-8 text-center text-gray-400 font-bold uppercase">
                                            No hay ventas registradas
                                        </td>
                                    </tr>
                                ) : (
                                    sales.map((sale) => (
                                        <tr key={sale._id} className="hover:bg-gray-50 transition-colors">
                                            <td className="p-4 text-sm text-gray-700 whitespace-nowrap">
                                                {formatDate(sale.createdAt)}
                                            </td>
                                            <td className="p-4">
                                                <div className="flex flex-col">
                                                    <span className="font-bold text-sm text-black">
                                                        {sale.user?.name || 'Cliente'}
                                                    </span>
                                                    <span className="text-xs text-gray-500">
                                                        {sale.user?.email || '—'}
                                                    </span>
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm text-gray-700">
                                                <ul className="space-y-1">
                                                    {sale.items.map((item, index) => (
                                                        <li key={index} className="flex justify-between text-xs">
                                                            <span className="font-medium">
                                                                {item.name} <span className="text-gray-500">x{item.quantity}</span>
                                                            </span>
                                                            <span className="font-bold">
                                                                ${item.subtotal.toFixed(2)}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            </td>
                                            <td className="p-4 font-black text-sm text-black">
                                                ${sale.totalAmount.toFixed(2)}
                                            </td>
                                            <td className="p-4">
                                                {getStatusBadge(sale.paymentStatus)}
                                            </td>
                                            <td className="p-4 text-xs text-gray-600">
                                                {sale.paymentReference || '—'}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </main>
        </div>
    );
}

