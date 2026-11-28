import { useStudentPortal } from '../../../hooks/useStudentPortal';

export default function BookmarkView() {
    const { state, dispatch, competitions } = useStudentPortal();
    const savedPosts = competitions.filter((p) => state.bookmarks.includes(p.id));

    return (
        <section className="max-w-[820px] mx-auto space-y-5" aria-label="Bookmark Lomba">
            <div className="pb-4 border-b border-calo-purple/15 flex flex-wrap items-end justify-between gap-3">
                <div>
                    <h1 className="font-display text-3xl uppercase text-calo-purple">BOOKMARK LOMBA</h1>
                    <p className="text-xs font-semibold text-[#1E1038]/65 mt-1">
                        Daftar kompetisi yang Anda simpan ({savedPosts.length} lomba).
                    </p>
                </div>
            </div>

            {savedPosts.length === 0 ? (
                <div className="p-10 rounded-3xl bg-calo-purpleSoft border border-calo-purple/15 text-center space-y-3">
                    <p className="text-sm font-extrabold text-calo-purple">Belum ada lomba yang disimpan.</p>
                    <p className="text-xs font-semibold text-[#1E1038]/65">
                        Klik tombol Simpan pada postingan lomba di Beranda untuk menambahkannya ke sini.
                    </p>
                </div>
            ) : (
                <div className="space-y-4">
                    {savedPosts.map((p) => (
                        <div
                            key={p.id}
                            className="p-5 rounded-3xl bg-white border-2 border-calo-purple/15 hover:border-calo-purple/45 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                            <div className="space-y-1 min-w-0">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <span className="px-2.5 py-0.5 rounded-full bg-calo-purpleSoft text-calo-purple text-[10px] font-extrabold uppercase">
                                        {p.bidang}
                                    </span>
                                    <span className="px-2.5 py-0.5 rounded-full bg-calo-lime text-calo-purple text-[10px] font-extrabold tabular-nums">
                                        {p.daysLeft} hari lagi
                                    </span>
                                </div>
                                <h2 className="font-condensed font-extrabold text-2xl uppercase text-[#1E1038]">
                                    {p.title}
                                </h2>
                                <p className="text-xs font-bold text-[#1E1038]/65">
                                    {p.org} · Deadline {p.deadline} · {p.quota}
                                </p>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'SWITCH_VIEW', view: 'detail', compId: p.id })}
                                    className="btn-calo-purple px-5 py-2 rounded-full text-xs font-extrabold uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                                >
                                    Lihat Detail
                                </button>
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'TOGGLE_BOOKMARK', compId: p.id })}
                                    className="px-4 py-2 rounded-full border-2 border-calo-purple/30 text-calo-purple hover:bg-calo-purpleSoft text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                >
                                    Hapus
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </section>
    );
}
