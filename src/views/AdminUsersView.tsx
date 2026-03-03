// AdminUsersView es la vista de gestión de usuarios desde el panel administrativo.
// Permite ver, crear, editar y eliminar usuarios.
// Ruta: /admin/users

import React, { useState, useEffect } from 'react';
import { Pencil, Trash2, Plus, ArrowLeft, Users, X, Shield, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface UserData {
    _id: string;
    name: string;
    email: string;
    age?: number;
    role: string;
    createdAt: string;
}

export default function AdminUsersView() {
    const { token, logout } = useAuth();
    const navigate = useNavigate();

    const [users, setUsers] = useState<UserData[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal states
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<UserData | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        age: '',
        role: 'admin'
    });

    const API_BASE = 'http://localhost:3000/api/user';

    const authHeaders = () => ({
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
    });

    const fetchUsers = async () => {
        try {
            const res = await fetch(API_BASE, {
                headers: authHeaders()
            });
            if (!res.ok) throw new Error('Error al obtener usuarios');
            const data = await res.json();
            // Solo mostrar administradores, no clientes
            setUsers(data.filter((u: UserData) => u.role === 'admin' || u.role === 'superadmin'));
            setLoading(false);
        } catch (err: any) {
            setError(err.message);
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (id: string, userName: string) => {
        if (!window.confirm(`¿Estás seguro de que deseas eliminar a "${userName}"?`)) return;

        try {
            const res = await fetch(`${API_BASE}/${id}`, {
                method: 'DELETE',
                headers: authHeaders()
            });
            if (!res.ok) throw new Error('Error al eliminar usuario');
            fetchUsers();
        } catch (err: any) {
            alert(err.message);
        }
    };

    const handleOpenModal = (user: UserData | null = null) => {
        if (user) {
            setEditingUser(user);
            setFormData({
                name: user.name,
                email: user.email,
                password: '',
                age: user.age?.toString() || '',
                role: user.role
            });
        } else {
            setEditingUser(null);
            setFormData({
                name: '',
                email: '',
                password: '',
                age: '',
                role: 'admin'
            });
        }
        setIsModalOpen(true);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            const url = editingUser ? `${API_BASE}/${editingUser._id}` : API_BASE;
            const method = editingUser ? 'PUT' : 'POST';

            const body: any = {
                name: formData.name,
                email: formData.email,
                role: formData.role,
            };

            if (formData.age) body.age = Number(formData.age);
            if (formData.password) body.password = formData.password;

            if (!editingUser && !formData.password) {
                alert('La contraseña es obligatoria para nuevos usuarios');
                return;
            }

            const res = await fetch(url, {
                method,
                headers: authHeaders(),
                body: JSON.stringify(body),
            });

            if (!res.ok) {
                const errData = await res.json().catch(() => ({}));
                throw new Error(errData.message || 'Error al guardar el usuario');
            }

            setIsModalOpen(false);
            fetchUsers();
        } catch (err: any) {
            alert(err.message);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/admin/login');
    };

    const getRoleBadge = (role: string) => {
        if (role === 'superadmin') {
            return (
                <span className="inline-flex items-center space-x-1 bg-yellow-100 text-yellow-800 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                    <Shield className="w-3 h-3" />
                    <span>Super Admin</span>
                </span>
            );
        }
        return (
            <span className="inline-flex items-center space-x-1 bg-orange-100 text-orange-800 text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full">
                <Shield className="w-3 h-3" />
                <span>Admin</span>
            </span>
        );
    };

    return (
        <div className="min-h-screen bg-gray-50 text-black font-sans pb-12">
            {/* Header */}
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
                                    GESTIÓN DE USUARIOS <span className="text-orange-500">MJ</span>
                                </h1>
                                <p className="text-[10px] uppercase tracking-[0.2em] text-yellow-400">Administración de Cuentas</p>
                            </div>
                        </div>

                        <div className="flex items-center space-x-3">
                            <button
                                onClick={() => handleOpenModal()}
                                className="flex items-center space-x-2 bg-orange-500 text-black px-4 py-2 rounded-xl font-bold hover:bg-orange-600 transition-colors"
                            >
                                <Plus className="w-5 h-5" />
                                <span className="hidden sm:inline">Nuevo Usuario</span>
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
                        <div className="flex items-center space-x-3">
                            <Users className="w-6 h-6 text-orange-500" />
                            <h2 className="text-xl font-black uppercase italic">Administradores Registrados</h2>
                        </div>
                        <span className="bg-black text-white text-xs font-bold px-3 py-1 rounded-full">
                            {users.length} Administradores
                        </span>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="bg-zinc-900 text-white text-xs uppercase tracking-wider">
                                    <th className="p-4 font-bold">Usuario</th>
                                    <th className="p-4 font-bold">Email</th>
                                    <th className="p-4 font-bold">Rol</th>
                                    <th className="p-4 font-bold">Edad</th>
                                    <th className="p-4 font-bold text-center">Acciones</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {loading ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-400 font-bold uppercase animate-pulse">
                                            Cargando usuarios...
                                        </td>
                                    </tr>
                                ) : error ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-red-400 font-bold">
                                            {error}
                                        </td>
                                    </tr>
                                ) : users.length === 0 ? (
                                    <tr>
                                        <td colSpan={5} className="p-8 text-center text-gray-400 font-bold uppercase">
                                            No hay usuarios registrados
                                        </td>
                                    </tr>
                                ) : (
                                    users.map((user) => (
                                        <tr key={user._id} className="hover:bg-gray-50 transition-colors group">
                                            <td className="p-4">
                                                <div className="flex items-center space-x-3">
                                                    <div className="w-10 h-10 rounded-full bg-gradient-to-br from-orange-400 to-yellow-500 flex items-center justify-center text-black font-black text-sm">
                                                        {user.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <p className="font-bold text-sm text-black">{user.name}</p>
                                                </div>
                                            </td>
                                            <td className="p-4 text-sm text-gray-600">{user.email}</td>
                                            <td className="p-4">{getRoleBadge(user.role)}</td>
                                            <td className="p-4 text-sm text-gray-600">{user.age || '—'}</td>
                                            <td className="p-4">
                                                <div className="flex items-center justify-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
                                                    <button
                                                        onClick={() => handleOpenModal(user)}
                                                        className="p-2 bg-blue-50 text-blue-600 hover:bg-blue-600 hover:text-white rounded-lg transition-colors"
                                                        title="Editar"
                                                    >
                                                        <Pencil className="w-4 h-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(user._id, user.name)}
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
                                {editingUser ? 'Editar Usuario' : 'Nuevo Usuario'}
                            </h2>
                            <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-zinc-800 rounded-full">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit} className="p-6 space-y-6">
                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Nombre</label>
                                <input
                                    type="text"
                                    required
                                    value={formData.name}
                                    onChange={e => setFormData({ ...formData, name: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Email</label>
                                <input
                                    type="email"
                                    required
                                    value={formData.email}
                                    onChange={e => setFormData({ ...formData, email: e.target.value })}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium"
                                />
                            </div>

                            <div>
                                <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">
                                    Contraseña {editingUser && <span className="text-gray-400 normal-case">(dejar vacío para mantener)</span>}
                                </label>
                                <input
                                    type="password"
                                    required={!editingUser}
                                    value={formData.password}
                                    onChange={e => setFormData({ ...formData, password: e.target.value })}
                                    placeholder={editingUser ? '••••••••' : ''}
                                    className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Edad</label>
                                    <input
                                        type="number"
                                        min="0"
                                        max="110"
                                        value={formData.age}
                                        onChange={e => setFormData({ ...formData, age: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Rol</label>
                                    <select
                                        value={formData.role}
                                        onChange={e => setFormData({ ...formData, role: e.target.value })}
                                        className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none font-medium"
                                    >
                                        <option value="admin">Administrador</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-6 border-t border-gray-100">
                                <button
                                    type="submit"
                                    className="w-full bg-black text-white font-black py-4 rounded-xl uppercase tracking-widest hover:bg-orange-500 hover:text-black transition-all"
                                >
                                    {editingUser ? 'Actualizar Usuario' : 'Crear Usuario'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
