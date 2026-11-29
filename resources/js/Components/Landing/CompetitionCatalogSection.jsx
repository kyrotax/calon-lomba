import { useEffect, useRef, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring, useTransform } from 'motion/react';
import { COMPETITIONS } from '../../data/mockLandingData';
import { SPRING_BOUNCE, SPRING_SNAPPY, VIEWPORT_ONCE } from '../../lib/motionPresets';

const CURATED_COMPETITIONS = COMPETITIONS.slice(0, 3);

// Susunan kipas (fanned deck) untuk 3 kartu
const FAN_TRANSFORMS = [
    { rotate: -9, y: 18, x: 10 },
    { rotate: 0, y: 0, x: 0 },
    { rotate: 9, y: 18, x: -10 },
];

const MOBILE_SLIDE_VARIANTS = {
    enter: (direction) => ({ opacity: 0, x: direction * 32 }),
    center: { opacity: 1, x: 0 },
    exit: (direction) => ({ opacity: 0, x: -direction * 32 }),
};

const MASCOTS = [
    {
        id: 'trophy',
        shape: 'trophy',
        posClass: 'left-8 xl:left-24 top-4',
        size: 96,
        fill: '#B8F818',
        shade: '#8BC90A',
        accent: '#521BA6',
        eyeColor: '#2C0B63',
        floatDelay: 0,
        tiltBase: -9,
    },
    {
        id: 'medal',
        shape: 'medal',
        posClass: 'left-2 xl:left-10 bottom-12',
        size: 96,
        fill: '#521BA6',
        shade: '#380E7A',
        accent: '#B8F818',
        eyeColor: '#2C0B63',
        floatDelay: 0.7,
        tiltBase: 8,
    },
    {
        id: 'crown',
        shape: 'crown',
        posClass: 'right-0 xl:right-2 top-1/2 -translate-y-1/2',
        size: 94,
        fill: '#F5F3FF',
        shade: '#D8CEF8',
        accent: '#B8F818',
        eyeColor: '#521BA6',
        floatDelay: 0.4,
        tiltBase: 10,
    },
];

