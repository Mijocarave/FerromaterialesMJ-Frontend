// Este es el modal de login que se muestra al hacer click en el icono de usuario en la barra de navegación.

import React from 'react';
import { User } from 'lucide-react';

interface LoginModalProps {
    isLoginModalOpen: boolean;
    setIsLoginModalOpen: (open: boolean) => void;
}

export default function LoginModal({ isLoginModalOpen, setIsLoginModalOpen }: LoginModalProps) {
    if (!isLoginModalOpen) return null;

    return (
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
    );
}
