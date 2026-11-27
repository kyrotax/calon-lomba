import { usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import { COMPETITIONS } from '../../data/mockLandingData';
import { SPRING_BOUNCE, SPRING_SNAPPY, VIEWPORT_ONCE } from '../../lib/motionPresets';

const CURATED_COMPETITIONS = COMPETITIONS.slice(0, 3);

export default function CompetitionCatalogSection() {
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const detailHref = role === 'admin' ? '/admin/dashboard' : role === 'vendor' ? '/vendor/competitions' : '/login';

    return (
        <div>
            <motion.div
                initial={{ opacity: 0, y: 32 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={SPRING_BOUNCE}
                className="mb-6 sm:mb-8 lg:mb-12"
            >
                <div className="text-[11px] sm:text-xs lg:text-sm xl:text-base font-extrabold uppercase tracking-[0.22em] text-white mb-1.5 sm:mb-2">
                    REKOMENDASI TERBARU
                </div>
                <h3
                    className="font-display uppercase tracking-wide text-calo-lime leading-[0.94]"
                    style={{ fontSize: 'clamp(2rem, 4.2vw, 4.75rem)' }}
                >
                    LOMBA PILIHAN
                </h3>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-7 lg:gap-8 xl:gap-10">
                {CURATED_COMPETITIONS.map((c, index) => (
                    <motion.article
                        key={c.id}
                        initial={{ opacity: 0, y: 44 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={VIEWPORT_ONCE}
                        transition={{ ...SPRING_BOUNCE, delay: index * 0.1 }}
                        whileHover={{ y: -5 }}
                        className="group w-full max-w-sm mx-auto lg:max-w-none rounded-2xl sm:rounded-3xl bg-calo-purpleDark border-2 border-calo-lime/70 hover:border-calo-lime motion-card-lime p-3.5 sm:p-5 xl:p-6 flex flex-col justify-between gap-3.5 sm:gap-5"
                    >
                        <div>
                            {/* Poster Preview Image */}
                            <div className="relative w-full h-56 sm:h-64 lg:h-auto lg:aspect-[4/5] rounded-xl sm:rounded-2xl overflow-hidden border-2 border-calo-lime bg-calo-purple mb-3 sm:mb-5">
                                <img
                                    src={c.poster}
                                    alt={`Poster ${c.title}`}
                                    width="800"
                                    height="1000"
                                    loading="lazy"
                                    className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                                />

                                <span className="absolute top-3 right-3 px-3 py-1 rounded-full text-[11px] font-extrabold uppercase tracking-[0.12em] bg-calo-lime text-calo-purple border border-calo-purpleDark">
                                    {c.category}
                                </span>
                            </div>

                            {/* Organizer & Verified OTP Badge + Clean Deadline */}
                            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                                <div className="inline-flex items-center gap-1.5 pr-3 pl-1.5 py-1 rounded-full bg-calo-purple border border-calo-lime/60">
                                    <span className="w-5 h-5 rounded-full bg-calo-lime text-calo-purple font-extrabold text-[10px] flex items-center justify-center">
                                        {c.orgCode}
                                    </span>
                                    <span className="text-xs font-bold text-white">{c.org}</span>
                                    <svg className="w-4 h-4 text-calo-lime" fill="currentColor" viewBox="0 0 20 20" aria-label="Terverifikasi OTP">
                                        <path
                                            fillRule="evenodd"
                                            d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                                            clipRule="evenodd"
                                        />
                                    </svg>
                                </div>

                                <div className="inline-flex items-center overflow-hidden rounded-full border-2 border-calo-lime bg-calo-purple shadow-[2px_2px_0_#D8FF2A] text-[11px] xl:text-xs font-extrabold tabular-nums whitespace-nowrap max-w-full">
                                    <span className="inline-flex items-center gap-1.5 bg-calo-lime text-calo-purple px-2 xl:px-2.5 py-1 uppercase tracking-wider flex-shrink-0">
                                        <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24" aria-hidden="true">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                                        </svg>
                                        <span>Deadline</span>
                                    </span>
                                    <span className="px-2.5 xl:px-3 py-1 text-calo-lime whitespace-nowrap">
                                        {c.day} {c.month} {c.year}{' '}
                                        <span className="text-white font-bold">· {c.daysLeft} hari</span>
                                    </span>
                                </div>
                            </div>

                            <h4 className="font-condensed font-extrabold text-xl sm:text-3xl xl:text-[2rem] uppercase text-calo-lime leading-tight">
                                {c.title}
                            </h4>

                            <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mt-2.5 sm:mt-3.5">
                                <span className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-calo-purple border border-calo-lime/45 text-[11px] sm:text-xs xl:text-sm font-bold text-white">
                                    <svg className="w-3.5 h-3.5 text-calo-lime" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M17 20h5v-2a4 4 0 00-4-4h-1m-4 6H2v-2a4 4 0 014-4h6a4 4 0 014 4v2zM9 10a4 4 0 100-8 4 4 0 000 8zm8 1a3 3 0 100-6 3 3 0 000 6z"
                                        />
                                    </svg>
                                    <span>
                                        {c.minMembers === c.maxMembers
                                            ? `${c.maxMembers} Anggota Tim`
                                            : `${c.minMembers}–${c.maxMembers} Anggota Tim`}
                                    </span>
                                </span>

                                <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1 rounded-full bg-calo-purple border text-[11px] sm:text-xs xl:text-sm font-bold ${
                                        c.requiresAdvisor ? 'border-calo-lime text-calo-lime' : 'border-white/40 text-white'
                                    }`}
                                >
                                    <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                        <path
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                            d="M12 14l9-5-9-5-9 5 9 5zm0 0v6m-5-3.5V19a5 5 0 0010 0v-2.5"
                                        />
                                    </svg>
                                    <span>{c.requiresAdvisor ? 'Wajib Dosen Pembimbing' : 'Tanpa Dosen'}</span>
                                </span>
                            </div>
                        </div>

                        <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }} transition={SPRING_SNAPPY} className="pt-1 sm:pt-2">
                            <a
                                href={detailHref}
                                className="block w-full text-center px-5 sm:px-6 py-2.5 sm:py-3 xl:py-3.5 rounded-full bg-calo-lime hover:bg-calo-purple text-calo-purple hover:text-calo-lime border-2 border-calo-lime font-condensed font-extrabold text-xs sm:text-sm xl:text-base uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                Lihat Detail →
                            </a>
                        </motion.div>
                    </motion.article>
                ))}
            </div>
        </div>
    );
}
