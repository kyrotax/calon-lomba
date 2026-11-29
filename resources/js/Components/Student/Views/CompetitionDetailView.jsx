import { Link, usePage } from '@inertiajs/react';
import { ArrowLeft, Bookmark, Clock, ExternalLink, Users } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import CompetitionMetaBar from '../Shared/CompetitionMetaBar';
import LobbyRowCard from '../Shared/LobbyRowCard';

export default function CompetitionDetailView() {
    const { state, dispatch, compById, teams, toggleBookmark } = useStudentPortal();
    const { auth } = usePage().props;
    const isVendor = auth?.user?.role === 'vendor';
    const comp = compById[state.activeCompDetailId] || Object.values(compById)[0];

    if (!comp) {
        return (
            <div className="max-w-[900px] mx-auto py-12 text-center">
                <p className="text-sm font-bold text-calo-purple">Kompetisi tidak ditemukan.</p>
            </div>
        );
    }

    const openLobbies = teams.filter((t) => t.compId === comp.id && t.isPublic);
    const regTeam = comp.registeredTeam;

    return (
        <section className="max-w-[900px] mx-auto space-y-5" aria-label={`Detail ${comp.title}`}>
            <div className="sticky top-16 z-30 -mx-4 sm:-mx-8 lg:-mx-10 -mt-5 sm:-mt-6 px-4 sm:px-8 lg:px-10 py-3 bg-white/95 backdrop-blur-xs border-b border-calo-purple/10">
                <button
                    type="button"
                    onClick={() => dispatch({ type: 'SWITCH_VIEW', view: 'catalog' })}
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-calo-lime text-calo-purple border-2 border-calo-purple text-xs font-extrabold uppercase tracking-wider hover:bg-calo-purple hover:text-calo-lime transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kembali ke Beranda</span>
                </button>
            </div>

            <div className="space-y-7">
                <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                            {comp.vendorId ? (
                                <Link
                                    href={`/student/vendor/${comp.vendorId}`}
                                    className="inline-flex items-center gap-2.5 min-w-0 group cursor-pointer rounded-full pr-2.5 py-0.5 hover:bg-calo-purpleSoft/80 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                    title={`Lihat profil ${comp.org}`}
                                >
                                    <span className="w-10 h-10 rounded-full bg-calo-purple text-calo-lime font-extrabold text-xs flex items-center justify-center flex-shrink-0 group-hover:scale-105 transition-transform">
                                        {comp.orgCode}
                                    </span>
                                    <span className="font-extrabold text-xs text-[#1E1038] group-hover:text-calo-purple group-hover:underline truncate">
                                        {comp.org}
                                    </span>
                                </Link>
                            ) : (
                                <>
                                    <span className="w-10 h-10 rounded-full bg-calo-purple text-calo-lime font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                                        {comp.orgCode}
                                    </span>
                                    <span className="font-extrabold text-xs text-[#1E1038]">{comp.org}</span>
                                </>
                            )}
                            <div className="flex flex-wrap items-center gap-2 text-xs">
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-calo-lime text-calo-purple font-extrabold text-[11px] tabular-nums">
                                    <Clock className="w-3 h-3" aria-hidden="true" />
                                    <span>{comp.daysLeft} hari lagi</span>
                                </span>
                                <span className="px-2.5 py-0.5 rounded-full bg-calo-purpleSoft text-calo-purple font-extrabold text-[11px]">
                                    {comp.bidang}
                                </span>
                            </div>
                        </div>
                    </div>

                    <h1 className="font-display text-3xl sm:text-4xl uppercase text-calo-purple leading-tight">
                        {comp.title}
                    </h1>

                    <div className="rounded-2xl overflow-hidden bg-calo-purpleSoft/70 border border-calo-purple/10 flex items-center justify-center">
                        <img
                            src={comp.poster}
                            alt={`Poster ${comp.title}`}
                            width={820}
                            height={620}
                            className="max-w-full max-h-[620px] w-auto h-auto object-contain block mx-auto"
                        />
                    </div>

                    <CompetitionMetaBar comp={comp} />

                    <p className="text-sm font-medium text-[#1E1038]/85 leading-relaxed">
                        {comp.desc} Persiapkan karya terbaik timmu dan ikuti panduan resmi pada situs penyelenggara.
                    </p>

                    {!isVendor && regTeam && (
                        <div className="p-4 rounded-2xl bg-calo-lime border-2 border-calo-purple flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <span className="bg-calo-purple text-calo-lime text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase">
                                    Tim Kamu Terdaftar
                                </span>
                                <div className="font-extrabold text-calo-purple text-base mt-1">{regTeam.name}</div>
                            </div>
                            <button
                                type="button"
                                onClick={() => dispatch({ type: 'OPEN_DRAWER', compId: comp.id })}
                                className="btn-calo-purple px-5 py-2 rounded-full text-xs font-extrabold uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                            >
                                Lihat Ringkasan Tim
                            </button>
                        </div>
                    )}

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                        {!isVendor && (
                            <button
                                type="button"
                                onClick={() =>
                                    dispatch({
                                        type: 'OPEN_MODAL',
                                        modalType: 'registerSelection',
                                        props: { compId: comp.id },
                                    })
                                }
                                className="btn-calo-lime px-6 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            >
                                <Users className="w-4 h-4" aria-hidden="true" />
                                <span>Daftarkan Tim</span>
                            </button>
                        )}
                        {!isVendor && (
                            <button
                                type="button"
                                onClick={() => toggleBookmark(comp.id)}
                                className={`px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple ${
                                    state.bookmarks.includes(comp.id)
                                        ? 'bg-calo-purple text-calo-lime border-calo-purple'
                                        : 'bg-white text-calo-purple border-calo-purple/30 hover:border-calo-purple'
                                }`}
                            >
                                <Bookmark
                                    className="w-4 h-4"
                                    fill={state.bookmarks.includes(comp.id) ? 'currentColor' : 'none'}
                                    aria-hidden="true"
                                />
                                <span>{state.bookmarks.includes(comp.id) ? 'Tersimpan' : 'Simpan'}</span>
                            </button>
                        )}
                        <a
                            href={comp.registrationUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-calo-purple px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                        >
                            <span>Situs Resmi Lomba</span>
                            <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                        </a>
                    </div>
                </div>

                <div className="space-y-3 pt-5 border-t border-calo-purple/15">
                    <div className="flex items-center justify-between">
                        <h2 className="font-condensed font-extrabold text-2xl uppercase text-calo-purple">
                            Daftar Lobby Rekrutmen
                        </h2>
                        <span className="text-xs font-bold text-[#1E1038]/55 tabular-nums">
                            {openLobbies.length} tim terbuka
                        </span>
                    </div>
                    <div className="space-y-3">
                        {openLobbies.length > 0 ? (
                            openLobbies.map((t) => <LobbyRowCard key={t.id} team={t} />)
                        ) : (
                            <div className="py-8 text-center text-xs font-bold text-[#1E1038]/55 rounded-2xl bg-calo-purpleSoft">
                                Belum ada tim terbuka untuk lomba ini. Jadilah yang pertama!
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
