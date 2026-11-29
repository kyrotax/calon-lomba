import { useEffect } from 'react';
import { X } from 'lucide-react';

export default function PortalModal({
    open,
    onClose,
    title,
    zIndexClass = 'z-50',
    maxWidthClass = 'max-w-lg',
    shadowClass = 'shadow-[6px_6px_0_#6D28D0]',
    stickyClose = false,
    isTopMost = true,
    children,
}) {
    useEffect(() => {
        if (!open || !isTopMost) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') {
                onClose();
            }
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [open, isTopMost, onClose]);

    if (!open) return null;

    return (
        <div
            className={`fixed inset-0 ${zIndexClass} flex items-center justify-center p-4 bg-[#1E1038]/60 overscroll-contain`}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
        >
            <div
                className={`student-portal-scroll relative w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto overscroll-contain rounded-3xl bg-white border-2 border-calo-purple ${shadowClass} p-5 sm:p-6`}
            >
                <button
                    type="button"
                    onClick={onClose}
                    aria-label="Tutup modal"
                    className={`${
                        stickyClose ? 'sticky top-0 float-right z-30 border-2 border-calo-purple shadow-sm' : 'absolute top-4 right-4 z-20'
                    } w-9 h-9 rounded-full bg-calo-lime text-calo-purple hover:bg-calo-purple hover:text-calo-lime font-extrabold flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple`}
                >
                    <X className="w-4 h-4" strokeWidth={2.8} aria-hidden="true" />
                </button>
                <div className={stickyClose ? 'clear-both' : ''}>{children}</div>
            </div>
        </div>
    );
}
