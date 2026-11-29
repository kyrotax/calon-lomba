import { ChevronDown, Clock, KeyRound, Plus, Users } from 'lucide-react';
import { BIDANG_LIST } from '../../../data/student';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import LobbyRowCard from '../Shared/LobbyRowCard';

export default function TeamsView() {
    const { state, dispatch, myTeams, teams, students } = useStudentPortal();
    const isMy = state.activeTeamsTab === 'my';

    const openList = teams.filter(
        (t) => t.isPublic && (state.findTeamFilter === 'semua' || t.bidang === state.findTeamFilter),
    );

    return (
        <section className="max-w-[1040px] mx-auto space-y-6" aria-label="Tim & Cari Tim">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-calo-purple/15">
                <div className="flex items-center gap-7" role="tablist" aria-label="Mode tampilan tim">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={isMy}
                        onClick={() => dispatch({ type: 'SET_TEAMS_TAB', tab: 'my' })}
                        className={`pb-3 border-b-[3px] text-xs font-extrabold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded-t ${
                            isMy
                                ? 'border-calo-purple text-calo-purple'
                                : 'border-transparent text-[#1E1038]/55 hover:text-calo-purple'
                        }`}
                    >
                        TIM SAYA
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={!isMy}
                        onClick={() => dispatch({ type: 'SET_TEAMS_TAB', tab: 'find' })}
                        className={`pb-3 border-b-[3px] text-xs font-extrabold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded-t ${
                            !isMy
                                ? 'border-calo-purple text-calo-purple'
                                : 'border-transparent text-[#1E1038]/55 hover:text-calo-purple'
                        }`}
                    >
                        CARI TIM
                    </button>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 pb-2.5">
                    {!isMy && (
                        <>
                            <label htmlFor="findTeamFilter" className="sr-only">
                                Filter bidang tim
                            </label>
                            <div className="relative inline-flex items-center mr-1">
                                <select
                                    id="findTeamFilter"
                                    name="find_team_filter"
                                    value={state.findTeamFilter}
                                    onChange={(e) =>
                                        dispatch({ type: 'SET_FILTER', key: 'findTeamFilter', value: e.target.value })
                                    }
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
                        </>
                    )}

                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'OPEN_MODAL', modalType: 'joinCode' })}
                        className="btn-calo-purple px-3.5 py-2 rounded-full inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                    >
                        <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Gabung Kode</span>
                    </button>

                    <button
                        type="button"
                        onClick={() =>
                            dispatch({ type: 'OPEN_MODAL', modalType: 'createTeam', props: { lockedCompId: null } })
                        }
                        className="btn-calo-lime px-4 py-2 rounded-full inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    >
                        <Plus className="w-4 h-4" aria-hidden="true" />
                        <span>Buat Tim</span>
                    </button>
                </div>
            </div>

            {!isMy ? (
                <div className="space-y-3.5 pt-2">
                    {openList.length > 0 ? (
                        openList.map((t) => <LobbyRowCard key={t.id} team={t} />)
                    ) : (
                        <div className="py-12 text-center text-sm font-bold text-calo-purple">
                            Belum ada tim terbuka pada bidang ini.
                        </div>
                    )}
                </div>
            ) : myTeams.length === 0 ? (
                <div className="py-12 text-center text-sm font-bold text-calo-purple">
                    Kamu belum bergabung atau membuat tim. Klik &ldquo;+ Buat Tim&rdquo; di atas untuk memulai!
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-5 gap-y-8 pt-4">
                    {myTeams.map((t, i) => {
                        const isLeader = t.leaderId === state.currentUserId;
                        const iconBg =
                            i % 2 === 0
                                ? 'bg-calo-purple text-calo-lime'
                                : 'bg-calo-lime text-calo-purple border-2 border-calo-purple';
                        const openTeamDetail = () =>
                            dispatch({
                                type: 'OPEN_MODAL',
                                modalType: 'teamDetail',
                                props: { teamId: t.id },
                            });

                        return (
                            <article
                                key={t.id}
                                role="button"
                                tabIndex={0}
                                onClick={openTeamDetail}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        openTeamDetail();
                                    }
                                }}
                                aria-label={`Buka detail tim ${t.name}`}
                                className="team-grid-card relative pt-9 pb-5 px-5 cursor-pointer flex flex-col justify-between focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            >
                                <div
                                    className={`absolute -top-6 left-6 w-12 h-12 rounded-full ${iconBg} flex items-center justify-center shadow-sm`}
                                    aria-hidden="true"
                                >
                                    <Users className="w-5 h-5" />
                                </div>

                                <div>
                                    <h3 className="font-extrabold text-lg text-[#1E1038] leading-snug">{t.name}</h3>
                                    <div className="mt-2 space-y-1.5 text-xs font-semibold text-[#1E1038]/65">
                                        <div className="flex items-center gap-2">
                                            <span className="w-2 h-2 rounded-full bg-calo-purple flex-shrink-0" aria-hidden="true" />
                                            <span className="truncate">
                                                {t.compName.split('—')[0].trim()} · {t.isPublic ? 'Open Public' : 'Privat'}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Clock className="w-3.5 h-3.5 text-calo-purple flex-shrink-0" aria-hidden="true" />
                                            <span>{t.deadlineText}</span>
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 pt-4 border-t border-calo-purple/12 flex items-end justify-between gap-2">
                                    <div>
                                        <div className="text-[11px] font-extrabold text-[#1E1038]/60 mb-1.5">Team Member</div>
                                        <div className="flex items-center -space-x-2">
                                            {t.memberIds.map((uid) => {
                                                const u = students[uid];
                                                if (!u) return null;
                                                return (
                                                    <button
                                                        key={uid}
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            dispatch({
                                                                type: 'OPEN_MODAL',
                                                                modalType: 'publicProfile',
                                                                props: { userId: uid },
                                                            });
                                                        }}
                                                        title={`Profil ${u.name}`}
                                                        className="w-7 h-7 rounded-full bg-calo-purple text-calo-lime border-2 border-white text-[10px] font-extrabold flex items-center justify-center hover:scale-110 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                                    >
                                                        {u.initials}
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    <div className="text-right">
                                        <div className="text-[11px] font-extrabold text-[#1E1038]/60 mb-1">
                                            {isLeader ? 'Ketua' : 'Anggota'}
                                        </div>
                                        <div className="font-extrabold text-sm text-calo-purple tabular-nums">
                                            {t.memberIds.length} / {t.maxSlots} Anggota
                                        </div>
                                    </div>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
