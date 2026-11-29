import { usePage } from '@inertiajs/react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';

export default function LobbyRowCard({ team }) {
    const { state, dispatch, students } = useStudentPortal();
    const { auth } = usePage().props;
    const isVendor = auth?.user?.role === 'vendor';
    const alreadyIn = team.memberIds.includes(state.currentUserId);
    const pendingReq = team.pendingRequest;
    const isPending = Boolean(pendingReq);
    const isFull = team.memberIds.length >= team.maxSlots;
    const emptyCount = Math.max(0, team.maxSlots - team.memberIds.length);

    const openJoinRole = (preferredRole = null) => {
        dispatch({
            type: 'OPEN_MODAL',
            modalType: 'joinRole',
            props: { teamId: team.id, preferredRole },
        });
    };

    return (
        <div className="p-5 rounded-3xl bg-white border-2 border-calo-purple/15 hover:border-calo-purple/45 transition-colors flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="lg:w-[215px] flex-shrink-0">
                <span className="inline-block px-3 py-0.5 rounded-full bg-calo-purpleSoft text-calo-purple text-[11px] font-extrabold mb-1.5">
                    {team.compName.split('—')[0].trim()}
                </span>
                <div className="font-extrabold text-lg text-[#1E1038] leading-tight">{team.name}</div>
                <div className="text-xs font-bold text-[#1E1038]/55 mt-1 tabular-nums">
                    Kuota: ({team.memberIds.length}/{team.maxSlots} Anggota)
                </div>
            </div>

            <div className="flex items-start gap-2.5 flex-wrap">
                {team.memberIds.map((uid) => {
                    const user = students[uid];
                    if (!user) return null;
                    const isLead = uid === team.leaderId;
                    const shortName = isLead ? 'Ketua' : user.name.split(' ')[0];
                    return (
                        <button
                            key={uid}
                            type="button"
                            onClick={() =>
                                dispatch({ type: 'OPEN_MODAL', modalType: 'publicProfile', props: { userId: uid } })
                            }
                            title={`Lihat Profil Lengkap ${user.name}`}
                            className="flex flex-col items-center gap-1 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded-xl p-0.5"
                        >
                            <span
                                className={`w-10 h-10 rounded-full font-extrabold text-xs flex items-center justify-center group-hover:scale-105 transition-transform ${
                                    isLead ? 'bg-calo-purple text-calo-lime' : 'bg-calo-purpleSoft text-calo-purple'
                                }`}
                            >
                                {isLead ? 'L' : user.initials}
                            </span>
                            <span className="text-[11px] font-bold text-[#1E1038]/75 group-hover:text-calo-purple">
                                {shortName}
                            </span>
                        </button>
                    );
                })}
                {Array.from({ length: emptyCount }).map((_, idx) => (
                    <div key={`empty-${team.id}-${idx}`} className="flex flex-col items-center gap-1 p-0.5">
                        <span className="w-10 h-10 rounded-full border-2 border-dashed border-calo-purple/30 text-calo-purple/50 flex items-center justify-center text-base font-bold">
                            +
                        </span>
                        <span className="text-[10px] font-semibold text-[#1E1038]/40">Kosong</span>
                    </div>
                ))}
            </div>

            <div className="lg:w-[200px]">
                <div className="text-[11px] font-bold text-[#1E1038]/55 mb-1.5">Kurang Role:</div>
                {team.neededRoles.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                        {team.neededRoles.map((role) => (
                            <button
                                key={role}
                                type="button"
                                disabled={isVendor || alreadyIn || isPending || isFull}
                                onClick={() => openJoinRole(role)}
                                className={`px-3 py-1 rounded-full bg-calo-purpleSoft border border-dashed border-calo-purple/40 text-calo-purple text-[11px] font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple ${
                                    isVendor || alreadyIn || isPending || isFull
                                        ? 'opacity-70 cursor-default'
                                        : 'hover:bg-calo-lime cursor-pointer'
                                }`}
                            >
                                + {role}
                            </button>
                        ))}
                    </div>
                ) : (
                    <span className="text-xs font-semibold text-[#1E1038]/50">Semua role terisi</span>
                )}
            </div>

            {!isVendor && (
                <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                    {alreadyIn ? (
                        <button
                            type="button"
                            onClick={() =>
                                dispatch({ type: 'OPEN_MODAL', modalType: 'teamDetail', props: { teamId: team.id } })
                            }
                            className="px-5 py-2.5 rounded-full bg-calo-purpleSoft text-calo-purple text-xs font-extrabold hover:bg-calo-lime transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            Tim Kamu
                        </button>
                    ) : isPending ? (
                        <>
                            <span className="px-4 py-2 rounded-full bg-calo-purpleSoft text-calo-purple text-xs font-extrabold">
                                Menunggu ({pendingReq.role || 'Role'})
                            </span>
                            <button
                                type="button"
                                onClick={() => dispatch({ type: 'CANCEL_JOIN_REQUEST', teamId: team.id })}
                                className="px-3 py-2 rounded-full border border-calo-purple/30 text-calo-purple text-[11px] font-extrabold hover:bg-calo-purpleSoft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            >
                                Batalkan
                            </button>
                        </>
                    ) : isFull ? (
                        <span className="px-4 py-2 rounded-full bg-calo-purpleSoft text-[#1E1038]/55 text-xs font-extrabold">
                            Slot Penuh
                        </span>
                    ) : (
                        <button
                            type="button"
                            onClick={() => openJoinRole(null)}
                            className="btn-calo-lime px-5 py-2 rounded-full text-xs font-extrabold uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            Ajukan Gabung
                        </button>
                    )}
                </div>
            )}
        </div>
    );
}
