import { useRef } from 'react';
import { motion } from 'motion/react';
import { SPRING_BOUNCE, SPRING_SNAPPY, SPRING_SOFT } from '../../lib/motionPresets';
import AntigravityGrid from '../AntigravityGrid';
import Navbar from './Navbar';

export default function HeroSection() {
    const heroRef = useRef(null);

    return (
        <header id="beranda" ref={heroRef} className="relative w-full min-h-[100svh] flex flex-col justify-between overflow-hidden bg-calo-purple">
            <AntigravityGrid containerRef={heroRef} />

            <div className="absolute inset-0 z-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
                <div className="hidden lg:block absolute top-[20%] -left-10 w-28 h-28 rounded-3xl border-[6px] border-calo-purpleDark rotate-12 kinetic-shape" />
                <div className="hidden lg:block absolute top-[24%] right-10 w-10 h-10 rounded-xl bg-calo-lime rotate-45 kinetic-shape" style={{ animationDelay: '0.8s' }} />
                <div className="hidden md:block absolute bottom-[28%] left-12 w-6 h-6 rounded-full bg-calo-lime kinetic-shape" style={{ animationDelay: '1.5s' }} />
                <div className="hidden md:block absolute bottom-[32%] right-16 w-20 h-20 rounded-full border-[6px] border-calo-purpleDark kinetic-shape" style={{ animationDelay: '1.1s' }} />
            </div>

            <Navbar />

            <div className="relative z-10 flex-1 w-full mx-auto flex flex-col items-center justify-end pt-2 sm:pt-4">
                <div className="absolute inset-x-0 top-[2%] sm:top-[3%] flex justify-center pointer-events-none select-none z-10">
                    <motion.h1
                        initial={{ opacity: 0, y: 42, scale: 0.93 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        transition={SPRING_BOUNCE}
                        className="hero-giant-text text-center uppercase"
                        aria-label="PRESTASI — Platform Wadah Lomba CaLo"
                    >
                        PRESTASI
                    </motion.h1>
                </div>

                <motion.div
                    initial={{ opacity: 0, y: 68, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ ...SPRING_BOUNCE, delay: 0.12 }}
                    className="relative z-20 w-full max-w-[1000px] lg:max-w-[1140px] xl:max-w-[1280px] px-4 mt-10 sm:mt-12 -mb-1 pointer-events-none select-none"
                >
                    <img
                        src="/images/illustrations/hero-team.webp"
                        alt="Ilustrasi Kartun Tim Mahasiswa CaLo"
                        width="1279"
                        height="713"
                        fetchPriority="high"
                        className="w-full h-auto max-h-[52svh] sm:max-h-[56svh] lg:max-h-[58svh] object-contain mx-auto block cartoon-float"
                    />
                </motion.div>
            </div>

            <div className="relative z-30 w-full bg-calo-purpleDark border-t-4 border-calo-lime pb-4 sm:pb-5 lg:pb-6 pt-4 px-5 sm:px-8 flex flex-col items-center">
                <motion.div
                    initial={{ opacity: 0, y: 28 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...SPRING_BOUNCE, delay: 0.22 }}
                    className="flex flex-wrap items-center justify-center gap-4 sm:gap-8 -mt-10 sm:-mt-11 mb-3.5 sm:mb-4"
                >
                    <motion.a
                        href="#lombaPilihan"
                        whileHover={{ y: -3, scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        className="btn-chamfer inline-flex items-center justify-center px-10 sm:px-12 lg:px-14 py-3 lg:py-3.5 bg-calo-lime text-calo-purple font-condensed font-extrabold text-base lg:text-lg uppercase tracking-[0.16em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-calo-purpleDark"
                    >
                        CARI LOMBA
                    </motion.a>

                    <motion.a
                        href="#tentang"
                        whileHover={{ y: -2, scale: 1.03 }}
                        whileTap={{ scale: 0.96 }}
                        transition={SPRING_SNAPPY}
                        className="group inline-flex items-center gap-2.5 px-5 lg:px-6 py-2.5 lg:py-3 rounded-full bg-calo-purpleDark border-2 border-calo-lime text-xs lg:text-sm font-extrabold uppercase tracking-[0.18em] text-calo-lime hover:bg-calo-lime hover:text-calo-purple transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                        <span>LIHAT ALUR</span>
                        <span className="w-7 h-7 rounded-full border-2 border-current flex items-center justify-center transition-colors" aria-hidden="true">
                            <svg className="w-2.5 h-2.5 fill-current translate-x-[1px]" viewBox="0 0 16 16">
                                <path d="M4 2.5v11l9.5-5.5L4 2.5z" />
                            </svg>
                        </span>
                    </motion.a>
                </motion.div>

                <div className="w-full max-w-[780px] grid grid-cols-1 sm:grid-cols-2 items-center gap-4 sm:gap-0">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...SPRING_SOFT, delay: 0.3 }}
                        className="flex items-center justify-center gap-4 px-6 sm:border-r-2 sm:border-calo-lime/35"
                    >
                        <div className="hex-badge" aria-hidden="true">
                            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 46 50" fill="none">
                                <path d="M23 2L43 13.5V36.5L23 48L3 36.5V13.5L23 2Z" stroke="#B8F818" strokeWidth="2.2" fill="#6D28D0" />
                            </svg>
                            <svg className="w-5 h-5 text-calo-lime relative z-10" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a4 4 0 00-4-4h-1m-4 6H2v-2a4 4 0 014-4h6a4 4 0 014 4v2zM9 10a4 4 0 100-8 4 4 0 000 8zm8 1a3 3 0 100-6 3 3 0 000 6z" />
                            </svg>
                        </div>
                        <div className="text-left">
                            <div className="font-condensed font-extrabold text-3xl sm:text-4xl lg:text-[40px] leading-none tracking-wide text-calo-lime tabular-nums">
                                2.450+
                            </div>
                            <div className="text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.15em] text-white mt-1">
                                MAHASISWA AKTIF
                            </div>
                        </div>
                    </motion.div>

                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ ...SPRING_SOFT, delay: 0.38 }}
                        className="flex items-center justify-center gap-4 px-6"
                    >
                        <div className="hex-badge" aria-hidden="true">
                            <svg className="absolute inset-0 w-full h-full" viewBox="0 0 46 50" fill="none">
                                <path d="M23 2L43 13.5V36.5L23 48L3 36.5V13.5L23 2Z" stroke="#B8F818" strokeWidth="2.2" fill="#6D28D0" />
                            </svg>
                            <svg className="w-5 h-5 text-calo-lime relative z-10" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M8 21h8m-4-4v4m-5-9V4h10v8a5 5 0 01-10 0zm10-6h3v2a3 3 0 01-3 3m-10-5H4v2a3 3 0 003 3" />
                            </svg>
                        </div>
                        <div className="text-left">
                            <div className="font-condensed font-extrabold text-3xl sm:text-4xl lg:text-[40px] leading-none tracking-wide text-calo-lime tabular-nums">
                                120+
                            </div>
                            <div className="text-xs sm:text-[13px] font-extrabold uppercase tracking-[0.15em] text-white mt-1">
                                LOMBA AKTIF
                            </div>
                        </div>
                    </motion.div>
                </div>
            </div>
        </header>
    );
}
