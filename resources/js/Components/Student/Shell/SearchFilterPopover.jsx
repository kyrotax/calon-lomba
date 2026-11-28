import { useEffect, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { BIDANG_LIST } from '../../../data/student';
import { useStudentPortal } from '../../../hooks/useStudentPortal';

export default function SearchFilterPopover({ showMobileChipsStrip = false }) {
    const { state, dispatch } = useStudentPortal();
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);

    useEffect(() => {
        if (!open) return undefined;
        const onDocClick = (e) => {
            if (wrapRef.current && !wrapRef.current.contains(e.target)) {
                setOpen(false);
            }
        };
        const onKey = (e) => {
            if (e.key === 'Escape') setOpen(false);
        };
        document.addEventListener('click', onDocClick);
        window.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('click', onDocClick);
            window.removeEventListener('keydown', onKey);
        };
    }, [open]);

    const hasBidang = state.bidangFilter !== 'semua';
    const hasAdvisor = state.advisorFilter !== 'all';
    const hasActiveChips = hasBidang || hasAdvisor;

    const handleSearchChange = (e) => {
        dispatch({ type: 'SET_FILTER', key: 'globalSearch', value: e.target.value });
        if (state.activeView !== 'catalog') {
            dispatch({ type: 'SWITCH_VIEW', view: 'catalog' });
        }
    };

    const setBidang = (value) => {
        dispatch({ type: 'SET_FILTER', key: 'bidangFilter', value });
        if (state.activeView !== 'catalog') {
            dispatch({ type: 'SWITCH_VIEW', view: 'catalog' });
        }
    };

    const setAdvisor = (value) => {
        dispatch({ type: 'SET_FILTER', key: 'advisorFilter', value });
        if (state.activeView !== 'catalog') {
            dispatch({ type: 'SWITCH_VIEW', view: 'catalog' });
        }
    };

    const renderChips = (compact = false) => (
        <>
            {hasBidang && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-calo-purple text-calo-lime text-[11px] font-extrabold">
                    <span>{state.bidangFilter}</span>
                    <button
                        type="button"
                        onClick={() => setBidang('semua')}
                        aria-label={`Hapus filter bidang ${state.bidangFilter}`}
                        className="rounded-full hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                    >
                        <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                </span>
            )}
            {hasAdvisor && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-calo-lime text-calo-purple border border-calo-purple text-[11px] font-extrabold">
                    <span>{state.advisorFilter === 'yes' ? 'Dengan Dosen' : 'Tanpa Dosen'}</span>
                    <button
                        type="button"
                        onClick={() => setAdvisor('all')}
                        aria-label="Hapus filter pembimbing"
                        className="rounded-full hover:text-calo-purpleDark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    >
                        <X className="w-3 h-3" aria-hidden="true" />
                    </button>
                </span>
            )}
            {compact && hasActiveChips && (
                <button
                    type="button"
                    onClick={() => {
                        setBidang('semua');
                        setAdvisor('all');
                    }}
                    className="text-[11px] font-extrabold text-calo-purple underline ml-auto focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded"
                >
                    Reset
                </button>
            )}
        </>
    );

    if (showMobileChipsStrip) {
        if (!hasActiveChips) return null;
        return (
            <div className="sm:hidden w-full bg-white border-b border-calo-purple/15 px-4 py-2 flex flex-wrap items-center gap-1.5">
                {renderChips(true)}
            </div>
        );
    }

    return (
        <div ref={wrapRef} className="flex-1 max-w-[620px] mx-auto relative min-w-0">
            <div className="flex items-center w-full pl-3.5 sm:pl-4 pr-1.5 sm:pr-2 py-1.5 rounded-full bg-calo-purpleSoft border-2 border-transparent focus-within:border-calo-purple focus-within:bg-white transition-colors gap-2">
                <Search className="w-4 h-4 text-calo-purple flex-shrink-0" aria-hidden="true" />

                {hasActiveChips && (
                    <div className="hidden sm:flex items-center gap-1.5 flex-shrink-0">{renderChips(false)}</div>
                )}

                <label htmlFor="globalSearch" className="sr-only">
                    Cari lomba, bidang, penyelenggara, atau tim di CaLo
                </label>
                <input
                    id="globalSearch"
                    name="global_search"
                    type="search"
                    value={state.globalSearch}
                    onChange={handleSearchChange}
                    autoComplete="off"
                    placeholder="Cari lomba, bidang, penyelenggara, atau tim…"
                    className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm font-semibold text-[#1E1038] placeholder-calo-purple/50 focus:outline-none py-1"
                />

                <button
                    type="button"
                    onClick={() => setOpen((prev) => !prev)}
                    title="Filter Bidang & Kebutuhan Dosen"
                    aria-label="Filter postingan"
                    aria-expanded={open}
                    className={`relative px-2.5 sm:px-3 py-1.5 rounded-full border border-calo-purple/20 inline-flex items-center gap-1.5 text-xs font-extrabold transition-colors flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple ${
                        open || hasActiveChips
                            ? 'bg-calo-lime text-calo-purple'
                            : 'bg-white hover:bg-calo-lime text-calo-purple'
                    }`}
                >
                    <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">Filter</span>
                    {hasActiveChips && (
                        <span className="sm:hidden w-2 h-2 rounded-full bg-calo-purple" aria-hidden="true" />
                    )}
                </button>
            </div>

            {open && (
                <div
                    role="region"
                    aria-label="Filter Lomba"
                    className="absolute right-0 mt-2 w-72 max-w-[calc(100vw-2rem)] p-3 rounded-2xl bg-white border-2 border-calo-purple shadow-[5px_5px_0_#6D28D0] z-50 space-y-3"
                >
                    <div>
                        <div className="px-1.5 pb-1.5 text-[10px] font-extrabold uppercase tracking-wider text-calo-purple/75">
                            Filter Bidang Lomba
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                            {['semua', ...BIDANG_LIST].map((b) => {
                                const act = state.bidangFilter === b;
                                return (
                                    <button
                                        key={b}
                                        type="button"
                                        onClick={() => setBidang(b)}
                                        className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple ${
                                            act
                                                ? 'bg-calo-lime text-calo-purple border border-calo-purple'
                                                : 'bg-calo-purpleSoft text-[#1E1038] hover:bg-calo-purple/10'
                                        }`}
                                    >
                                        {b === 'semua' ? 'Semua' : b}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    <div className="border-t border-calo-purple/15 pt-2.5">
                        <div className="px-1.5 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-calo-purple/75">
                            Kebutuhan Pembimbing
                        </div>
                        <div className="space-y-1">
                            {[
                                { val: 'all', label: 'Semua Lomba' },
                                { val: 'yes', label: 'Dengan Dosen' },
                                { val: 'no', label: 'Tanpa Dosen' },
                            ].map((opt) => {
                                const act = state.advisorFilter === opt.val;
                                return (
                                    <button
                                        key={opt.val}
                                        type="button"
                                        onClick={() => setAdvisor(opt.val)}
                                        className={`w-full text-left px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center justify-between transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple ${
                                            act ? 'bg-calo-lime text-calo-purple' : 'text-[#1E1038] hover:bg-calo-purpleSoft'
                                        }`}
                                    >
                                        <span>{opt.label}</span>
                                        {act && <span aria-hidden="true">✓</span>}
                                    </button>
                                );
                            })}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
