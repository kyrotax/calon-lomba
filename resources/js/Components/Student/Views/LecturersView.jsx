import { useState } from 'react';
import { ChevronDown, User } from 'lucide-react';
import { BIDANG_LIST } from '../../../data/student';
import { useStudentPortal } from '../../../hooks/useStudentPortal';

export default function LecturersView() {
    const { state, dispatch } = useStudentPortal();
    const [searchQuery, setSearchQuery] = useState('');
    const [bidangFilter, setBidangFilter] = useState('semua');

    const q = searchQuery.trim().toLowerCase();
    const list = state.lecturers.filter((d) => {
        const categories = Array.isArray(d.kategori_lomba) ? d.kategori_lomba : [];
        const matchBid = bidangFilter === 'semua' || categories.includes(bidangFilter);
        const matchQ =
            !q ||
            (d.nama || '').toLowerCase().includes(q) ||
            (d.nip || '').toLowerCase().includes(q) ||
            (d.program_studi || '').toLowerCase().includes(q) ||
            (d.fakultas || '').toLowerCase().includes(q) ||
            (d.keahlian || '').toLowerCase().includes(q) ||
            categories.some((b) => String(b).toLowerCase().includes(q));
        return matchBid && matchQ;
    });

    const openDetail = (dosenId) =>
        dispatch({ type: 'OPEN_MODAL', modalType: 'lecturerDetail', props: { dosenId } });

    return (
        <section className="max-w-[1040px] mx-auto space-y-6" aria-label="Direktori Dosen Pembimbing">
            <div className="pb-4 border-b border-calo-purple/15 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                <div>
                    <h1 className="font-display text-3xl uppercase text-calo-purple">DIREKTORI DOSEN PEMBIMBING</h1>
                    <p className="text-xs font-semibold text-[#1E1038]/65 mt-1">
                        Temukan dosen pembimbing sesuai bidang lomba, prodi, dan rekam jejak publikasi.
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                    <label htmlFor="dosenSearchInput" className="sr-only">
                        Cari nama, NIP, prodi, atau bidang dosen
                    </label>
                    <input
                        id="dosenSearchInput"
                        name="dosen_search"
                        type="search"
                        autoComplete="off"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Cari nama, NIP, prodi, bidang…"
                        className="px-4 py-2 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/15 focus:border-calo-purple text-xs font-bold text-[#1E1038] placeholder-calo-purple/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple w-full sm:w-56"
                    />
                    <label htmlFor="dosenBidangFilter" className="sr-only">
                        Filter bidang dosen
                    </label>
                    <div className="relative inline-flex items-center">
                        <select
                            id="dosenBidangFilter"
                            name="dosen_bidang"
                            value={bidangFilter}
                            onChange={(e) => setBidangFilter(e.target.value)}
                            className="appearance-none pl-4 pr-9 py-2 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/15 focus:border-calo-purple focus:outline-none text-xs font-extrabold text-calo-purple cursor-pointer transition-colors"
                        >
                            <option value="semua">Semua Bidang</option>
                            {BIDANG_LIST.map((b) => (
                                <option key={b} value={b}>
                                    {b}
                                </option>
                            ))}
                        </select>
                        <ChevronDown
                            className="w-3.5 h-3.5 text-calo-purple pointer-events-none absolute right-3.5"
                            aria-hidden="true"
                        />
                    </div>
                </div>
            </div>

            {list.length === 0 ? (
                <div className="py-12 text-center text-sm font-bold text-calo-purple">
                    Tidak ada dosen pembimbing yang cocok dengan pencarian.
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                    {list.map((d) => (
                        <article
                            key={d.id}
                            role="button"
                            tabIndex={0}
                            onClick={() => openDetail(d.id)}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    openDetail(d.id);
                                }
                            }}
                            aria-label={`Lihat detail dosen ${d.nama}`}
                            className="dosen-card cursor-pointer rounded-[28px] overflow-hidden relative aspect-[3/4] min-h-[370px] bg-calo-purpleSoft border-2 border-calo-purple/20 hover:border-calo-purple shadow-sm hover:shadow-[0_14px_30px_rgba(109,40,208,0.18)] flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            <div className="flex-1 flex items-center justify-center relative bg-calo-purpleSoft overflow-hidden pt-4 pb-20">
                                {d.foto_path ? (
                                    <img
                                        src={d.foto_path}
                                        alt={d.nama}
                                        className="w-36 h-36 sm:w-40 sm:h-40 rounded-full object-cover border-2 border-calo-purple/15"
                                    />
                                ) : (
                                    <div className="w-36 h-36 sm:w-40 sm:h-40 rounded-full bg-white/80 border-2 border-calo-purple/15 flex items-center justify-center text-calo-purple/45">
                                        <User className="w-20 h-20" strokeWidth={1.5} aria-hidden="true" />
                                    </div>
                                )}
                            </div>

                            <div className="absolute inset-x-0 bottom-0 pt-24 pb-5 px-5 bg-gradient-to-t from-[#3E1282] via-[#6D28D0]/95 to-transparent text-white">
                                <h2 className="font-extrabold text-xl text-white leading-snug">{d.nama}</h2>
                                <p className="text-xs text-white/90 font-medium leading-relaxed mt-1.5 line-clamp-3">
                                    Dosen {d.program_studi} | Fokus {(d.kategori_lomba || []).join(', ')}
                                    {d.keahlian ? ` — ${d.keahlian}` : ''}
                                </p>
                                <div className="mt-4 flex items-center justify-end">
                                    <button
                                        type="button"
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            openDetail(d.id);
                                        }}
                                        className="px-6 py-2.5 rounded-full bg-white hover:bg-calo-lime text-[#1E1038] hover:text-calo-purple font-extrabold text-xs tracking-wide shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                                    >
                                        Detail
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </section>
    );
}
