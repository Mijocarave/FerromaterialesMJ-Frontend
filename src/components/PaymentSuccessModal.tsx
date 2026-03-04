import { useEffect, useState } from 'react';

interface PaymentSuccessModalProps {
    isOpen: boolean;
    onClose: () => void;
    paymentReference: string;
    total: number;
}

export default function PaymentSuccessModal({ isOpen, onClose, paymentReference, total }: PaymentSuccessModalProps) {
    const [show, setShow] = useState(false);
    const [checkVisible, setCheckVisible] = useState(false);
    const [detailsVisible, setDetailsVisible] = useState(false);

    useEffect(() => {
        if (isOpen) {
            // Staggered animation sequence
            setTimeout(() => setShow(true), 50);
            setTimeout(() => setCheckVisible(true), 400);
            setTimeout(() => setDetailsVisible(true), 800);
        } else {
            setShow(false);
            setCheckVisible(false);
            setDetailsVisible(false);
        }
    }, [isOpen]);

    if (!isOpen) return null;

    const now = new Date();
    const dateStr = now.toLocaleDateString('es-MX', {
        year: 'numeric', month: 'long', day: 'numeric'
    });
    const timeStr = now.toLocaleTimeString('es-MX', {
        hour: '2-digit', minute: '2-digit'
    });

    return (
        <div className={`fixed inset-0 z-[80] flex items-center justify-center p-4 transition-all duration-500 ${show ? 'bg-black/70 backdrop-blur-md' : 'bg-transparent'}`}>
            <div
                className={`bg-white w-full max-w-sm rounded-3xl shadow-2xl overflow-hidden text-black transition-all duration-500 ${show ? 'scale-100 opacity-100' : 'scale-75 opacity-0'}`}
            >
                {/* Success Header with animated gradient */}
                <div
                    className="relative px-6 pt-8 pb-6 text-center text-white overflow-hidden"
                    style={{
                        background: 'linear-gradient(135deg, #10b981, #059669, #047857)'
                    }}
                >
                    {/* Decorative circles */}
                    <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full opacity-20"
                        style={{ background: 'radial-gradient(circle, white, transparent)' }} />
                    <div className="absolute -bottom-4 -left-4 w-24 h-24 rounded-full opacity-15"
                        style={{ background: 'radial-gradient(circle, white, transparent)' }} />

                    {/* Animated check icon */}
                    <div className={`mx-auto mb-4 w-20 h-20 rounded-full border-4 border-white/40 flex items-center justify-center transition-all duration-700 ${checkVisible ? 'scale-100 opacity-100' : 'scale-0 opacity-0'}`}
                        style={{ background: 'rgba(255,255,255,0.2)', backdropFilter: 'blur(10px)' }}
                    >
                        <svg
                            className={`w-10 h-10 text-white transition-all duration-500 ${checkVisible ? 'opacity-100' : 'opacity-0'}`}
                            fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}
                        >
                            <path
                                strokeLinecap="round" strokeLinejoin="round"
                                d="M5 13l4 4L19 7"
                                style={{
                                    strokeDasharray: 24,
                                    strokeDashoffset: checkVisible ? 0 : 24,
                                    transition: 'stroke-dashoffset 0.6s ease 0.3s'
                                }}
                            />
                        </svg>
                    </div>

                    <h2 className={`text-xl font-black uppercase tracking-wider transition-all duration-500 ${checkVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                        ¡Pago Exitoso!
                    </h2>
                    <p className={`text-sm text-white/80 mt-1 transition-all duration-500 delay-100 ${checkVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
                        Tu compra ha sido procesada correctamente
                    </p>
                </div>

                {/* Payment details */}
                <div className={`p-6 space-y-4 transition-all duration-500 ${detailsVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
                    <div className="bg-gray-50 rounded-2xl p-4 space-y-3">
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">Total Pagado</span>
                            <span className="text-2xl font-black text-emerald-600">${total.toFixed(0)}</span>
                        </div>
                        <div className="h-px bg-gray-200" />
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">Referencia</span>
                            <span className="text-xs font-mono font-bold text-gray-700 bg-gray-200 px-2 py-1 rounded-lg">{paymentReference}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">Fecha</span>
                            <span className="text-xs font-bold text-gray-600">{dateStr}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">Hora</span>
                            <span className="text-xs font-bold text-gray-600">{timeStr}</span>
                        </div>
                        <div className="flex justify-between items-center">
                            <span className="text-xs font-bold uppercase text-gray-400 tracking-wider">Método</span>
                            <span className="text-xs font-bold text-gray-600 flex items-center gap-1">
                                <svg className="w-4 h-4 text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                                </svg>
                                Tarjeta de crédito/débito
                            </span>
                        </div>
                    </div>

                    <p className="text-xs text-gray-400 text-center leading-relaxed">
                        Recibirás un correo de confirmación con los detalles de tu compra.
                    </p>

                    <button
                        onClick={onClose}
                        className="w-full bg-black text-white font-black py-3 rounded-xl uppercase tracking-widest text-sm hover:bg-emerald-600 transition-colors"
                    >
                        Continuar Comprando
                    </button>
                </div>
            </div>
        </div>
    );
}
