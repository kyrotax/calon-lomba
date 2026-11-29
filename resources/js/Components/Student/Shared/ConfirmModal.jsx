import { AlertTriangle } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import PortalModal from './PortalModal';

export default function ConfirmModal() {
    const { state, dispatch } = useStudentPortal();
    const cfg = state.confirmDialog;

    return (
        <PortalModal
            open={Boolean(cfg)}
            onClose={() => dispatch({ type: 'CLOSE_CONFIRM' })}
            title={cfg?.title || 'Konfirmasi Aksi'}
            zIndexClass="z-[75]"
            maxWidthClass="max-w-md"
            shadowClass="shadow-[6px_6px_0_#B8F818]"
        >
            {cfg && (
                <div className="space-y-4 pr-6">
                    <div className="flex items-start gap-3">
                        <span className="w-10 h-10 rounded-full bg-calo-lime text-calo-purple border-2 border-calo-purple flex items-center justify-center flex-shrink-0">
                            <AlertTriangle className="w-5 h-5" aria-hidden="true" />
                        </span>
                        <div>
                            <h2 className="font-display text-2xl uppercase text-calo-purple leading-tight">
                                {cfg.title}
                            </h2>
                            <p className="text-xs font-semibold text-[#1E1038]/80 mt-1.5 leading-relaxed">
                                {cfg.message}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2.5 pt-2">
                        <button
                            type="button"
                            onClick={() => dispatch({ type: 'CLOSE_CONFIRM' })}
                            className="px-5 py-2 rounded-full border-2 border-calo-purple/25 text-calo-purple hover:bg-calo-purpleSoft text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            Batal
                        </button>
                        <button
                            type="button"
                            onClick={() => cfg.onConfirm?.()}
                            className="btn-calo-purple px-5 py-2 rounded-full text-xs font-extrabold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                        >
                            {cfg.confirmLabel || 'Lanjutkan'}
                        </button>
                    </div>
                </div>
            )}
        </PortalModal>
    );
}
