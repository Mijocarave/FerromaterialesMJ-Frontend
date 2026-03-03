// Este es el modal de login que se muestra al hacer click en el icono de usuario en la barra de navegación.

import React, { useState } from 'react';
import { User } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface LoginModalProps {
    isLoginModalOpen: boolean;
    setIsLoginModalOpen: (open: boolean) => void;
}

export default function LoginModal({ isLoginModalOpen, setIsLoginModalOpen }: LoginModalProps) {
    const { login } = useAuth();
    const [isLogin, setIsLogin] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [name, setName] = useState('');
    const [age, setAge] = useState('');
    const [error, setError] = useState('');

    if (!isLoginModalOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        try {
            const endpoint = isLogin ? '/api/auth/login' : '/api/auth/register';
            const body = isLogin
                ? { email, password }
                : { name, email, password, age: Number(age) };

            const res = await fetch(`http://localhost:3000${endpoint}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(body)
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(data.message || 'Error en la autenticación');
            }

            if (isLogin) {
                login(data.token, data.user);
                setIsLoginModalOpen(false);
            } else {
                setIsLogin(true);
                setError('Registro exitoso. Por favor, inicia sesión.');
            }
        } catch (err: any) {
            setError(err.message);
        }
    };

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            <div className="bg-white w-full max-w-sm rounded-3xl overflow-hidden shadow-2xl">
                <div className="bg-orange-500 p-8 text-center">
                    <User className="w-12 h-12 mx-auto mb-2 text-black" />
                    <h4 className="text-xl font-black italic uppercase text-black">
                        {isLogin ? 'Acceso Clientes' : 'Nuevo Cliente'}
                    </h4>
                </div>
                <div className="p-8 space-y-4">
                    <div className="flex justify-center space-x-4 mb-4">
                        <button
                            className={`text-sm font-bold uppercase ${isLogin ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-400'}`}
                            onClick={() => setIsLogin(true)}
                        >
                            Ingresar
                        </button>
                        <button
                            className={`text-sm font-bold uppercase ${!isLogin ? 'text-orange-500 border-b-2 border-orange-500' : 'text-gray-400'}`}
                            onClick={() => setIsLogin(false)}
                        >
                            Registrarse
                        </button>
                    </div>
                    {error && <div className="text-red-500 text-sm text-center font-bold">{error}</div>}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!isLogin && (
                            <>
                                <input type="text" placeholder="Nombre completo" required value={name} onChange={e => setName(e.target.value)} className="w-full p-3 bg-gray-100 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-black" />
                                <input type="number" placeholder="Edad" required min="0" value={age} onChange={e => setAge(e.target.value)} className="w-full p-3 bg-gray-100 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-black" />
                            </>
                        )}
                        <input type="email" placeholder="Correo" required value={email} onChange={e => setEmail(e.target.value)} className="w-full p-3 bg-gray-100 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-black" />
                        <input type="password" placeholder="Contraseña" required value={password} onChange={e => setPassword(e.target.value)} className="w-full p-3 bg-gray-100 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none text-black" />
                        <button type="submit" className="w-full bg-black text-white font-black py-4 rounded-xl uppercase tracking-widest hover:bg-red-600 transition-all">
                            {isLogin ? 'Entrar' : 'Registrar'}
                        </button>
                    </form>
                    <button onClick={() => setIsLoginModalOpen(false)} className="w-full text-xs font-bold text-gray-500 hover:text-black uppercase mt-4">Cerrar</button>
                </div>
            </div>
        </div>
    );
}
