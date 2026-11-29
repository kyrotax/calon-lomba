import { ExternalLink, LogOut, X } from 'lucide-react';
import { useEffect } from 'react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';

export default function PortalDrawer() {
    const { state, dispatch, compById, students } = useStudentPortal();
    const comp = state.drawerCompId ? compById[state.drawerCompId] : null;
    const team = comp?.registeredTeam || null;

    useEffect(() => {
        if (!comp || !team) return undefined;
        const onKeyDown = (e) => {
            if (e.key === 'Escape') dispatch({ type: 'CLOSE_DRAWER' });
        };
        window.addEventListener('keydown', onKeyDown);
        return () => window.removeEventListener('keydown', onKeyDown);
    }, [comp, team, dispatch]);

    if (!comp || !team) return null;

    const handleWithdraw = () => {
        dispatch({
            type: 'OPEN_CONFIRM',
            config: {
                title: 'Batalkan Keikutsertaan Lomba?',
                message: `Yakin ingin membatalkan keikutsertaan tim ${team.name} dari lomba ${comp.title}?`,
                confirmLabel: 'Ya, Batalkan',
                onConfirm: () => dispatch({ type: 'WITHDRAW_REGISTRATION', compId: comp.id, teamId: team.id }),
            },
        });
    };

    return (
        <div
            className="fixed inset-0 bg-[#1E1038]/60 z-50 flex justify-end overscroll-contain"
            role="dialog"
            aria-modal="true"
            aria-label={`Ringkasan Tim ${team.name}`}
            onClick={(e) => {
                if (e.target === e.currentTarget) dispatch({ type: 'CLOSE_DRAWER' });
            }}
        >
            <div className="student-portal-scroll bg-white w-full max-w-md h-full p-6 shadow-2xl flex flex-col justify-between overflow-y-auto overscroll-contain border-l-2 border-calo-purple">
                <div className="space-y-6">
                    <div className="flex justify-between items-start border-b border-calo-purple/15 pb-4 gap-3">
                        <div className="min-w-0">
                            <span className="inline-block bg-calo-lime text-calo-purple text-[11px] font-extrabold px-3 py-1 rounded-full uppercase">
                                Tim Terdaftar · Siap Berlomba
                            </span>
                            <h2 className="font-display text-3xl uppercase text-calo-purple mt-2 leading-tight">
                                {team.name}
                            </h2>
                            <p className="text-xs text-[#1E1038]/65 font-bold mt-0.5">{comp.title}</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => dispatch({ type: 'CLOSE_DRAWER' })}
                            aria-label="Tutup panel ringkasan tim"
                            className="w-9 h-9 rounded-full bg-calo-lime text-calo-purple hover:bg-calo-purple hover:text-calo-lime font-extrabold flex items-center justify-center flex-shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            <X className="w-4 h-4" strokeWidth={2.8} aria-hidden="true" />
                        </button>
                    </div>

                    <div className="space-y-3">
                        <p className="text-xs font-extrabold uppercase tracking-wider text-calo-purple">
                            Anggota Tim &amp; Role Spesialis
                        </p>
                        <div className="space-y-2.5">
                            {team.memberIds.map((uid) => {
                                const member = students[uid];
                                if (!member) return null;
                                const roleLabel = team.memberRoles?.[uid] || (uid === team.leaderId ? 'Ketua' : 'Anggota');
                                return (
                                    <div
                                        key={uid}
                                        className="p-3 rounded-2xl bg-calo-purpleSoft border border-calo-purple/15 flex items-center justify-between gap-3 text-xs"
                                    >
                                        <div className="min-w-0">
                                            <div className="font-extrabold text-[#1E1038] truncate">{member.name}</div>
                                            <div className="font-bold text-calo-purple truncate">{roleLabel}</div>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                dispatch({ type: 'OPEN_MODAL', modalType: 'publicProfile', props: { userId: uid } })
                                            }
                                            className="px-3 py-1 rounded-full bg-white border border-calo-purple/25 text-calo-purple text-[11px] font-extrabold hover:bg-calo-lime flex-shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                        >
                                            Profil
                                        </button>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    <div className="bg-calo-purpleSoft border border-calo-purple/20 rounded-2xl p-4 space-y-2">
                        <p className="text-xs font-extrabold text-calo-purple">Panduan &amp; Situs Resmi Lomba</p>
                        <a
                            href={comp.vendorUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-calo-purple inline-flex items-center gap-1.5 text-xs font-extrabold px-4 py-2 rounded-full mt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                        >
                            <span>Situs Resmi Lomba</span>
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                    </div>

                    <div className="pt-2">
                        <button
                            type="button"
                            onClick={handleWithdraw}
                            className="w-full py-2.5 rounded-full border-2 border-calo-purple text-calo-purple hover:bg-calo-purple hover:text-calo-lime font-extrabold text-xs uppercase flex items-center justify-center gap-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            <LogOut className="w-4 h-4" aria-hidden="true" />
                            <span>Keluar / Batalkan Ikut Lomba</span>
                        </button>
                    </div>
                </div>

                <div className="pt-4 mt-6 border-t border-calo-purple/15">
                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'CLOSE_DRAWER' })}
                        className="w-full bg-calo-purpleSoft hover:bg-calo-lime text-calo-purple font-extrabold text-xs py-2.5 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    >
                        Tutup Panel
                    </button>
                </div>
            </div>
        </div>
    );
}
