import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import { COMPETITIONS } from '../../data/mockLandingData';
import { SPRING_BOUNCE, SPRING_SNAPPY, VIEWPORT_ONCE } from '../../lib/motionPresets';

const CURATED_COMPETITIONS = COMPETITIONS.slice(0, 3);

// Susunan kipas (fanned deck) untuk 3 kartu
const FAN_TRANSFORMS = [
    { rotate: -9, y: 26, x: 10 },
    { rotate: 0, y: 0, x: 0 },
    { rotate: 9, y: 26, x: -10 },
];

export default function CompetitionCatalogSection() {
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const detailHref = role === 'admin' ? '/admin/dashboard' : role === 'vendor' ? '/vendor/competitions' : '/login';

    const [hoveredIndex, setHoveredIndex] = useState(null);
    const [selectedIndex, setSelectedIndex] = useState(1); // default kartu tengah aktif di mobile
    const [flippedId, setFlippedId] = useState(null);

    const activeIndex = hoveredIndex !== null ? hoveredIndex : selectedIndex;

    const handleCardClick = (index, id) => {
        setSelectedIndex(index);
        setFlippedId((prev) => (prev === id ? null : id));
    };

    return (
        <div className="max-w-[1320px] mx-auto">
            {/* Header Terpusat (gaya deck showcase) */}
            <motion.div
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={SPRING_BOUNCE}
                className="text-center mb-10 sm:mb-14 lg:mb-16"
            >
                <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-calo-purpleDark border border-calo-lime/60 text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.2em] text-calo-lime mb-3">
                    <span>REKOMENDASI TERBARU</span>
                </div>
                <h3
                    className="font-display uppercase tracking-wide text-calo-lime leading-[0.94]"
                    style={{ fontSize: 'clamp(2.25rem, 4.6vw, 4.75rem)' }}
                >
                    LOMBA PILIHAN
                </h3>
                <p className="text-xs sm:text-sm lg:text-base font-bold text-white/90 mt-2.5 max-w-md mx-auto">
                    Arahkan kursor untuk memilih kartu, lalu klik untuk membalik dan melihat detail lomba.
                </p>
            </motion.div>

            {/* Fanned Card Deck */}
            <div
                className="relative flex items-end justify-center pt-4 pb-6 sm:pt-8 sm:pb-10 select-none"
                onMouseLeave={() => setHoveredIndex(null)}
            >
                <div className="flex items-end justify-center w-full">
                    {CURATED_COMPETITIONS.map((c, index) => {
                        const base = FAN_TRANSFORMS[index] ?? { rotate: 0, y: 0, x: 0 };
                        const isFlipped = flippedId === c.id;
                        const isActive = activeIndex === index || isFlipped;
                        const hasFocusElsewhere = (hoveredIndex !== null && hoveredIndex !== index && !isFlipped)
                            || (flippedId !== null && !isFlipped);

                        const targetRotate = isActive ? 0 : base.rotate;
                        const targetY = isFlipped ? -24 : isActive ? -20 : base.y;
                        const targetScale = isFlipped ? 1.05 : isActive ? 1.06 : hasFocusElsewhere ? 0.94 : 0.97;
                        const targetOpacity = hasFocusElsewhere ? 0.72 : 1;
                        const zIndex = isFlipped ? 40 : hoveredIndex === index ? 35 : selectedIndex === index ? 25 : 10 + index;

                        return (
                            <motion.div
                                key={c.id}
                                initial={{ opacity: 0, y: 48, rotate: base.rotate }}
                                whileInView={{ opacity: targetOpacity, y: targetY, rotate: targetRotate, scale: targetScale }}
                                animate={{ opacity: targetOpacity, y: targetY, rotate: targetRotate, scale: targetScale }}
                                viewport={VIEWPORT_ONCE}
                                transition={SPRING_SNAPPY}
                                style={{
                                    zIndex,
                                    perspective: '1200px',
                                }}
                                onMouseEnter={() => setHoveredIndex(index)}
                                onClick={() => handleCardClick(index, c.id)}
                                role="button"
                                tabIndex={0}
                                aria-pressed={isFlipped}
                                aria-label={`${c.title} — klik untuk ${isFlipped ? 'menutup' : 'melihat'} detail lomba`}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        handleCardClick(index, c.id);
                                    }
                                }}
                                className="relative flex-shrink-0 w-[230px] sm:w-[270px] lg:w-[310px] xl:w-[330px] h-[340px] sm:h-[400px] lg:h-[450px] -mx-14 sm:-mx-6 lg:-mx-5 cursor-pointer focus-visible:outline-none"
                            >
                                {/* 3D Flipper Container */}
                                <motion.div
                                    animate={{ rotateY: isFlipped ? 180 : 0 }}
                                    transition={{ type: 'spring', stiffness: 240, damping: 22 }}
                                    style={{ transformStyle: 'preserve-3d' }}
                                    className="relative w-full h-full"
                                >
                                    {/* SISI DEPAN: Poster & Badge ala Nintendo Switch Card */}
                                    <div
                                        style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                                        className={`absolute inset-0 rounded-[26px] sm:rounded-[30px] bg-calo-purpleDark border-2 overflow-hidden flex flex-col transition-shadow duration-200 ${
                                            isActive
                                                ? 'border-calo-lime shadow-[0_14px_34px_rgba(0,0,0,0.45),6px_6px_0_#B8F818]'
                                                : 'border-calo-lime/60 shadow-[0_10px_24px_rgba(0,0,0,0.35)]'
                                        }`}
                                    >
                                        {/* Top Card Header */}
                                        <div className="px-4 pt-4 pb-2.5 flex items-start justify-between gap-2 bg-gradient-to-b from-calo-purpleDark via-calo-purpleDark to-calo-purple/90">
                                            <div className="min-w-0">
                                                <span className="inline-block text-[10px] font-extrabold uppercase tracking-[0.14em] text-calo-lime/90">
                                                    {c.category}
                                                </span>
                                                <h4 className="font-condensed font-extrabold text-lg sm:text-xl lg:text-2xl uppercase text-white leading-tight truncate">
                                                    {c.org}
                                                </h4>
                                            </div>
                                            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-calo-lime text-calo-purple font-extrabold text-[11px] tabular-nums flex-shrink-0 shadow-sm">
                                                <span>{c.daysLeft}h</span>
                                            </span>
                                        </div>

                                        {/* Poster Visual */}
                                        <div className="relative flex-1 mx-3 mb-3 rounded-2xl overflow-hidden border border-calo-lime/50 bg-calo-purple">
                                            <img
                                                src={c.poster}
                                                alt={`Poster ${c.title}`}
                                                width="800"
                                                height="1000"
                                                loading="lazy"
                                                className="w-full h-full object-cover object-top"
                                            />
                                            <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-calo-purpleDark/95 via-calo-purpleDark/70 to-transparent flex items-center justify-between gap-2">
                                                <span className="text-[11px] font-extrabold text-white truncate">
                                                    {c.title}
                                                </span>
                                                <span className="text-[10px] font-extrabold uppercase tracking-wider text-calo-lime flex-shrink-0">
                                                    Info ↻
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* SISI BELAKANG: Detail Informasi Lomba */}
                                    <div
                                        style={{
                                            backfaceVisibility: 'hidden',
                                            WebkitBackfaceVisibility: 'hidden',
                                            transform: 'rotateY(180deg)',
                                        }}
                                        className="absolute inset-0 rounded-[26px] sm:rounded-[30px] bg-calo-purpleDark border-2 border-calo-lime shadow-[0_14px_34px_rgba(0,0,0,0.45),6px_6px_0_#B8F818] p-4 sm:p-5 lg:p-6 flex flex-col justify-between"
                                    >
                                        <div>
                                            {/* Top Bar Back */}
                                            <div className="flex items-center justify-between gap-2 mb-3">
                                                <div className="inline-flex items-center gap-1.5 pr-2.5 pl-1 py-0.5 rounded-full bg-calo-purple border border-calo-lime/70">
                                                    <span className="w-5 h-5 rounded-full bg-calo-lime text-calo-purple font-extrabold text-[10px] flex items-center justify-center">
                                                        {c.orgCode}
                                                    </span>
                                                    <span className="text-[11px] font-bold text-white truncate max-w-[110px]">{c.org}</span>
                                                </div>

                                                <span className="px-2.5 py-1 rounded-full bg-calo-purple border border-calo-lime/60 text-[10px] font-extrabold uppercase tracking-wider text-calo-lime">
                                                    ↻ Balik
                                                </span>
                                            </div>

                                            <span className="inline-block px-2.5 py-0.5 rounded-full bg-calo-lime text-calo-purple text-[10px] font-extrabold uppercase tracking-[0.14em] mb-2">
                                                {c.category}
                                            </span>

                                            <h4 className="font-condensed font-extrabold text-xl sm:text-2xl lg:text-[1.65rem] uppercase text-calo-lime leading-tight mb-3">
                                                {c.title}
                                            </h4>

                                            {/* Info List */}
                                            <div className="space-y-2 text-xs sm:text-sm font-bold text-white">
                                                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-calo-purple border border-calo-lime/40">
                                                    <span className="text-white/75 text-[11px] uppercase tracking-wider">Deadline</span>
                                                    <span className="text-calo-lime tabular-nums">
                                                        {c.day} {c.month} {c.year} ({c.daysLeft} hari)
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-calo-purple border border-calo-lime/40">
                                                    <span className="text-white/75 text-[11px] uppercase tracking-wider">Tim</span>
                                                    <span>
                                                        {c.minMembers === c.maxMembers
                                                            ? `${c.maxMembers} Anggota`
                                                            : `${c.minMembers}–${c.maxMembers} Anggota`}
                                                    </span>
                                                </div>

                                                <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-calo-purple border border-calo-lime/40">
                                                    <span className="text-white/75 text-[11px] uppercase tracking-wider">Pembimbing</span>
                                                    <span className={c.requiresAdvisor ? 'text-calo-lime' : 'text-white'}>
                                                        {c.requiresAdvisor ? 'Wajib Dosen' : 'Tanpa Dosen'}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>

                                        <a
                                            href={detailHref}
                                            onClick={(e) => e.stopPropagation()}
                                            className="mt-3 block w-full text-center px-5 py-2.5 sm:py-3 rounded-full bg-calo-lime hover:bg-white text-calo-purple font-condensed font-extrabold text-xs sm:text-sm lg:text-base uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                        >
                                            Lihat Detail →
                                        </a>
                                    </div>
                                </motion.div>
                            </motion.div>
                        );
                    })}
                </div>
            </div>

            {/* Quick Selector Dots untuk Mobile & Aksesibilitas */}
            <div className="flex items-center justify-center gap-2.5 mt-4">
                {CURATED_COMPETITIONS.map((c, index) => {
                    const isCurrent = activeIndex === index;
                    return (
                        <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                                setSelectedIndex(index);
                                setFlippedId(null);
                            }}
                            aria-label={`Pilih ${c.title}`}
                            className={`h-2.5 rounded-full transition-all cursor-pointer ${
                                isCurrent
                                    ? 'w-8 bg-calo-lime'
                                    : 'w-2.5 bg-calo-lime/35 hover:bg-calo-lime/65'
                            }`}
                        />
                    );
                })}
            </div>
        </div>
    );
}
