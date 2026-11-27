import React, { useEffect } from 'react';
import { X } from 'lucide-react';

export default function SlideOverDrawer({ terbuka, onTutup, judul, subjudul, children }) {
    useEffect(() => {
        if (!terbuka) return;
        const handleKeyDown = (e) => {
            if (e.key === 'Escape') onTutup();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [terbuka, onTutup]);

    if (!terbuka) return null;

    return (
        <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true" aria-label={judul}>
            <div
                className="fixed inset-0 bg-slate-900/45 backdrop-blur-xs transition-opacity motion-reduce:transition-none"
                onClick={onTutup}
            />
            <div className="relative z-10 flex h-full w-full max-w-lg flex-col border-l border-[#E2E8F0] bg-white shadow-2xl transition-transform duration-200 motion-reduce:transition-none">
                <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] px-5 py-4">
                    <div>
                        <h2 className="text-base font-bold text-[#0F172A]">{judul}</h2>
                        {subjudul && <p className="mt-0.5 text-xs text-[#64748B]">{subjudul}</p>}
                    </div>
                    <button
                        type="button"
                        onClick={onTutup}
                        aria-label="Tutup panel"
                        title="Tutup"
                        className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:bg-slate-100 hover:text-[#0F172A]"
                    >
                        <X className="h-4 w-4" />
                    </button>
                </div>
                <div className="flex-1 overflow-y-auto p-5">{children}</div>
            </div>
        </div>
    );
}
