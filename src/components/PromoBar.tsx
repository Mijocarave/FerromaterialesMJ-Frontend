// Este es el componente de barra promocional que se muestra en la parte superior de la página, debajo de la barra de navegación.
// Muestra un mensaje de promoción o descuento especial. Franja roja con texto en blanco.

import React from 'react';

export default function PromoBar() {
    return (
        <div className="bg-red-600 text-white text-center py-1 text-sm font-bold uppercase tracking-wider">
            ¡Grandes descuentos este mes en Materiales de Construcción!
        </div>
    );
}
