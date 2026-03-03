// Este es el componente de pie de página que se muestra en la parte inferior de todas las páginas del sitio.

import React from 'react';
import { Link } from 'react-router-dom';

export default function Footer() {
    return (
        <footer className="bg-black text-white py-12 border-t-4 border-orange-500">
            <div className="max-w-7xl mx-auto px-4 text-center">
                <h2 className="text-2xl font-black italic mb-2">FERROMATERIALES <span className="text-orange-500">MJ</span></h2>
                <p className="text-gray-500 text-sm mb-6 uppercase tracking-widest">Calidad y Servicio Garantizado</p>
                <div className="text-gray-600 text-[10px] uppercase flex flex-col sm:flex-row justify-center items-center space-y-2 sm:space-y-0 sm:space-x-4">
                    <span>© {new Date().getFullYear()} - Tu ferretería de confianza</span>
                    <span className="hidden sm:inline">•</span>
                    <Link to="/admin" className="hover:text-orange-500 transition-colors">
                        Acceso Administrativo
                    </Link>
                </div>
            </div>
        </footer>
    );
}
