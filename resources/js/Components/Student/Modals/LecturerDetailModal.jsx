import { ExternalLink, MapPin, User } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import PortalModal from '../Shared/PortalModal';

export default function LecturerDetailModal({ modalProps, zIndexClass, isTopMost }) {
    const { state, dispatch, copyText } = useStudentPortal();
    const d = modalProps?.dosenId ? state.lecturers.find((x) => x.id === modalProps.dosenId) : null;
    const close = () => dispatch({ type: 'CLOSE_MODAL', modalType: 'lecturerDetail' });

    return (
        <PortalModal
            open={Boolean(d)}
            onClose={close}
            title={d ? `Detail Dosen ${d.name}` : 'Detail Dosen Pembimbing'}
            zIndexClass={zIndexClass}
            isTopMost={isTopMost}
            maxWidthClass="max-w-3xl"
            shadowClass="shadow-[6px_6px_0_#B8F818]"
            stickyClose
        >
            {d && (
                <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-5 pr-10">
                        <div className="w-20 h-20 rounded-2xl bg-calo-purpleSoft border border-calo-purple/20 text-calo-purple/55 flex items-center justify-center flex-shrink-0">
                            <User className="w-11 h-11" strokeWidth={1.6} aria-hidden="true" />
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                            <div className="text-xs font-mono font-bold text-[#1E1038]/60">NIP {d.nip}</div>
                            <h2 className="font-condensed font-extrabold text-3xl text-[#1E1038] leading-tight">
                                {d.name}
                            </h2>
                            <p className="text-xs font-bold text-calo-purple">
                                {d.titleRank} · Prodi {d.prodi}, {d.faculty}
                            </p>
                            <div className="pt-1">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-calo-lime text-calo-purple border border-calo-purple text-xs font-extrabold">
                                    <MapPin className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                                    <span>{d.room}</span>
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="py-4 border-y border-calo-purple/15 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex flex-wrap items-center gap-4 sm:gap-5 text-xs tabular-nums">
                            <div>
                                <span className="font-extrabold text-[#1E1038] text-base">{d.publicationsCount}</span>
                                <span className="font-semibold text-[#1E1038]/60 ml-1">Publikasi</span>
                            </div>
                            <span className="text-calo-purple/25" aria-hidden="true">
                                ·
                            </span>
                            <div>
                                <span className="font-extrabold text-[#1E1038] text-base">{d.scopusCount}</span>
                                <span className="font-semibold text-[#1E1038]/60 ml-1">Scopus</span>
                            </div>
                            <span className="text-calo-purple/25" aria-hidden="true">
                                ·
                            </span>
                            <div className="font-extrabold text-calo-purple">{d.sintaScore}</div>
                            <span className="text-calo-purple/25" aria-hidden="true">
                                ·
                            </span>
                            <div>
                                <span className="font-semibold text-[#1E1038]/60 mr-1">H-Index</span>
                                <span className="font-extrabold text-[#1E1038] text-base">{d.hIndex}</span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <a
                                href={d.scholarUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 rounded-full bg-calo-purpleSoft hover:bg-calo-lime text-calo-purple font-extrabold text-[11px] inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            >
                                <span>Google Scholar</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                            <a
                                href={d.sintaUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="px-3 py-1.5 rounded-full bg-calo-purpleSoft hover:bg-calo-lime text-calo-purple font-extrabold text-[11px] inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            >
                                <span>SINTA</span>
                                <ExternalLink className="w-3 h-3" aria-hidden="true" />
                            </a>
                            <button
                                type="button"
                                onClick={() => copyText(d.email, 'Email disalin')}
                                className="btn-calo-purple px-4 py-1.5 rounded-full text-xs font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                            >
                                Salin Email
                            </button>
                        </div>
                    </div>

                    <div className="space-y-4">
                        <div className="space-y-1.5">
                            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-calo-purple">
                                Profil &amp; Fokus Riset
                            </h3>
                            <p className="text-xs sm:text-sm font-medium text-[#1E1038]/85 leading-relaxed">{d.bio}</p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                            <div>
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E1038]/50 block">
                                    Pendidikan Terakhir
                                </span>
                                <span className="font-bold text-[#1E1038]">{d.education}</span>
                            </div>
                            <div>
                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#1E1038]/50 block">
                                    Email Kampus
                                </span>
                                <span className="font-bold text-calo-purple break-all">{d.email}</span>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            {d.bidangs.map((b) => (
                                <span
                                    key={b}
                                    className="px-3 py-1 rounded-full bg-calo-lime text-calo-purple text-xs font-extrabold"
                                >
                                    {b}
                                </span>
                            ))}
                            <span className="text-xs font-semibold text-[#1E1038]/70">{d.focusSummary}</span>
                        </div>
                    </div>

                    <div className="pt-4 border-t border-calo-purple/15 space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-[11px] font-extrabold uppercase tracking-wider text-calo-purple">
                                Publikasi Terpilih
                            </h3>
                            <span className="text-[10px] font-semibold text-[#1E1038]/50">
                                Data referensi kurasi direktori dosen
                            </span>
                        </div>
                        <div className="divide-y divide-calo-purple/12">
                            {d.publications.map((pub, idx) => (
                                <div key={`${pub.title}-${idx}`} className="py-3 first:pt-1 last:pb-0 space-y-1">
                                    <div className="text-xs sm:text-sm font-extrabold text-[#1E1038] leading-snug">
                                        {pub.title}
                                    </div>
                                    <div className="flex flex-wrap items-center gap-2 text-[11px]">
                                        <span className="px-2 py-0.5 rounded-full bg-calo-purpleSoft text-calo-purple font-extrabold">
                                            {pub.indexBadge}
                                        </span>
                                        <span className="font-bold text-[#1E1038]/65">
                                            {pub.venue} · {pub.year}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </PortalModal>
    );
}