function MascotBuddy({ mascot, mousePos, scrollY }) {
    const ref = useRef(null);

    const targetEyeX = useMotionValue(0);
    const targetEyeY = useMotionValue(0);
    const targetRotX = useMotionValue(0);
    const targetRotY = useMotionValue(0);
    const targetShiftX = useMotionValue(0);
    const targetShiftY = useMotionValue(0);

    const eyeX = useSpring(targetEyeX, { stiffness: 260, damping: 20 });
    const eyeY = useSpring(targetEyeY, { stiffness: 260, damping: 20 });
    const rotateX = useSpring(targetRotX, { stiffness: 180, damping: 18 });
    const rotateY = useSpring(targetRotY, { stiffness: 180, damping: 18 });
    const bodyX = useSpring(targetShiftX, { stiffness: 140, damping: 18 });
    const bodyY = useSpring(targetShiftY, { stiffness: 140, damping: 18 });

    useEffect(() => {
        if (!ref.current || mousePos.x === null) return;
        const rect = ref.current.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const dx = mousePos.x - cx;
        const dy = mousePos.y - cy;
        const dist = Math.hypot(dx, dy) || 1;
        const clampedFactor = Math.min(1, dist / 280);
        const ux = (dx / dist) * clampedFactor;
        const uy = (dy / dist) * clampedFactor;

        targetEyeX.set(ux * 8.5);
        targetEyeY.set(uy * 7);
        targetRotY.set(ux * 26);
        targetRotX.set(-uy * 24);
        targetShiftX.set(ux * 20);
        targetShiftY.set(uy * 16);
    }, [mousePos, targetEyeX, targetEyeY, targetRotX, targetRotY, targetShiftX, targetShiftY]);

    const gradId = `grad-${mascot.id}`;

    return (
        <motion.div
            ref={ref}
            className={`hidden lg:block absolute ${mascot.posClass} pointer-events-none select-none z-10 will-change-transform`}
            style={{ perspective: '650px', y: scrollY }}
            initial={{ opacity: 0, scale: 0.6 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={VIEWPORT_ONCE}
            transition={{ ...SPRING_BOUNCE, delay: 0.15 + mascot.floatDelay * 0.15 }}
        >
            <motion.div
                animate={{ y: [0, -10, 0] }}
                transition={{
                    duration: 3.8 + mascot.floatDelay * 0.4,
                    ease: 'easeInOut',
                    repeat: Infinity,
                    delay: mascot.floatDelay,
                }}
            >
                <motion.div
                    style={{
                        x: bodyX,
                        y: bodyY,
                        rotateX,
                        rotateY,
                        rotateZ: mascot.tiltBase,
                        transformStyle: 'preserve-3d',
                    }}
                    className="drop-shadow-[0_14px_18px_rgba(24,5,56,0.45)] will-change-transform"
                >
                    <svg width={mascot.size} height={mascot.size} viewBox="0 0 100 100" fill="none" aria-hidden="true">
                        <defs>
                            <radialGradient id={gradId} cx="32%" cy="28%" r="72%">
                                <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.5" />
                                <stop offset="40%" stopColor={mascot.fill} stopOpacity="1" />
                                <stop offset="100%" stopColor={mascot.shade} stopOpacity="1" />
                            </radialGradient>
                        </defs>

                        {/* 1. PIALA JUARA 3D */}
                        {mascot.shape === 'trophy' && (
                            <>
                                {/* Gagang kiri & kanan */}
                                <path d="M24 24 C10 24 10 48 25 48" stroke={mascot.fill} strokeWidth="6" strokeLinecap="round" fill="none" />
                                <path d="M76 24 C90 24 90 48 75 48" stroke={mascot.fill} strokeWidth="6" strokeLinecap="round" fill="none" />
                                {/* Leher & alas piala */}
                                <rect x="44" y="65" width="12" height="14" rx="4" fill={mascot.shade} />
                                <rect x="30" y="77" width="40" height="12" rx="6" fill={mascot.accent} stroke={mascot.fill} strokeWidth="2" />
                                {/* Badan piala 3D glossy */}
                                <path
                                    d="M24 18 H76 C76 52 66 68 50 68 C34 68 24 52 24 18 Z"
                                    fill={`url(#${gradId})`}
                                    stroke="rgba(255,255,255,0.35)"
                                    strokeWidth="2"
                                />
                                <ellipse cx="38" cy="28" rx="9" ry="3.5" transform="rotate(-18 38 28)" fill="white" fillOpacity="0.45" />
                                <motion.g style={{ x: eyeX, y: eyeY }}>
                                    <rect x="38" y="34" width="7.5" height="14" rx="3.75" fill={mascot.eyeColor} />
                                    <rect x="54.5" y="34" width="7.5" height="14" rx="3.75" fill={mascot.eyeColor} />
                                </motion.g>
                            </>
                        )}

                        {/* 2. MEDALI PEMENANG 3D */}
                        {mascot.shape === 'medal' && (
                            <>
                                {/* Pita medali */}
                                <path d="M30 10 L46 38 H34 L18 10 Z" fill={mascot.fill} stroke={mascot.accent} strokeWidth="2" />
                                <path d="M70 10 L54 38 H66 L82 10 Z" fill={mascot.fill} stroke={mascot.accent} strokeWidth="2" />
                                {/* Ring pengait */}
                                <circle cx="50" cy="34" r="5" fill="none" stroke={mascot.accent} strokeWidth="3" />
                                {/* Keping medali 3D glossy */}
                                <circle cx="50" cy="63" r="27" fill={mascot.accent} stroke="rgba(255,255,255,0.4)" strokeWidth="2.5" />
                                <circle cx="50" cy="63" r="21" fill="none" stroke={mascot.fill} strokeOpacity="0.35" strokeWidth="2" strokeDasharray="4 3" />
                                <ellipse cx="39" cy="48" rx="8" ry="3.5" transform="rotate(-28 39 48)" fill="white" fillOpacity="0.45" />
                                <motion.g style={{ x: eyeX, y: eyeY }}>
                                    <rect x="38.5" y="55" width="7.5" height="14.5" rx="3.75" fill={mascot.eyeColor} />
                                    <rect x="54" y="55" width="7.5" height="14.5" rx="3.75" fill={mascot.eyeColor} />
                                </motion.g>
                            </>
                        )}

                        {/* 3. MAHKOTA JUARA 3D */}
                        {mascot.shape === 'crown' && (
                            <>
                                {/* Badan mahkota 3D glossy */}
                                <path
                                    d="M14 34 L31 50 L50 24 L69 50 L86 34 L80 78 C79 82 76 84 72 84 H28 C24 84 21 82 20 78 Z"
                                    fill={`url(#${gradId})`}
                                    stroke="rgba(82,27,166,0.28)"
                                    strokeWidth="2"
                                    strokeLinejoin="round"
                                />
                                {/* Permata puncak mahkota */}
                                <circle cx="14" cy="31" r="6" fill={mascot.accent} stroke="#521BA6" strokeWidth="1.5" />
                                <circle cx="50" cy="20" r="7" fill={mascot.accent} stroke="#521BA6" strokeWidth="1.5" />
                                <circle cx="86" cy="31" r="6" fill={mascot.accent} stroke="#521BA6" strokeWidth="1.5" />
                                <ellipse cx="38" cy="56" rx="8" ry="3" transform="rotate(-18 38 56)" fill="white" fillOpacity="0.55" />
                                <motion.g style={{ x: eyeX, y: eyeY }}>
                                    <rect x="38" y="57" width="7.5" height="14" rx="3.75" fill={mascot.eyeColor} />
                                    <rect x="54.5" y="57" width="7.5" height="14" rx="3.75" fill={mascot.eyeColor} />
                                </motion.g>
                            </>
                        )}
                    </svg>
                </motion.div>
            </motion.div>
        </motion.div>
    );
}

/** Shared front/back 3D faces for both mobile carousel and desktop fanned deck */
function CompetitionCardFaces({ competition, isActive, isFlipped, detailHref }) {
    const c = competition;

    return (
        <motion.div
            animate={{ rotateY: isFlipped ? 180 : 0 }}
            transition={{ type: 'spring', stiffness: 240, damping: 22 }}
            style={{ transformStyle: 'preserve-3d' }}
            className="relative w-full h-full"
        >
            {/* SISI DEPAN: Poster & Badge ala Nintendo Switch Card */}
            <div
                style={{ backfaceVisibility: 'hidden', WebkitBackfaceVisibility: 'hidden' }}
                className={`absolute inset-0 w-full h-full rounded-[26px] sm:rounded-[30px] bg-calo-purpleDark border-2 overflow-hidden flex flex-col transition-shadow duration-200 ${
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
                    <div className="absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-calo-purpleDark/95 via-calo-purpleDark/70 to-transparent flex items-center justify-between gap-2 min-w-0">
                        <span className="flex-1 min-w-0 text-[11px] font-extrabold text-white truncate">
                            {c.title}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-calo-lime flex-shrink-0">
                            Info ↻
                        </span>
                    </div>
                </div>
            </div>

            {/* SISI BELAKANG: Detail Informasi Lomba (strict containment, zero offside) */}
            <div
                style={{
                    backfaceVisibility: 'hidden',
                    WebkitBackfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                }}
                className="absolute inset-0 w-full h-full box-border rounded-[26px] sm:rounded-[30px] bg-calo-purpleDark border-2 border-calo-lime shadow-[0_14px_34px_rgba(0,0,0,0.45),-6px_6px_0_#B8F818] p-3.5 sm:p-4 lg:p-5 flex flex-col justify-between overflow-hidden"
            >
                <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
                    {/* Top Bar Back */}
                    <div className="flex items-center justify-between gap-1.5 mb-2.5 shrink-0">
                        <div className="inline-flex items-center gap-1.5 pr-2.5 pl-1 py-0.5 rounded-full bg-calo-purple border border-calo-lime/70 min-w-0 max-w-[66%]">
                            <span className="w-5 h-5 shrink-0 rounded-full bg-calo-lime text-calo-purple font-extrabold text-[10px] flex items-center justify-center">
                                {c.orgCode}
                            </span>
                            <span className="text-[11px] font-bold text-white truncate">{c.org}</span>
                        </div>

                        <span className="shrink-0 whitespace-nowrap px-2.5 py-1 rounded-full bg-calo-purple border border-calo-lime/60 text-[10px] font-extrabold uppercase tracking-wider text-calo-lime">
                            ↻ Balik
                        </span>
                    </div>

                    <span className="inline-block self-start px-2.5 py-0.5 rounded-full bg-calo-lime text-calo-purple text-[10px] font-extrabold uppercase tracking-[0.14em] mb-1.5 shrink-0">
                        {c.category}
                    </span>

                    <h4 className="font-condensed font-extrabold text-base sm:text-lg lg:text-2xl uppercase text-calo-lime leading-[1.15] mb-2.5 line-clamp-2 shrink-0">
                        {c.title}
                    </h4>

                    {/* Info List */}
                    <div className="space-y-1.5 sm:space-y-2 text-[11px] sm:text-xs font-bold text-white shrink-0">
                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-calo-purple border border-calo-lime/40 min-w-0">
                            <span className="text-white/75 text-[10px] sm:text-[11px] uppercase tracking-wider shrink-0">Deadline</span>
                            <span className="text-calo-lime tabular-nums text-right truncate min-w-0">
                                {c.day} {c.month} {c.year} ({c.daysLeft} hari)
                            </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-calo-purple border border-calo-lime/40 min-w-0">
                            <span className="text-white/75 text-[10px] sm:text-[11px] uppercase tracking-wider shrink-0">Tim</span>
                            <span className="text-right truncate min-w-0">
                                {c.minMembers === c.maxMembers
                                    ? `${c.maxMembers} Anggota`
                                    : `${c.minMembers}–${c.maxMembers} Anggota`}
                            </span>
                        </div>

                        <div className="flex items-center justify-between gap-2 px-2.5 py-1.5 sm:px-3 sm:py-2 rounded-xl bg-calo-purple border border-calo-lime/40 min-w-0">
                            <span className="text-white/75 text-[10px] sm:text-[11px] uppercase tracking-wider shrink-0">Penyelenggara</span>
                            <span className="text-calo-lime text-right truncate min-w-0">
                                Terverifikasi OTP
                            </span>
                        </div>
                    </div>
                </div>

                <a
                    href={detailHref}
                    onClick={(e) => e.stopPropagation()}
                    className="mt-2.5 shrink-0 block w-full text-center px-4 py-2 sm:py-2.5 lg:py-3 rounded-full bg-calo-lime hover:bg-white text-calo-purple font-condensed font-extrabold text-xs sm:text-sm lg:text-base uppercase tracking-[0.14em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    Lihat Detail →
                </a>
            </div>
        </motion.div>
    );
}

export default function CompetitionCatalogSection() {
    const catalogRef = useRef(null);
    const touchStartXRef = useRef(null);
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const detailHref = role === 'admin' ? '/admin/dashboard' : role === 'vendor' ? '/vendor/competitions' : '/login';

    const { scrollYProgress } = useScroll({
        target: catalogRef,
        offset: ['start end', 'end start'],
    });
    const smoothScroll = useSpring(scrollYProgress, { stiffness: 150, damping: 28, restDelta: 0.001 });
    const mascotY = {
        trophy: useTransform(smoothScroll, [0, 1], [46, -54]),
        medal: useTransform(smoothScroll, [0, 1], [-28, 48]),
        crown: useTransform(smoothScroll, [0, 1], [56, -44]),
    };
    const headerY = useTransform(smoothScroll, [0, 1], [22, -16]);
    const deckY = useTransform(smoothScroll, [0, 1], [30, -18]);
    const deckScale = useTransform(smoothScroll, [0, 0.5, 1], [0.96, 1.01, 0.98]);

    const [mousePos, setMousePos] = useState({ x: null, y: null });
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const [selectedIndex, setSelectedIndex] = useState(1); // default kartu tengah aktif di mobile
    const [slideDirection, setSlideDirection] = useState(1);
    const [flippedId, setFlippedId] = useState(null);

    const activeIndex = hoveredIndex !== null ? hoveredIndex : selectedIndex;
    const activeMobileCompetition = CURATED_COMPETITIONS[selectedIndex];
    const isMobileFlipped = flippedId === activeMobileCompetition.id;

    useEffect(() => {
        const handleMove = (e) => {
            setMousePos({ x: e.clientX, y: e.clientY });
        };

        window.addEventListener('mousemove', handleMove, { passive: true });
        return () => window.removeEventListener('mousemove', handleMove);
    }, []);

    const handleCardClick = (index, id) => {
        setSelectedIndex(index);
        setFlippedId((prev) => (prev === id ? null : id));
    };

    const goPrev = () => {
        setSlideDirection(-1);
        setSelectedIndex((prev) => (prev - 1 + CURATED_COMPETITIONS.length) % CURATED_COMPETITIONS.length);
        setFlippedId(null);
        setHoveredIndex(null);
    };

    const goNext = () => {
        setSlideDirection(1);
        setSelectedIndex((prev) => (prev + 1) % CURATED_COMPETITIONS.length);
        setFlippedId(null);
        setHoveredIndex(null);
    };

    const handleTouchStart = (e) => {
        touchStartXRef.current = e.touches[0]?.clientX ?? null;
    };

    const handleTouchEnd = (e) => {
        if (touchStartXRef.current === null) return;
        const endX = e.changedTouches[0]?.clientX ?? touchStartXRef.current;
        const deltaX = endX - touchStartXRef.current;
        touchStartXRef.current = null;
        if (Math.abs(deltaX) < 40) return;
        if (deltaX < 0) goNext();
        else goPrev();
    };

    return (
        <div ref={catalogRef} className="relative max-w-[1320px] mx-auto">
            {/* 3 Karakter 3D Tactile asimetris dengan scroll depth berbeda + cursor tracking */}
            {MASCOTS.map((m) => (
                <MascotBuddy key={m.id} mascot={m} mousePos={mousePos} scrollY={mascotY[m.id]} />
            ))}
            {/* Header Terpusat (gaya deck showcase) */}
            <motion.div
                style={{ y: headerY }}
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={SPRING_BOUNCE}
                className="text-center mb-4 sm:mb-6 lg:mb-6 will-change-transform"
            >
                <h3
                    className="font-display uppercase tracking-wide text-calo-lime leading-[0.94]"
                    style={{ fontSize: 'clamp(2.1rem, 3.8vw, 4.25rem)' }}
                >
                    LOMBA PILIHAN
                </h3>
                <p className="text-xs sm:text-sm lg:text-base font-bold text-white/90 mt-1.5 max-w-md mx-auto">
                    Arahkan kursor ke kartu, lalu klik untuk melihat jadwal tutup dan jumlah anggota tim.
                </p>
            </motion.div>

            {/* Mobile Single-Card Carousel dengan Panah Kiri/Kanan */}
            <div className="sm:hidden relative flex items-center justify-center pt-4 pb-6 select-none">
                <button
                    type="button"
                    onClick={goPrev}
                    aria-label="Lomba sebelumnya"
                    className="w-10 h-10 rounded-full bg-calo-purpleDark border-2 border-calo-lime text-calo-lime shadow-[3px_3px_0_#B8F818] active:translate-y-0.5 flex items-center justify-center shrink-0 z-30 transition-[transform,background-color,color] duration-150 hover:bg-calo-lime hover:text-calo-purple cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                </button>

                <div
                    className="w-[min(256px,calc(100%-96px))] h-[384px] mx-2 relative"
                    style={{ perspective: '1200px' }}
                    onTouchStart={handleTouchStart}
                    onTouchEnd={handleTouchEnd}
                >
                    <AnimatePresence mode="wait" custom={slideDirection}>
                        <motion.div
                            key={activeMobileCompetition.id}
                            custom={slideDirection}
                            variants={MOBILE_SLIDE_VARIANTS}
                            initial="enter"
                            animate="center"
                            exit="exit"
                            transition={{ duration: 0.22, ease: 'easeOut' }}
                            onClick={() => handleCardClick(selectedIndex, activeMobileCompetition.id)}
                            role="button"
                            tabIndex={0}
                            aria-pressed={isMobileFlipped}
                            aria-label={`${activeMobileCompetition.title} — klik untuk ${isMobileFlipped ? 'menutup' : 'melihat'} detail lomba`}
                            onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                    e.preventDefault();
                                    handleCardClick(selectedIndex, activeMobileCompetition.id);
                                }
                            }}
                            style={{ perspective: '1200px' }}
                            className="w-full h-full cursor-pointer rounded-[26px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <CompetitionCardFaces
                                competition={activeMobileCompetition}
                                isActive
                                isFlipped={isMobileFlipped}
                                detailHref={detailHref}
                            />
                        </motion.div>
                    </AnimatePresence>
                </div>

                <button
                    type="button"
                    onClick={goNext}
                    aria-label="Lomba berikutnya"
                    className="w-10 h-10 rounded-full bg-calo-purpleDark border-2 border-calo-lime text-calo-lime shadow-[3px_3px_0_#B8F818] active:translate-y-0.5 flex items-center justify-center shrink-0 z-30 transition-[transform,background-color,color] duration-150 hover:bg-calo-lime hover:text-calo-purple cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                </button>
            </div>

            {/* Desktop / Tablet Fanned Card Deck */}
            <motion.div
                style={{ y: deckY, scale: deckScale }}
                className="hidden sm:flex items-end justify-center pt-6 pb-8 select-none overflow-x-clip will-change-transform"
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
                                className="relative flex-shrink-0 w-[240px] lg:w-[260px] xl:w-[275px] h-[340px] lg:h-[360px] xl:h-[375px] -mx-6 lg:-mx-5 cursor-pointer rounded-[26px] sm:rounded-[30px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                            >
                                <CompetitionCardFaces
                                    competition={c}
                                    isActive={isActive}
                                    isFlipped={isFlipped}
                                    detailHref={detailHref}
                                />
                            </motion.div>
                        );
                    })}
                </div>
            </motion.div>

            {/* Quick Selector Dots untuk Mobile & Aksesibilitas */}
            <div className="flex items-center justify-center gap-2.5 mt-2">
                {CURATED_COMPETITIONS.map((c, index) => {
                    const isCurrent = activeIndex === index;
                    return (
                        <button
                            key={c.id}
                            type="button"
                            onClick={() => {
                                setSlideDirection(index >= selectedIndex ? 1 : -1);
                                setSelectedIndex(index);
                                setFlippedId(null);
                            }}
                            aria-label={`Pilih ${c.title}`}
                            className={`h-2.5 rounded-full transition-[width,background-color] duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                                isCurrent
                                    ? 'w-8 bg-calo-lime'
                                    : 'w-2.5 bg-calo-lime/35 hover:bg-calo-lime/65'
                            }`}
                        />
                    );
                })}
                <span className="sm:hidden ml-1 text-[11px] font-extrabold text-calo-lime/90 tabular-nums">
                    {selectedIndex + 1} / {CURATED_COMPETITIONS.length}
                </span>
            </div>
        </div>
    );
}
