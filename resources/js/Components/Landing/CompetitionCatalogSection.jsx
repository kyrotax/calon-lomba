import { useEffect, useRef, useState } from 'react';
import { usePage } from '@inertiajs/react';
import { motion, useMotionValue, useSpring, useTransform } from 'motion/react';
import { COMPETITIONS } from '../../data/mockLandingData';
import { SPRING_BOUNCE, SPRING_SNAPPY, VIEWPORT_ONCE } from '../../lib/motionPresets';

const CURATED_COMPETITIONS = COMPETITIONS.slice(0, 3);

// Susunan kipas (fanned deck) untuk 3 kartu
const FAN_TRANSFORMS = [
    { rotate: -9, y: 26, x: 10 },
    { rotate: 0, y: 0, x: 0 },
    { rotate: 9, y: 26, x: -10 },
];

const MASCOTS = [
    {
        id: 'trophy',
        shape: 'trophy',
        posClass: 'left-8 xl:left-24 top-6',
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
        posClass: 'left-2 xl:left-10 bottom-20',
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

function MascotBuddy({ mascot, mousePos }) {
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
            className={`hidden lg:block absolute ${mascot.posClass} pointer-events-none select-none z-10`}
            style={{ perspective: '650px' }}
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

export default function CompetitionCatalogSection() {
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const detailHref = role === 'admin' ? '/admin/dashboard' : role === 'vendor' ? '/vendor/competitions' : '/login';

    const [mousePos, setMousePos] = useState({ x: null, y: null });
    const [hoveredIndex, setHoveredIndex] = useState(null);
    const [selectedIndex, setSelectedIndex] = useState(1); // default kartu tengah aktif di mobile
    const [flippedId, setFlippedId] = useState(null);

    const activeIndex = hoveredIndex !== null ? hoveredIndex : selectedIndex;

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

    return (
        <div className="relative max-w-[1320px] mx-auto">
            {/* 3 Karakter 3D Tactile asimetris yang matanya & tubuhnya mengikuti kursor */}
            {MASCOTS.map((m) => (
                <MascotBuddy key={m.id} mascot={m} mousePos={mousePos} />
            ))}
            {/* Header Terpusat (gaya deck showcase) */}
            <motion.div
                initial={{ opacity: 0, y: 28 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={SPRING_BOUNCE}
                className="text-center mb-10 sm:mb-14 lg:mb-16"
            >
                <h3
                    className="font-display uppercase tracking-wide text-calo-lime leading-[0.94]"
                    style={{ fontSize: 'clamp(2.25rem, 4.6vw, 4.75rem)' }}
                >
                    LOMBA PILIHAN
                </h3>
                <p className="text-xs sm:text-sm lg:text-base font-bold text-white/90 mt-2.5 max-w-md mx-auto">
                    Arahkan kursor ke kartu, lalu klik untuk melihat jadwal tutup dan jumlah anggota tim.
                </p>
            </motion.div>

            {/* Fanned Card Deck */}
            <div
                className="relative flex items-end justify-center pt-2 pb-5 sm:pt-8 sm:pb-10 select-none overflow-x-clip"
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
                                className="relative flex-shrink-0 w-[196px] sm:w-[270px] lg:w-[310px] xl:w-[330px] h-[290px] sm:h-[400px] lg:h-[450px] -mx-16 sm:-mx-6 lg:-mx-5 cursor-pointer focus-visible:outline-none"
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
                                                    <span className="text-white/75 text-[11px] uppercase tracking-wider">Penyelenggara</span>
                                                    <span className="text-calo-lime">
                                                        Terverifikasi OTP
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
