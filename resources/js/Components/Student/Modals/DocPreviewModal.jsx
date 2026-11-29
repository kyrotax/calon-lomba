import { ExternalLink, FileCheck2 } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import PortalModal from '../Shared/PortalModal';

export default function DocPreviewModal({ modalProps, zIndexClass, isTopMost }) {
    const { dispatch, students } = useStudentPortal();
    const user = modalProps?.userId ? students[modalProps.userId] : null;
    const pc = user?.pastComps?.find((x) => x.id === modalProps?.pastCompId) || null;

    const close = () => dispatch({ type: 'CLOSE_MODAL', modalType: 'docPreview' });

    return (
        <PortalModal
            open={Boolean(user && pc)}
            onClose={close}
            title={pc?.title || 'Pratinjau Dokumen'}
            zIndexClass={zIndexClass}
            isTopMost={isTopMost}
            maxWidthClass="max-w-2xl"
            shadowClass="shadow-[6px_6px_0_#B8F818]"
        >
            {user && pc && (
                <div className="space-y-4">
                    <div className="pr-10">
                        <div className="flex flex-wrap items-center gap-2 mb-1">
                            <span className="px-2.5 py-0.5 rounded-full bg-calo-purpleSoft text-calo-purple text-[10px] font-extrabold">
                                {pc.year}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-calo-lime text-calo-purple text-[10px] font-extrabold">
                                {pc.badge}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-white border border-calo-purple/25 text-calo-purple text-[10px] font-bold">
                                Lampiran Mandiri Mahasiswa
                            </span>
                        </div>
                        <h2 className="font-display text-2xl sm:text-3xl uppercase text-calo-purple leading-tight">
                            {pc.title}
                        </h2>
                        <p className="text-xs font-bold text-[#1E1038]/65 mt-0.5">
                            {pc.meta} · File: {pc.docName || 'Belum ada file'}
                        </p>
                    </div>

                    {pc.docUrl && pc.docType?.startsWith('image/') ? (
                        <div className="rounded-2xl overflow-hidden bg-calo-purpleSoft border border-calo-purple/20 p-3 flex justify-center">
                            <img
                                src={pc.docUrl}
                                alt={pc.docName || pc.title}
                                width={640}
                                height={420}
                                className="max-h-[420px] w-auto object-contain rounded-xl"
                            />
                        </div>
                    ) : pc.docUrl && pc.docType === 'application/pdf' ? (
                        <div className="space-y-2.5">
                            <iframe
                                src={pc.docUrl}
                                title={pc.docName || pc.title}
                                className="w-full h-[360px] sm:h-[420px] rounded-2xl border-2 border-calo-purple/20 bg-calo-purpleSoft"
                            />
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-semibold text-[#1E1038]/60">
                                    Jika pratinjau PDF tidak tampil di browser mobile, buka langsung di tab baru.
                                </span>
                                <a
                                    href={pc.docUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="btn-calo-purple px-4 py-1.5 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                                >
                                    <span>Buka PDF di Tab Baru</span>
                                    <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                                </a>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-3xl border-2 border-calo-purple bg-calo-purpleSoft p-5 sm:p-8 space-y-5 relative overflow-hidden">
                            <div className="absolute -right-8 -top-8 w-28 h-28 rounded-full bg-calo-lime/40" aria-hidden="true" />
                            <div className="flex items-center justify-between gap-3 border-b border-calo-purple/20 pb-4 relative z-10">
                                <div>
                                    <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-calo-purple">
                                        Pratinjau Dokumen Sertifikat / Lampiran
                                    </div>
                                    <div className="font-display text-2xl uppercase text-calo-purple mt-1">
                                        BUKTI PARTISIPASI KOMPETISI
                                    </div>
                                </div>
                                <span className="px-3 py-1 rounded-full bg-calo-lime text-calo-purple border border-calo-purple text-xs font-extrabold">
                                    {pc.year}
                                </span>
                            </div>

                            <div className="bg-white rounded-2xl border border-calo-purple/15 p-5 space-y-2 relative z-10">
                                <div className="text-[11px] font-bold text-[#1E1038]/60">Dilampirkan oleh</div>
                                <div className="font-condensed font-extrabold text-2xl text-[#1E1038]">
                                    {user.name}{' '}
                                    <span className="text-xs font-bold text-calo-purple">({user.nim})</span>
                                </div>
                                <div className="text-xs font-bold text-[#1E1038]/75 pt-1">
                                    Sebagai{' '}
                                    <span className="px-2.5 py-0.5 rounded-full bg-calo-purple text-calo-lime text-[11px] font-extrabold">
                                        {pc.badge}
                                    </span>{' '}
                                    pada:
                                </div>
                                <div className="font-extrabold text-base text-calo-purple">{pc.title}</div>
                                <div className="text-xs font-semibold text-[#1E1038]/75">{pc.meta}</div>
                                {pc.docNote && (
                                    <p className="text-[11px] font-medium text-[#1E1038]/60 pt-2 border-t border-calo-purple/10">
                                        {pc.docNote}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-bold text-calo-purple relative z-10">
                                <span className="inline-flex items-center gap-1.5">
                                    <FileCheck2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                                    <span className="break-all">{pc.docName || 'Dokumen_Terlampir.pdf'}</span>
                                </span>
                                <span>Lampiran Mandiri Mahasiswa · CaLo</span>
                            </div>
                        </div>
                    )}
                </div>
            )}
        </PortalModal>
    );
}
