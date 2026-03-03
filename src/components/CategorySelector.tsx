// Muestra un selector de categorías en la parte superior de la página,
// con botones para cada categoría de productos. Franja amarilla con texto en negro

import React from 'react';
import { Hammer, HardHat, Zap, Droplets } from 'lucide-react';

export const CATEGORIES = [
    { name: 'Herramientas y Maquinaria', icon: <Hammer className="w-5 h-5" /> },
    { name: 'Construcción y Materiales', icon: <HardHat className="w-5 h-5" /> },
    { name: 'Electricidad', icon: <Zap className="w-5 h-5" /> },
    { name: 'Plomería', icon: <Droplets className="w-5 h-5" /> },
];

interface CategorySelectorProps {
    activeCategory: string;
    setActiveCategory: (cat: string) => void;
}

export default function CategorySelector({ activeCategory, setActiveCategory }: CategorySelectorProps) {
    return (
        <div className="bg-yellow-400 shadow-md">
            <div className="max-w-7xl mx-auto px-4 overflow-x-auto">
                <div className="flex space-x-4 py-3 whitespace-nowrap justify-center">
                    <button
                        onClick={() => setActiveCategory('Todas')}
                        className={`px-4 py-1 rounded-full font-bold text-xs uppercase transition-all ${activeCategory === 'Todas' ? 'bg-black text-white' : 'text-black hover:bg-black/10'
                            }`}
                    >
                        Todas
                    </button>
                    {CATEGORIES.map(cat => (
                        <button
                            key={cat.name}
                            onClick={() => setActiveCategory(cat.name)}
                            className={`flex items-center space-x-2 px-4 py-1 rounded-full font-bold text-xs uppercase transition-all ${activeCategory === cat.name ? 'bg-black text-white' : 'text-black hover:bg-black/10'
                                }`}
                        >
                            {cat.icon}
                            <span>{cat.name}</span>
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
