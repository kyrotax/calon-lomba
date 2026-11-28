import { Bookmark, ExternalLink, FileText, Globe } from 'lucide-react';
import { detectLinkType } from '../../../data/student';
import { useStudentPortal } from '../../../hooks/useStudentPortal';

function BrandSocialIcon({ type }) {
    if (type === 'github') {
        return (
            <span className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white bg-[#181717]">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
                </svg>
            </span>
        );
    }
    if (type === 'linkedin') {
        return (
            <span className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white bg-[#0A66C2]">
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77Z" />
                </svg>
            </span>
        );
    }
    if (type === 'instagram') {
        return (
            <span
                className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white"
                style={{ background: 'linear-gradient(45deg,#F58529,#DD2A7B,#8134AF,#515BD4)' }}
            >
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
                    <rect x="3" y="3" width="18" height="18" rx="5" ry="5" />
                    <circle cx="12" cy="12" r="4" />
                    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
                </svg>
            </span>
        );
    }
    return (
        <span className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-white bg-[#0EA5E9]">
            <Globe className="w-4 h-4" aria-hidden="true" />
        </span>
    );
}

export default function ProfileRenderer({ user, isOwnProfile = false }) {
    const { dispatch, getUserActiveComps, badges } = useStudentPortal();
    if (!user) return null;

    const activeComps = getUserActiveComps(user.id);

    return (
        <div className="space-y-6">
            {/* Hero Banner + Identity Card */}
            <div className="rounded-3xl bg-white border-2 border-calo-purple/15 overflow-hidden">
                <div className="h-28 sm:h-32 bg-calo-purple relative overflow-hidden" aria-hidden="true">
                    <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-calo-purpleDark" />
                    <div className="absolute right-24 top-8 w-10 h-10 rounded-2xl bg-calo-lime rotate-12" />
                    <div className="absolute left-40 bottom-4 w-5 h-5 rounded-full bg-calo-lime" />
                </div>

                <div className="px-5 sm:px-8 pb-6 sm:pb-7">
                    <div className="flex items-end justify-between gap-4">
                        <div className="-mt-12 relative z-10 w-24 h-24 rounded-full bg-calo-lime text-calo-purple border-4 border-white font-display text-4xl flex items-center justify-center shadow-sm flex-shrink-0">
                            {user.initials}
                        </div>
                        {isOwnProfile && (
                            <div className="pt-4 flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'SWITCH_VIEW', view: 'bookmark' })}
                                    className="lg:hidden px-4 py-2 rounded-full bg-calo-purpleSoft hover:bg-calo-lime text-calo-purple border border-calo-purple/25 text-xs font-extrabold inline-flex items-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                >
                                    <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Bookmark ({badges.bookmarksCount})</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'OPEN_MODAL', modalType: 'editProfile' })}
                                    className="btn-calo-lime px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                >
                                    Edit Profile
                                </button>
                            </div>
                        )}
                    </div>

                    <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-5">
                        <div className="space-y-1.5 min-w-0">
                            <h1 className="font-condensed font-extrabold text-3xl sm:text-4xl text-[#1E1038] leading-none">
                                {user.name}
                            </h1>
                            <p className="text-xs sm:text-sm font-bold text-calo-purple">
                                {user.prodi} · {user.faculty}
                            </p>
                        </div>

                        <div className="px-5 py-3 rounded-2xl bg-calo-purpleSoft border border-calo-purple/20 flex items-center gap-6 text-xs self-start md:self-auto">
                            <div>
                                <div className="text-[10px] font-extrabold uppercase tracking-wider text-calo-purple mb-0.5">
                                    NIM
                                </div>
                                <div className="font-bold text-[#1E1038] tabular-nums">{user.nim}</div>
                            </div>
                            <div className="h-8 w-[1px] bg-calo-purple/20" aria-hidden="true" />
                            <div>
                                <div className="text-[10px] font-extrabold uppercase tracking-wider text-calo-purple mb-0.5">
                                    Universitas
                                </div>
                                <div className="font-bold text-[#1E1038]">
                                    {user.university} · {user.cohort}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* 2-Column Bento Details */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div className="lg:col-span-4 space-y-5">
                    <div className="p-5 rounded-3xl bg-white border-2 border-calo-purple/15 space-y-4">
                        <h2 className="text-xs font-extrabold uppercase tracking-wider text-calo-purple">
                            Bidang, Role &amp; Skill
                        </h2>
                        <div>
                            <div className="text-[11px] font-bold text-[#1E1038]/55 mb-1.5">Bidang Utama</div>
                            <div className="flex flex-wrap gap-1.5">
                                {user.bidangs.length ? (
                                    user.bidangs.map((b) => (
                                        <span
                                            key={b}
                                            className="px-3 py-1 rounded-full bg-calo-lime text-calo-purple text-xs font-extrabold"
                                        >
                                            {b}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-xs font-semibold text-[#1E1038]/55">Belum dipilih</span>
                                )}
                            </div>
                        </div>

                        <div className="pt-3 border-t border-calo-purple/12">
                            <div className="text-[11px] font-bold text-[#1E1038]/55 mb-1.5">Role Spesialis</div>
                            <div className="flex flex-wrap gap-1.5">
                                {user.roles.length ? (
                                    user.roles.map((r) => (
                                        <span
                                            key={r}
                                            className="px-3 py-1 rounded-full bg-calo-purple text-calo-lime text-[11px] font-extrabold"
                                        >
                                            {r}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-xs font-semibold text-[#1E1038]/55">Belum ditambahkan</span>
                                )}
                            </div>
                        </div>

                        <div className="pt-3 border-t border-calo-purple/12">
                            <div className="text-[11px] font-bold text-[#1E1038]/55 mb-1.5">Skill</div>
                            <div className="flex flex-wrap gap-1.5">
                                {user.skills.length ? (
                                    user.skills.map((s) => (
                                        <span
                                            key={s}
                                            className="px-3 py-1 rounded-full bg-calo-purpleSoft border border-calo-purple/20 text-calo-purple text-[11px] font-extrabold"
                                        >
                                            {s}
                                        </span>
                                    ))
                                ) : (
                                    <span className="text-xs font-semibold text-[#1E1038]/55">Belum ditambahkan</span>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className="p-5 rounded-3xl bg-white border-2 border-calo-purple/15 space-y-3">
                        <h2 className="text-xs font-extrabold uppercase tracking-wider text-calo-purple">
                            Sosial &amp; Portofolio
                        </h2>
                        <div className="space-y-2">
                            {user.links?.length ? (
                                user.links.map((lnk, idx) => (
                                    <a
                                        key={`${lnk.url}-${idx}`}
                                        href={lnk.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="flex items-center gap-3 p-2.5 rounded-2xl border border-calo-purple/15 bg-calo-purpleSoft hover:bg-calo-lime/35 transition-colors text-xs font-extrabold text-[#1E1038] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                    >
                                        <BrandSocialIcon type={lnk.type || detectLinkType(lnk.url)} />
                                        <span className="truncate text-calo-purple">
                                            {lnk.label || lnk.url.replace(/^https?:\/\//, '')}
                                        </span>
                                        <ExternalLink className="w-3.5 h-3.5 ml-auto text-calo-purple flex-shrink-0" aria-hidden="true" />
                                    </a>
                                ))
                            ) : (
                                <div className="text-xs font-semibold text-[#1E1038]/55">Belum ada tautan ditambahkan.</div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="lg:col-span-8 space-y-5">
                    <div className="p-6 rounded-3xl bg-white border-2 border-calo-purple/15">
                        <h2 className="text-xs font-extrabold uppercase tracking-wider text-calo-purple mb-2.5">
                            Tentang Saya
                        </h2>
                        <p className="text-sm font-medium text-[#1E1038]/85 leading-relaxed">
                            {user.bio || 'Belum ada bio profil.'}
                        </p>
                    </div>

                    <div className="p-6 rounded-3xl bg-white border-2 border-calo-purple/15 space-y-5">
                        <h2 className="text-xs font-extrabold uppercase tracking-wider text-calo-purple">
                            Jejak Kompetisi &amp; Tim
                        </h2>

                        <div className="space-y-2.5">
                            <div className="text-xs font-extrabold uppercase text-[#1E1038]/65">Sedang Diikuti (Aktif)</div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {activeComps.length ? (
                                    activeComps.map((ac) => (
                                        <div
                                            key={`${ac.compId}-${ac.teamId}`}
                                            className="p-4 rounded-2xl bg-calo-purpleSoft border border-calo-purple/20 space-y-1.5"
                                        >
                                            <div className="flex justify-between items-center gap-2">
                                                <span className="bg-calo-purple text-calo-lime font-extrabold text-[10px] px-2.5 py-0.5 rounded-full truncate">
                                                    {ac.comp}
                                                </span>
                                                <span className="bg-calo-lime text-calo-purple font-extrabold text-[10px] px-2.5 py-0.5 rounded-full flex-shrink-0">
                                                    Aktif
                                                </span>
                                            </div>
                                            <div className="font-extrabold text-sm text-[#1E1038]">{ac.division}</div>
                                            <div className="text-xs font-bold text-calo-purple">
                                                Tim: {ac.teamName} ({ac.role})
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="sm:col-span-2 p-4 rounded-2xl bg-calo-purpleSoft/60 text-xs font-semibold text-[#1E1038]/60">
                                        Belum ada kompetisi aktif saat ini.
                                    </div>
                                )}
                            </div>
                        </div>

                        <div className="space-y-2.5 pt-2 border-t border-calo-purple/12">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-extrabold uppercase text-[#1E1038]/65">
                                    Riwayat Kompetisi Selesai
                                </span>
                                <span className="text-[10px] font-bold text-[#1E1038]/55">
                                    Lampiran Mandiri Mahasiswa
                                </span>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                {user.pastComps?.length ? (
                                    user.pastComps.map((pc) => (
                                        <button
                                            key={pc.id}
                                            type="button"
                                            onClick={() =>
                                                dispatch({
                                                    type: 'OPEN_MODAL',
                                                    modalType: 'docPreview',
                                                    props: { userId: user.id, pastCompId: pc.id },
                                                })
                                            }
                                            className="w-full text-left p-4 rounded-2xl bg-calo-purpleSoft/70 border-2 border-calo-purple/15 hover:border-calo-purple hover:bg-calo-purpleSoft transition-[border-color,background-color] space-y-2 group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                        >
                                            <div className="flex justify-between items-center gap-2">
                                                <span className="bg-white border border-calo-purple/20 text-calo-purple font-extrabold text-[10px] px-2.5 py-0.5 rounded-full">
                                                    {pc.year}
                                                </span>
                                                <span className="bg-calo-lime text-calo-purple font-extrabold text-[10px] px-2.5 py-0.5 rounded-full">
                                                    {pc.badge}
                                                </span>
                                            </div>
                                            <div className="font-extrabold text-sm text-[#1E1038] group-hover:text-calo-purple">
                                                {pc.title}
                                            </div>
                                            <div className="text-xs font-semibold text-[#1E1038]/70">{pc.meta}</div>
                                            <div className="pt-2 border-t border-calo-purple/12 flex items-center justify-between gap-2 text-[11px] font-extrabold text-calo-purple">
                                                <span className="inline-flex items-center gap-1.5 truncate">
                                                    <FileText className="w-3.5 h-3.5 flex-shrink-0" aria-hidden="true" />
                                                    <span className="truncate">{pc.docName || 'Pratinjau Dokumen'}</span>
                                                </span>
                                                <span className="flex-shrink-0 group-hover:underline">Lihat →</span>
                                            </div>
                                        </button>
                                    ))
                                ) : (
                                    <div className="sm:col-span-2 p-4 rounded-2xl bg-calo-purpleSoft/60 text-xs font-semibold text-[#1E1038]/60">
                                        Belum ada riwayat kompetisi selesai.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
