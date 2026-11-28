import { AlertCircle, GraduationCap, Plus } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import PortalModal from '../Shared/PortalModal';

export default function RegisterTeamModal({ modalProps, zIndexClass, isTopMost }) {
    const { state, dispatch, compById, teams } = useStudentPortal();
    const comp = modalProps?.compId ? compById[Number(modalProps.compId)] : null;
    const myLeaderTeams = teams.filter((t) => t.leaderId === state.currentUserId);

    const close = () => dispatch({ type: 'CLOSE_MODAL', modalType: 'registerSelection' });

    const openCreateForComp = () => {
        close();
        dispatch({ type: 'OPEN_MODAL', modalType: 'createTeam', props: { lockedCompId: comp.id } });
    };

    return (
        <PortalModal
            open={Boolean(comp)}
            onClose={close}
            title="Daftarkan Tim"
            zIndexClass={zIndexClass}
            isTopMost={isTopMost}
            maxWidthClass="max-w-lg"
            shadowClass="shadow-[6px_6px_0_#6D28D0]"
        >
            {comp && (
                <div className="space-y-4">
                    <div className="pr-10">
                        <h2 className="font-display text-3xl uppercase text-calo-purple">DAFTARKAN TIM</h2>
                        <p className="text-xs font-bold text-[#1E1038]/65 mt-0.5">
                            Kompetisi: {comp.title} ({comp.quota})
                        </p>
                    </div>

                    {comp.requiresAdvisor && (
                        <div className="p-3 rounded-2xl bg-calo-lime/40 border border-calo-purple/30 flex items-start gap-2.5 text-xs font-bold text-calo-purple">
                            <GraduationCap className="w-4 h-4 flex-shrink-0 mt-0.5" aria-hidden="true" />
                            <span>
                                Lomba ini mewajibkan Dosen Pembimbing. Pastikan tim telah berkoordinasi dengan dosen di menu
                                Dosen sebelum finalisasi pendaftaran resmi.
                            </span>
                        </div>
                    )}

                    <div className="student-portal-scroll space-y-2.5 max-h-60 overflow-y-auto pr-1">
                        {myLeaderTeams.length === 0 ? (
                            <div className="p-4 rounded-2xl bg-calo-purpleSoft text-xs font-bold text-calo-purple text-center">
                                Kamu belum memimpin tim aktif. Buat tim baru di bawah!
                            </div>
                        ) : (
                            myLeaderTeams.map((t) => {
                                const count = t.memberIds.length;
                                const isEligible = count >= comp.minMembers && count <= comp.maxMembers;
                                const alreadyRegistered = comp.registeredTeam?.id === t.id;

                                return (
                                    <div
                                        key={t.id}
                                        className="p-3.5 rounded-2xl bg-calo-purpleSoft border border-calo-purple/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                                    >
                                        <div className="min-w-0">
                                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-white text-calo-purple text-[10px] font-extrabold">
                                                {t.compName.split('—')[0].trim()}
                                            </span>
                                            <div className="font-extrabold text-sm text-[#1E1038] mt-1">{t.name}</div>
                                            <div className="text-[11px] font-bold text-[#1E1038]/60 tabular-nums">
                                                {count}/{t.maxSlots} Anggota
                                            </div>
                                            {!isEligible && (
                                                <div className="mt-1 inline-flex items-center gap-1 text-[11px] font-bold text-rose-700">
                                                    <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                                                    <span>
                                                        Butuh {comp.quota} (saat ini {count})
                                                    </span>
                                                </div>
                                            )}
                                        </div>

                                        {alreadyRegistered ? (
                                            <span className="px-4 py-1.5 rounded-full bg-calo-purple text-calo-lime text-xs font-extrabold uppercase flex-shrink-0">
                                                Sudah Terdaftar
                                            </span>
                                        ) : (
                                            <button
                                                type="button"
                                                disabled={!isEligible}
                                                onClick={() =>
                                                    dispatch({
                                                        type: 'REGISTER_EXISTING_TEAM',
                                                        teamId: t.id,
                                                        compId: comp.id,
                                                    })
                                                }
                                                className={`px-4 py-1.5 rounded-full text-xs font-extrabold uppercase flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple ${
                                                    isEligible
                                                        ? 'btn-calo-lime'
                                                        : 'bg-white/70 border border-calo-purple/20 text-[#1E1038]/40 cursor-not-allowed'
                                                }`}
                                            >
                                                Daftarkan Tim Ini
                                            </button>
                                        )}
                                    </div>
                                );
                            })
                        )}
                    </div>

                    <div className="pt-3 border-t border-calo-purple/15 flex flex-col sm:flex-row items-center justify-between gap-2.5">
                        <button
                            type="button"
                            onClick={openCreateForComp}
                            className="btn-calo-purple w-full sm:w-auto px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider flex items-center justify-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                        >
                            <Plus className="w-4 h-4" aria-hidden="true" />
                            <span>Buat Tim Baru untuk Lomba Ini</span>
                        </button>
                        <button
                            type="button"
                            onClick={close}
                            className="w-full sm:w-auto px-5 py-2.5 rounded-full border-2 border-calo-purple/25 text-calo-purple hover:bg-calo-purpleSoft font-extrabold text-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            Batal
                        </button>
                    </div>
                </div>
            )}
        </PortalModal>
    );
}
