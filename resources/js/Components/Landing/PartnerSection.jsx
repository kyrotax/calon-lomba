import { useRef } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'motion/react';
import { SPRING_BOUNCE, SPRING_SNAPPY, VIEWPORT_ONCE } from '../../lib/motionPresets';

const MotionLink = motion.create(Link);

const PASS_CARDS = [
    {
        title: 'VERIFIKASI OTP EMAIL',
        sub: 'RESMI & CEPAT',
        bgClass: 'bg-[#3E1282] border-calo-lime/65 text-white',
        titleClass: 'text-calo-lime',
        subClass: 'text-white/80',
        zIndex: 10,
        offsetTop: 22,
        enterDelay: 0.26, // belakang muncul terakhir
        flashDelay: 0,
    },
    {
        title: 'ATUR JADWAL WIB',
        sub: 'PUBLISH / ARSIP',
        bgClass: 'bg-calo-purple border-calo-lime text-white',
        titleClass: 'text-white',
        subClass: 'text-calo-lime',
        zIndex: 15,
        offsetTop: 78,
        enterDelay: 0.14, // tengah muncul kedua
        flashDelay: 0.5,
    },
    {
        title: 'LINK PENDAFTARAN PANITIA',
        sub: 'SITUS RESMI ↗',
        bgClass: 'bg-calo-lime border-[#3E1282] text-calo-purpleDark',
        titleClass: 'text-calo-purpleDark',
        subClass: 'text-calo-purpleDark/85',
        zIndex: 20,
        offsetTop: 134,
        enterDelay: 0.02, // depan muncul duluan
        flashDelay: 1.0,
    },
];

function PartnerWalletPass({ cardScrollY }) {
    const walletRef = useRef(null);
    const isInView = useInView(walletRef, { once: true, amount: 0.25 });

    return (
        <div ref={walletRef} className="relative w-full max-w-[440px] sm:max-w-[520px] mx-auto lg:ml-auto lg:mr-0 select-none">
            {/* clipPath hanya memotong tepat di batas bawah kantong agar shadow atas/samping tidak pernah terpotong kotak */}
            <div
                className="relative w-full h-[306px] sm:h-[352px]"
                style={{ clipPath: 'inset(-40px -40px 2px -40px)' }}
            >
                {/* 3 Kartu bertumpuk: fan-out scroll depth per kartu + masuk serentak */}
                {PASS_CARDS.map((card, idx) => (
                    <motion.div
                        key={card.title}
                        style={{
                            top: `${card.offsetTop}px`,
                            zIndex: card.zIndex,
                            y: cardScrollY?.[idx],
                        }}
                        className="absolute inset-x-2.5 sm:inset-x-5 h-[112px] sm:h-[126px] will-change-transform"
                    >
                        <motion.div
                            initial={{ y: 150, opacity: 0 }}
                            animate={isInView ? { y: 0, opacity: 1 } : { y: 150, opacity: 0 }}
                            whileHover={{ y: -10 }}
                            transition={{
                                y: { type: 'spring', stiffness: 260, damping: 24, delay: card.enterDelay },
                                opacity: { duration: 0.22, delay: card.enterDelay },
                            }}
                            className={`relative h-full w-full rounded-2xl border-2 px-3.5 sm:px-6 pt-3 sm:pt-3.5 pb-4 overflow-hidden cursor-default ${card.bgClass}`}
                        >
                        {/* Smooth Flashing Wave Sweep */}
                        <motion.div
                            aria-hidden="true"
                            animate={{ x: ['-120%', '220%'] }}
                            transition={{
                                duration: 3.6,
                                ease: 'easeInOut',
                                repeat: Infinity,
                                repeatDelay: 1.8,
                                delay: card.flashDelay,
                            }}
                            className="pointer-events-none absolute inset-y-0 w-1/2 -skew-x-12 bg-gradient-to-r from-transparent via-white/25 to-transparent"
                        />

                        <div className="relative z-10 flex items-center justify-between gap-2">
                            <span className={`font-display text-base sm:text-2xl uppercase tracking-wide leading-none truncate ${card.titleClass}`}>
                                {card.title}
                            </span>
                            <span className={`text-[9px] sm:text-xs font-extrabold uppercase tracking-[0.1em] sm:tracking-[0.12em] flex-shrink-0 ${card.subClass}`}>
                                {card.sub}
                            </span>
                        </div>
                        </motion.div>
                    </motion.div>
                ))}

                {/* Kantong Dompet Depan — tanpa tulisan Partner Pass */}
                <div className="absolute inset-x-0 bottom-0 h-[126px] sm:h-[156px] z-30 pointer-events-none">
                    <svg
                        viewBox="0 0 520 156"
                        preserveAspectRatio="none"
                        className="w-full h-full"
                        aria-hidden="true"
                    >
                        {/* Body kantong dengan lekukan U di tengah atas */}
                        <path
                            d="M 18,2 L 200,2 C 214,2 221,11 226,20 C 234,36 246,43 260,43 C 274,43 286,36 294,20 C 299,11 306,2 320,2 L 502,2 C 511,2 518,9 518,18 L 518,134 C 518,145 509,154 498,154 L 22,154 C 11,154 2,145 2,134 L 2,18 C 2,9 9,2 18,2 Z"
                            fill="#3E1282"
                            stroke="#B8F818"
                            strokeWidth="2.5"
                        />
                        {/* Jahitan putus-putus di dalam bibir kantong */}
                        <path
                            d="M 20,10 L 198,10 C 209,10 215,17 220,25 C 229,43 243,51 260,51 C 277,51 291,43 300,25 C 305,17 311,10 322,10 L 500,10 C 506,10 510,14 510,20 L 510,132 C 510,140 503,146 495,146 L 25,146 C 17,146 10,140 10,132 L 10,20 C 10,14 14,10 20,10 Z"
                            fill="none"
                            stroke="#B8F818"
                            strokeOpacity="0.4"
                            strokeWidth="1.5"
                            strokeDasharray="6 4"
                        />
                    </svg>
                </div>
            </div>
        </div>
    );
}

