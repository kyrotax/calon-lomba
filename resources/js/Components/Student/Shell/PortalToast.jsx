import { X } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';

export default function PortalToast() {
    const { state, dispatch } = useStudentPortal();
    if (!state.toast) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed top-20 right-4 sm:right-5 z-[80] max-w-sm px-4 py-3 rounded-2xl border-2 border-calo-lime bg-calo-purpleDark text-white shadow-[4px_4px_0_#B8F818] flex items-center justify-between gap-3"
        >
            <p className="text-xs font-bold leading-snug">{state.toast.message}</p>
            <button
                type="button"
                onClick={() => dispatch({ type: 'HIDE_TOAST' })}
                aria-label="Tutup notifikasi"
                className="text-calo-lime hover:text-white rounded-full p-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
            >
                <X className="w-4 h-4" aria-hidden="true" />
            </button>
        </div>
    );
}
