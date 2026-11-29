import { X } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import PortalModal from '../Shared/PortalModal';

export default function MailboxModal({ isOpen, zIndexClass, isTopMost }) {
    const { state, dispatch, students } = useStudentPortal();
    const pendingIncoming = state.incomingRequests.filter((r) => r.status === 'pending');
    const hasAccepted = state.outgoingRequests.some((n) => n.status === 'accepted');

    const close = () => dispatch({ type: 'CLOSE_MODAL', modalType: 'mailbox' });

    return (
        <PortalModal
            open={isOpen}
            onClose={close}
            title="Mailbox Tim"
            zIndexClass={zIndexClass}
            isTopMost={isTopMost}
            maxWidthClass="max-w-xl"
            shadowClass="shadow-[6px_6px_0_#6D28D0]"
        >
            <div>
                <h2 className="font-display text-3xl uppercase text-calo-purple mb-1 pr-10">MAILBOX TIM</h2>
                <p className="text-xs font-semibold text-[#1E1038]/65 mb-5">
                    Screening profil calon anggota &amp; cek role yang diajukan sebelum menerima atau menolak.
                </p>

                <div className="space-y-5">
                    {/* Section 1: Incoming Requests as Leader */}
                    <div className="space-y-3">
                        <div className="text-xs font-extrabold uppercase tracking-wider text-calo-purple">
                            Permintaan Masuk ke Tim Anda (Ketua)
                        </div>
                        {pendingIncoming.length === 0 ? (
                            <div className="py-6 text-center text-xs font-bold text-[#1E1038]/55 rounded-2xl bg-calo-purpleSoft">
                                Tidak ada permintaan gabung tim yang menunggu.
                            </div>
                        ) : (
                            pendingIncoming.map((r) => {
                                const applicant = students[r.applicantId];
                                if (!applicant) return null;
                                return (
                                    <div
                                        key={r.id}
                                        className="p-4 rounded-2xl bg-calo-purpleSoft border-2 border-calo-purple/20 space-y-3"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    dispatch({
                                                        type: 'OPEN_MODAL',
                                                        modalType: 'publicProfile',
                                                        props: { userId: applicant.id },
                                                    })
                                                }
                                                className="flex items-center gap-3 text-left hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded-xl"
                                            >
                                                <span className="w-10 h-10 rounded-full bg-calo-purple text-calo-lime font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                                                    {applicant.initials}
                                                </span>
                                                <div>
                                                    <div className="text-sm font-extrabold text-[#1E1038]">
                                                        {applicant.name}{' '}
                                                        <span className="text-xs font-bold text-calo-purple">
                                                            ({applicant.prodi})
                                                        </span>
                                                    </div>
                                                    <div className="text-[11px] font-bold text-[#1E1038]/65">
                                                        NIM {applicant.nim} · Ingin gabung <strong>{r.teamName}</strong> ·{' '}
                                                        {r.time}
                                                    </div>
                                                </div>
                                            </button>

                                            <div className="flex items-center gap-2 flex-wrap">
                                                <span className="px-3 py-1 rounded-full bg-calo-purple text-calo-lime text-[10px] font-extrabold uppercase">
                                                    Role: {r.role}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        dispatch({
                                                            type: 'OPEN_MODAL',
                                                            modalType: 'publicProfile',
                                                            props: { userId: applicant.id },
                                                        })
                                                    }
                                                    className="px-3 py-1 rounded-full bg-white border border-calo-purple/30 text-calo-purple text-[11px] font-extrabold hover:bg-calo-lime transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                                >
                                                    Lihat Profil
                                                </button>
                                            </div>
                                        </div>

                                        <p className="text-xs font-semibold text-[#1E1038]/85 bg-white p-3 rounded-xl border border-calo-purple/10">
                                            &ldquo;{r.message}&rdquo;
                                        </p>

                                        <div className="flex items-center justify-end gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    dispatch({
                                                        type: 'RESPOND_INCOMING_REQUEST',
                                                        reqId: r.id,
                                                        decision: 'reject',
                                                    })
                                                }
                                                className="px-4 py-1.5 rounded-full border-2 border-calo-purple text-calo-purple text-xs font-extrabold hover:bg-calo-purple hover:text-calo-lime transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                            >
                                                Tolak
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    dispatch({
                                                        type: 'RESPOND_INCOMING_REQUEST',
                                                        reqId: r.id,
                                                        decision: 'accept',
                                                    })
                                                }
                                                className="btn-calo-lime px-5 py-1.5 rounded-full text-xs font-extrabold uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                            >
                                                Terima
                                            </button>
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>

                    {/* Section 2: Outgoing Applications Status */}
                    <div className="space-y-3 pt-4 border-t border-calo-purple/15">
                        <div className="flex items-center justify-between gap-2">
                            <div className="text-xs font-extrabold uppercase tracking-wider text-calo-purple">
                                Status Pengajuan Anda
                            </div>
                            {hasAccepted && (
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'CLEAR_ACCEPTED_NOTIFS' })}
                                    className="px-3 py-1 rounded-full bg-calo-purpleSoft hover:bg-calo-purple text-calo-purple hover:text-calo-lime border border-calo-purple/25 text-[11px] font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                >
                                    Hapus Semua Disetujui
                                </button>
                            )}
                        </div>

                        {state.outgoingRequests.length === 0 ? (
                            <div className="py-4 text-center text-xs font-semibold text-[#1E1038]/55 rounded-2xl bg-calo-purpleSoft/60">
                                Tidak ada riwayat status pengajuan.
                            </div>
                        ) : (
                            state.outgoingRequests.map((n) => {
                                const isAcc = n.status === 'accepted';
                                return (
                                    <div
                                        key={n.id}
                                        className="p-4 rounded-2xl bg-calo-lime/35 border-2 border-calo-purple/25 flex items-start justify-between gap-3"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="text-xs font-extrabold text-[#1E1038]">{n.text}</div>
                                            <div className="text-[11px] font-bold text-calo-purple mt-0.5">
                                                {isAcc
                                                    ? 'Anda telah tergabung di tim dan group chat tim.'
                                                    : 'Menunggu persetujuan ketua tim.'}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 flex-shrink-0">
                                            <span
                                                className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${
                                                    isAcc
                                                        ? 'bg-calo-lime text-calo-purple border border-calo-purple'
                                                        : 'bg-calo-purple text-calo-lime'
                                                }`}
                                            >
                                                {isAcc ? 'Disetujui' : 'Menunggu'}
                                            </span>
                                            {isAcc ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        dispatch({ type: 'REMOVE_ACCEPTED_NOTIF', notifId: n.id })
                                                    }
                                                    title="Hapus pesan disetujui ini"
                                                    aria-label="Hapus pesan status disetujui"
                                                    className="w-6 h-6 rounded-full bg-white hover:bg-calo-purple text-calo-purple hover:text-calo-lime border border-calo-purple/25 text-xs font-extrabold flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                                >
                                                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                                                </button>
                                            ) : (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        dispatch({ type: 'CANCEL_JOIN_REQUEST', teamId: n.teamId })
                                                    }
                                                    className="px-2.5 py-1 rounded-full bg-white border border-calo-purple/25 text-calo-purple hover:bg-calo-purpleSoft text-[10px] font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                                >
                                                    Batalkan
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })
                        )}
                    </div>
                </div>
            </div>
        </PortalModal>
    );
}
