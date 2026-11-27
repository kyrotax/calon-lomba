import { AnimatePresence, motion } from 'motion/react';
import { SPRING_BOUNCE } from '../../lib/motionPresets';

export default function AuthToast({ toast, onClose }) {
    const isSuccess = toast?.variant === 'success';

    return (
        <AnimatePresence>
            {toast?.message && (
                <motion.div
                    role="status"
                    aria-live="polite"
                    initial={{ opacity: 0, y: -24, scale: 0.94 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -14, scale: 0.96, transition: { duration: 0.16 } }}
                    transition={SPRING_BOUNCE}
                    className={`fixed top-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] px-4 py-3.5 rounded-2xl border-2 flex items-start justify-between gap-3 ${
                        isSuccess
                            ? 'border-calo-purpleDark bg-calo-lime text-calo-purple shadow-[5px_5px_0_#521BA6]'
                            : 'border-[#FF6B8B] bg-calo-purpleDark text-white shadow-[5px_5px_0_#FF6B8B]'
                    }`}
                >
                    <div className="flex items-start gap-2.5">
                        <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${
                                isSuccess ? 'bg-calo-purple text-calo-lime' : 'bg-[#FF6B8B] text-calo-purpleDark'
                            }`}
                        >
                            {isSuccess ? (
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                </svg>
                            ) : (
                                <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="3" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01" />
                                </svg>
                            )}
                        </span>
                        <p className="text-xs font-bold leading-relaxed">{toast.message}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup notifikasi"
                        className="p-1 rounded-lg hover:opacity-75 flex-shrink-0 cursor-pointer"
                    >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
