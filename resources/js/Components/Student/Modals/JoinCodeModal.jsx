import { useEffect, useRef, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import PortalModal from '../Shared/PortalModal';

export default function JoinCodeModal({ isOpen, zIndexClass, isTopMost }) {
    const { dispatch } = useStudentPortal();
    const [code, setCode] = useState('');
    const inputRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;
        setCode('');
        const timer = setTimeout(() => inputRef.current?.focus(), 50);
        return () => clearTimeout(timer);
    }, [isOpen]);

    const close = () => dispatch({ type: 'CLOSE_MODAL', modalType: 'joinCode' });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!code.trim()) return;
        dispatch({ type: 'JOIN_BY_CODE', code });
    };

    return (
        <PortalModal
            open={isOpen}
            onClose={close}
            title="Gabung dengan Kode"
            zIndexClass={zIndexClass}
            isTopMost={isTopMost}
            maxWidthClass="max-w-md"
            shadowClass="shadow-[6px_6px_0_#B8F818]"
        >
            <div>
                <h2 className="font-display text-3xl uppercase text-calo-purple mb-1 pr-10">
                    GABUNG DENGAN KODE
                </h2>
                <p className="text-xs font-semibold text-[#1E1038]/65 mb-5">
                    Masukkan kode undangan tim dari ketua tim untuk langsung masuk ke tim &amp; grup chat.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label
                            htmlFor="joinCodeInput"
                            className="block text-xs font-extrabold uppercase text-calo-purple mb-1.5"
                        >
                            Kode Undangan Tim
                        </label>
                        <input
                            ref={inputRef}
                            id="joinCodeInput"
                            name="team_code"
                            type="text"
                            required
                            spellCheck={false}
                            autoComplete="off"
                            value={code}
                            onChange={(e) => setCode(e.target.value.toUpperCase())}
                            placeholder="Contoh: CALO-ALP103…"
                            className="w-full px-4 py-3 rounded-2xl bg-calo-purpleSoft border-2 border-calo-purple/25 font-mono text-sm font-extrabold uppercase tracking-wider text-calo-purple placeholder-calo-purple/40 focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                        />
                        <p className="text-[11px] font-semibold text-[#1E1038]/55 mt-1.5">
                            Contoh kode aktif untuk dicoba:{' '}
                            <span translate="no" className="font-mono font-extrabold text-calo-purple">
                                CALO-ALP103
                            </span>{' '}
                            atau{' '}
                            <span translate="no" className="font-mono font-extrabold text-calo-purple">
                                CALO-CYB104
                            </span>
                        </p>
                    </div>

                    <button
                        type="submit"
                        className="btn-calo-lime w-full py-3 rounded-full text-xs font-extrabold uppercase tracking-wider inline-flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    >
                        <KeyRound className="w-4 h-4" aria-hidden="true" />
                        <span>Gabung Tim Sekarang</span>
                    </button>
                </form>
            </div>
        </PortalModal>
    );
}