export default function PartnerSection({ embedded = false }) {
    const sectionRef = useRef(null);
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const partnerHref = role === 'admin' ? '/admin/dashboard' : role === 'vendor' ? '/vendor/competitions' : '/vendor/register';
    const loginHref = role === 'admin' ? '/admin/dashboard' : role === 'vendor' ? '/vendor/competitions' : role === 'student' ? '/student' : '/login';

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start end', 'end start'],
    });
    const smoothScroll = useSpring(scrollYProgress, { stiffness: 150, damping: 28, restDelta: 0.001 });
    const leftColY = useTransform(smoothScroll, [0, 1], [28, -22]);
    const rightColY = useTransform(smoothScroll, [0, 1], [-20, 22]);
    const cardScrollY = [
        useTransform(smoothScroll, [0, 1], [20, -18]),
        useTransform(smoothScroll, [0, 1], [10, -8]),
        useTransform(smoothScroll, [0, 1], [0, 6]),
    ];

    return (
        <section
            id={embedded ? undefined : 'partner'}
            ref={sectionRef}
            className="scroll-mt-24 w-full bg-calo-purpleDark py-14 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-14 xl:px-20 overflow-hidden"
        >
            <div className="max-w-[1280px] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-10 items-center">
                {/* Kiri: Statement & Dual Action */}
                <motion.div
                    style={{ y: leftColY }}
                    initial={{ opacity: 0, y: 36 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={VIEWPORT_ONCE}
                    transition={SPRING_BOUNCE}
                    className="lg:col-span-6 will-change-transform"
                >
                    <h2
                        className="font-display uppercase leading-[0.9] text-calo-lime"
                        style={{ fontSize: 'clamp(2.65rem, 6vw, 5.5rem)' }}
                    >
                        PUNYA LOMBA?
                        <br />
                        TAYANGKAN DI CALO.
                    </h2>

                    <p className="text-sm sm:text-base lg:text-lg font-medium text-white/85 mt-4 sm:mt-5 max-w-lg leading-relaxed">
                        Pasang poster lomba, atur jadwal pendaftaran WIB, dan arahkan peserta langsung ke form atau website panitia.
                    </p>

                    <div className="mt-7 sm:mt-8 flex flex-wrap items-center gap-5">
                        <MotionLink
                            href={partnerHref}
                            whileHover={{ y: -3, scale: 1.03 }}
                            whileTap={{ scale: 0.96 }}
                            transition={SPRING_SNAPPY}
                            className="btn-chamfer inline-flex items-center gap-3 px-8 py-3.5 sm:py-4 bg-calo-lime text-calo-purpleDark font-condensed font-extrabold text-base sm:text-lg uppercase tracking-[0.14em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-calo-purpleDark"
                        >
                            <span>Daftar Partner</span>
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.6" viewBox="0 0 24 24" aria-hidden="true">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                            </svg>
                        </MotionLink>

                        <Link
                            href={loginHref}
                            className="text-xs sm:text-sm font-extrabold uppercase tracking-[0.14em] text-calo-lime hover:text-white underline underline-offset-8 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded"
                        >
                            Masuk Vendor
                        </Link>
                    </div>
                </motion.div>

                {/* Kanan: Partner Wallet Pass */}
                <motion.div style={{ y: rightColY }} className="lg:col-span-6 will-change-transform">
                    <PartnerWalletPass cardScrollY={cardScrollY} />
                </motion.div>
            </div>
        </section>
    );
}
