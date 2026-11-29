import { Clock } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import CompetitionMetaBar from '../Shared/CompetitionMetaBar';

export default function CatalogView() {
    const { state, dispatch, competitions, currentUser } = useStudentPortal();
    const q = state.globalSearch.trim().toLowerCase();

    const filtered = competitions
        .filter((p) => {
            const matchBidang = state.bidangFilter === 'semua' || p.bidang === state.bidangFilter;
            const matchAdv =
                state.advisorFilter === 'all' ||
                (state.advisorFilter === 'yes' && p.requiresAdvisor) ||
                (state.advisorFilter === 'no' && !p.requiresAdvisor);
            const matchQ =
                !q ||
                p.title.toLowerCase().includes(q) ||
                p.org.toLowerCase().includes(q) ||
                p.bidang.toLowerCase().includes(q) ||
                p.categoryLabel.toLowerCase().includes(q);
            return matchBidang && matchAdv && matchQ;
        })
        .sort((a, b) => (state.sortDeadline === 'nearest' ? a.daysLeft - b.daysLeft : b.daysLeft - a.daysLeft));

    const openDetail = (compId) => dispatch({ type: 'SWITCH_VIEW', view: 'detail', compId });

    return (
        <section className="max-w-[780px] mx-auto" aria-label="Beranda Katalog Lomba">
            <div className="flex items-center justify-between gap-3 pb-2.5 mb-2 border-b border-calo-purple/15">
                <h1 className="text-sm font-extrabold text-calo-purple tracking-tight">Beranda Lomba</h1>
                <div className="flex items-center gap-1.5">
                    <label htmlFor="sortDeadline" className="text-xs font-bold text-[#1E1038]/60">
                        Urutkan:
                    </label>
                    <select
                        id="sortDeadline"
                        name="sort_deadline"
                        value={state.sortDeadline}
                        onChange={(e) => dispatch({ type: 'SET_FILTER', key: 'sortDeadline', value: e.target.value })}
                        className="bg-white border border-calo-purple/15 px-2 py-1 text-xs font-extrabold text-calo-purple focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded-lg cursor-pointer"
                    >
                        <option value="nearest">Deadline Terdekat</option>
                        <option value="farthest">Deadline Terlama</option>
                    </select>
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="py-14 text-center text-sm font-bold text-calo-purple">
                    Tidak ada lomba yang cocok dengan filter atau pencarian saat ini.
                </div>
            ) : (
                <div className="divide-y divide-calo-purple/12">
                    {filtered.map((p) => {
                        const regTeam = p.registeredTeam;
                        return (
                            <div key={p.id} className="py-2">
                                <article className="reddit-post p-3 sm:p-3.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2.5 mb-2">
                                        <div className="flex items-center gap-2.5 min-w-0">
                                            <span className="w-8 h-8 rounded-full bg-calo-purple text-calo-lime font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                                                {p.orgCode}
                                            </span>
                                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs">
                                                <span className="font-extrabold text-[#1E1038]">{p.org}</span>
                                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-calo-lime text-calo-purple font-extrabold text-[11px] tabular-nums">
                                                    <Clock className="w-3 h-3" aria-hidden="true" />
                                                    <span>{p.daysLeft} hari lagi</span>
                                                </span>
                                                <span className="px-2.5 py-0.5 rounded-full bg-calo-purpleSoft text-calo-purple font-extrabold text-[11px]">
                                                    {p.bidang}
                                                </span>
                                            </div>
                                        </div>

                                        {regTeam ? (
                                            <button
                                                type="button"
                                                onClick={() => dispatch({ type: 'OPEN_DRAWER', compId: p.id })}
                                                className="bg-calo-purple text-calo-lime border-2 border-calo-purple rounded-full px-3.5 py-1.5 text-xs font-extrabold inline-flex items-center gap-2 hover:bg-calo-purpleDark transition-colors flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                            >
                                                <span className="bg-calo-lime text-calo-purple px-2 py-0.5 rounded-full text-[10px] font-extrabold">
                                                    {currentUser.initials}
                                                </span>
                                                <span>{regTeam.name} · Terdaftar ›</span>
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                onClick={() => openDetail(p.id)}
                                                className="btn-calo-purple px-4 py-1.5 rounded-full text-xs font-extrabold uppercase tracking-wider flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                                            >
                                                Join Competition
                                            </button>
                                        )}
                                    </div>

                                    <h2 className="mb-2">
                                        <button
                                            type="button"
                                            onClick={() => openDetail(p.id)}
                                            className="text-left font-condensed font-extrabold text-lg sm:text-[21px] uppercase text-[#1E1038] hover:text-calo-purple leading-snug cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded"
                                        >
                                            {p.title}
                                        </button>
                                    </h2>

                                    <button
                                        type="button"
                                        onClick={() => openDetail(p.id)}
                                        aria-label={`Lihat detail ${p.title}`}
                                        className="w-full rounded-2xl overflow-hidden mb-2 cursor-pointer bg-calo-purpleSoft/70 border border-calo-purple/10 flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                    >
                                        <img
                                            src={p.poster}
                                            alt={`Poster ${p.title}`}
                                            width={750}
                                            height={360}
                                            loading="lazy"
                                            className="max-w-full max-h-[320px] sm:max-h-[360px] w-auto h-auto object-contain block mx-auto"
                                        />
                                    </button>

                                    <CompetitionMetaBar comp={p} />
                                </article>
                            </div>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
