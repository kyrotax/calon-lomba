import { Copy, MessageCircleMore } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import PortalModal from '../Shared/PortalModal';

export default function TeamDetailModal({ modalProps, zIndexClass, isTopMost }) {
    const { state, dispatch, teamById, students, chatRooms, copyText } = useStudentPortal();
    const team = modalProps?.teamId ? teamById[Number(modalProps.teamId)] : null;

    const close = () => dispatch({ type: 'CLOSE_MODAL', modalType: 'teamDetail' });

    if (!team) {
        return <PortalModal open={false} onClose={close} title="Detail Tim" zIndexClass={zIndexClass} />;
    }

    const isLeader = team.leaderId === state.currentUserId;
    const isMember = team.memberIds.includes(state.currentUserId);
    const linkedRoom = chatRooms.find((r) => r.teamId === team.id);

    const handleOpenChat = () => {
        if (!linkedRoom) return;
        dispatch({ type: 'SELECT_CHAT_ROOM', roomId: linkedRoom.id, openMobileThread: true });
        close();
        dispatch({ type: 'SWITCH_VIEW', view: 'pesan', openThread: true });
    };

    const confirmDisband = () => {
        dispatch({
            type: 'OPEN_CONFIRM',
            config: {
                title: 'Bubarkan Tim?',
                message: `Membubarkan tim "${team.name}" akan menghapus ruang Group Chat dan membatalkan pendaftaran lomba terkait.`,
                confirmLabel: 'Ya, Bubarkan Tim',
                onConfirm: () => dispatch({ type: 'DISBAND_TEAM', teamId: team.id }),
            },
        });
    };

    const confirmLeave = () => {
        dispatch({
            type: 'OPEN_CONFIRM',
            config: {
                title: 'Keluar dari Tim?',
                message: `Kamu akan keluar dari tim ${team.name} dan kehilangan akses ke Group Chat tim ini.`,
                confirmLabel: 'Ya, Keluar',
                onConfirm: () => dispatch({ type: 'LEAVE_TEAM', teamId: team.id }),
            },
        });
    };

    const confirmKick = (uid, memberName) => {
        dispatch({
            type: 'OPEN_CONFIRM',
            config: {
                title: 'Keluarkan Anggota?',
                message: `Yakin ingin mengeluarkan ${memberName} dari tim ${team.name}?`,
                confirmLabel: 'Keluarkan',
                onConfirm: () => dispatch({ type: 'KICK_MEMBER', teamId: team.id, userId: uid }),
            },
        });
    };

    return (
        <PortalModal
            open={Boolean(team)}
            onClose={close}
            title={`Detail Tim ${team.name}`}
            zIndexClass={zIndexClass}
            isTopMost={isTopMost}
            maxWidthClass="max-w-lg"
            shadowClass="shadow-[6px_6px_0_#6D28D0]"
        >
            <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2 pr-10">
                    <span className="px-3 py-0.5 rounded-full bg-calo-lime text-calo-purple text-[10px] font-extrabold uppercase">
                        {team.isPublic ? 'Open Public' : 'Privat'}
                    </span>
                    <span
                        translate="no"
                        className="font-mono text-xs font-extrabold text-calo-purple bg-calo-purpleSoft px-2.5 py-1 rounded-full"
                    >
                        {team.code}
                    </span>
                    <button
                        type="button"
                        onClick={() => copyText(team.code, 'Kode tim disalin')}
                        className="px-3 py-1 rounded-full bg-calo-purpleSoft text-calo-purple border border-calo-purple/20 hover:bg-calo-purple hover:text-calo-lime text-[11px] font-extrabold inline-flex items-center gap-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    >
                        <Copy className="w-3 h-3" aria-hidden="true" />
                        <span>Salin Kode</span>
                    </button>
                </div>

                <div>
                    <h2 className="font-display text-3xl uppercase text-calo-purple leading-tight">{team.name}</h2>
                    <p className="text-xs font-bold text-[#1E1038]/65 mt-0.5 tabular-nums">
                        Target Lomba: {team.compName} · Slot {team.memberIds.length}/{team.maxSlots}
                    </p>
                </div>

                <div className="space-y-2">
                    <div className="text-xs font-extrabold uppercase text-calo-purple">
                        Anggota Tim (Klik untuk Lihat Profil Lengkap)
                    </div>
                    {team.memberIds.map((uid) => {
                        const u = students[uid];
                        if (!u) return null;
                        const roleLabel = team.memberRoles?.[uid] || (uid === team.leaderId ? 'Ketua' : 'Anggota');
                        return (
                            <div
                                key={uid}
                                className="p-3 rounded-2xl bg-calo-purpleSoft flex items-center justify-between gap-3"
                            >
                                <button
                                    type="button"
                                    onClick={() =>
                                        dispatch({
                                            type: 'OPEN_MODAL',
                                            modalType: 'publicProfile',
                                            props: { userId: uid },
                                        })
                                    }
                                    className="flex items-center gap-3 text-left hover:opacity-80 min-w-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded-xl"
                                >
                                    <span className="w-9 h-9 rounded-full bg-calo-purple text-calo-lime font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                                        {u.initials}
                                    </span>
                                    <div className="min-w-0">
                                        <div className="text-xs font-extrabold text-[#1E1038] truncate">{u.name}</div>
                                        <div className="text-[11px] font-semibold text-calo-purple truncate">
                                            {u.prodi} · {roleLabel}
                                        </div>
                                    </div>
                                </button>
                                {isLeader && uid !== state.currentUserId && (
                                    <button
                                        type="button"
                                        onClick={() => confirmKick(uid, u.name)}
                                        className="px-3 py-1 rounded-full bg-calo-purple text-calo-lime hover:bg-calo-purpleDark text-[11px] font-extrabold flex-shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                    >
                                        Keluarkan
                                    </button>
                                )}
                            </div>
                        );
                    })}
                </div>

                <div className="pt-3 border-t border-calo-purple/15 flex flex-wrap items-center justify-between gap-3">
                    {isMember && linkedRoom && (
                        <button
                            type="button"
                            onClick={handleOpenChat}
                            className="btn-calo-lime px-5 py-2.5 rounded-full text-xs font-extrabold uppercase inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            <MessageCircleMore className="w-4 h-4" aria-hidden="true" />
                            <span>Chat Grup Tim</span>
                        </button>
                    )}

                    {isLeader ? (
                        <button
                            type="button"
                            onClick={confirmDisband}
                            className="px-5 py-2.5 rounded-full bg-calo-purpleDark text-calo-lime border-2 border-calo-purple font-extrabold text-xs uppercase tracking-wider hover:bg-calo-lime hover:text-calo-purple transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            Bubarkan Tim
                        </button>
                    ) : isMember ? (
                        <button
                            type="button"
                            onClick={confirmLeave}
                            className="px-5 py-2.5 rounded-full border-2 border-calo-purple text-calo-purple hover:bg-calo-purpleSoft font-extrabold text-xs uppercase transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            Keluar Tim
                        </button>
                    ) : (
                        <button
                            type="button"
                            onClick={() =>
                                dispatch({
                                    type: 'OPEN_MODAL',
                                    modalType: 'joinRole',
                                    props: { teamId: team.id },
                                })
                            }
                            className="btn-calo-lime px-6 py-2.5 rounded-full text-xs font-extrabold uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            Ajukan Bergabung
                        </button>
                    )}
                </div>
            </div>
        </PortalModal>
    );
}
