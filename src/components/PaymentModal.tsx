import React, { useState } from 'react';

interface PaymentModalProps {
    isOpen: boolean;
    total: number;
    onClose: () => void;
    onPay: (cardData: {
        cardNumber: string;
        cardHolder: string;
        expMonth: string;
        expYear: string;
        cvv: string;
    }) => Promise<void>;
}

export default function PaymentModal({ isOpen, total, onClose, onPay }: PaymentModalProps) {
    const [cardNumber, setCardNumber] = useState('');
    const [cardHolder, setCardHolder] = useState('');
    const [expMonth, setExpMonth] = useState('');
    const [expYear, setExpYear] = useState('');
    const [cvv, setCvv] = useState('');
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState('');

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (processing) return;
        setError('');

        // Validación básica en frontend antes de enviar la petición
        const digitsOnly = cardNumber.replace(/\D/g, '');
        if (digitsOnly.length < 13 || digitsOnly.length > 19) {
            setError('Número de tarjeta inválido.');
            return;
        }
        if (!cardHolder.trim()) {
            setError('El nombre del titular es obligatorio.');
            return;
        }
        if (!/^\d{1,2}$/.test(expMonth) || Number(expMonth) < 1 || Number(expMonth) > 12) {
            setError('Mes de expiración inválido.');
            return;
        }
        if (!/^\d{4}$/.test(expYear)) {
            setError('Año de expiración inválido.');
            return;
        }
        if (!/^\d{3,4}$/.test(cvv)) {
            setError('CVV inválido.');
            return;
        }

        setProcessing(true);
        try {
            await onPay({
                cardNumber,
                cardHolder,
                expMonth,
                expYear,
                cvv
            });
            onClose();
        } catch (err: any) {
            setError(err.message || 'No se pudo procesar el pago.');
        } finally {
            setProcessing(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md">
            <div className="bg-white w-full max-w-md rounded-3xl shadow-2xl overflow-hidden text-black">
                <div className="px-6 pt-6 pb-3 border-b border-gray-100">
                    <h2 className="text-xl font-black uppercase italic">Pago con Tarjeta</h2>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    {error && (
                        <div className="bg-red-50 text-red-600 text-sm font-bold px-3 py-2 rounded-xl">
                            {error}
                        </div>
                    )}
                    <div>
                        <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                            Número de tarjeta
                        </label>
                        <input
                            type="text"
                            value={cardNumber}
                            onChange={(e) => setCardNumber(e.target.value)}
                            className="w-full p-3 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="4111 1111 1111 1111"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                            Nombre del titular
                        </label>
                        <input
                            type="text"
                            value={cardHolder}
                            onChange={(e) => setCardHolder(e.target.value)}
                            className="w-full p-3 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-orange-500"
                            placeholder="Nombre Apellido"
                            required
                        />
                    </div>
                    <div className="grid grid-cols-3 gap-3">
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                                Mes
                            </label>
                            <input
                                type="text"
                                value={expMonth}
                                onChange={(e) => setExpMonth(e.target.value)}
                                className="w-full p-3 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-orange-500"
                                placeholder="MM"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                                Año
                            </label>
                            <input
                                type="text"
                                value={expYear}
                                onChange={(e) => setExpYear(e.target.value)}
                                className="w-full p-3 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-orange-500"
                                placeholder="AAAA"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-xs font-bold uppercase text-gray-600 mb-1">
                                CVV
                            </label>
                            <input
                                type="password"
                                value={cvv}
                                onChange={(e) => setCvv(e.target.value)}
                                className="w-full p-3 border border-gray-200 rounded-xl text-sm outline-none focus:ring-2 focus:ring-orange-500"
                                placeholder="123"
                                required
                            />
                        </div>
                    </div>

                    <div className="pt-2 border-t border-gray-100 mt-2">
                        <div className="flex justify-between items-center mb-3">
                            <span className="text-xs font-bold uppercase text-gray-600">Total</span>
                            <span className="text-2xl font-black">${total.toFixed(0)}</span>
                        </div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="w-full bg-black text-white font-black py-3 rounded-xl uppercase tracking-widest text-sm hover:bg-orange-600 transition-colors disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            {processing ? 'Procesando pago...' : 'Confirmar Pago'}
                        </button>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={processing}
                            className="w-full mt-3 text-xs font-bold text-gray-500 hover:text-black uppercase"
                        >
                            Cancelar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

