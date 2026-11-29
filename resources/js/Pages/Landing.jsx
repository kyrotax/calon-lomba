import { useRef } from 'react';
import { Head } from '@inertiajs/react';
import { motion, useMotionTemplate, useScroll, useSpring, useTransform } from 'motion/react';
import Navbar from '../Components/Landing/Navbar';
import HeroSection from '../Components/Landing/HeroSection';
import Team360Section from '../Components/Landing/Team360Section';
import FlowSection from '../Components/Landing/FlowSection';
import CompetitionCatalogSection from '../Components/Landing/CompetitionCatalogSection';
import PartnerSection from '../Components/Landing/PartnerSection';
import Footer from '../Components/Landing/Footer';

const SPRING_CFG = { stiffness: 180, damping: 30, restDelta: 0.001 };

export default function Landing() {
    const tentangRef = useRef(null);
    const alurRef = useRef(null);
    const lombaRef = useRef(null);
    const partnerRef = useRef(null);
    const footerWrapRef = useRef(null);

    // 1. Hero -> Tim Kami: Sticky Curtain Drop-Over + Hero recede & dim
    const { scrollYProgress: p1 } = useScroll({ target: tentangRef, offset: ['start end', 'start start'] });
    const s1 = useSpring(p1, SPRING_CFG);
    const heroScale = useTransform(s1, [0, 1], [1, 0.94]);
    const heroY = useTransform(s1, [0, 1], ['0%', '-5%']);
    const heroDim = useTransform(s1, [0, 1], [0, 0.72]);

    // 2. Tim Kami -> Alur di CaLo: Dynamic Diagonal Slash Wipe
    const { scrollYProgress: p2 } = useScroll({ target: alurRef, offset: ['start end', 'start 0.35'] });
    const s2 = useSpring(p2, SPRING_CFG);
    const slashLeft = useTransform(s2, [0, 1], [10, 0]);
    const alurY = useTransform(s2, [0, 1], [36, 0]);
    const alurClip = useMotionTemplate`polygon(0% ${slashLeft}%, 100% 0%, 100% 100%, 0% 100%)`;

    // 3. Alur di CaLo -> Lomba Pilihan: Horizontal Aperture / Spotlight Expand
    const { scrollYProgress: p3 } = useScroll({ target: lombaRef, offset: ['start end', 'start 0.25'] });
    const s3 = useSpring(p3, SPRING_CFG);
    const apertureInsetX = useTransform(s3, [0, 1], [7, 0]);
    const apertureRadius = useTransform(s3, [0, 1], [44, 0]);
    const lombaScale = useTransform(s3, [0, 1], [0.95, 1]);
    const lombaClip = useMotionTemplate`inset(0% ${apertureInsetX}% 0% ${apertureInsetX}% round ${apertureRadius}px)`;

    // 4. Lomba Pilihan -> Mitra Lomba: 3D Perspective Hinge Tilt-Up
    const { scrollYProgress: p4 } = useScroll({ target: partnerRef, offset: ['start end', 'start 0.3'] });
    const s4 = useSpring(p4, SPRING_CFG);
    const partnerRotateX = useTransform(s4, [0, 1], [14, 0]);
    const partnerScale = useTransform(s4, [0, 1], [0.94, 1]);
    const partnerOpacity = useTransform(s4, [0, 1], [0.55, 1]);

    // 5. Mitra Lomba -> Footer: Reverse Shutter Uncover from underneath
    const { scrollYProgress: p5 } = useScroll({ target: footerWrapRef, offset: ['start end', 'end end'] });
    const s5 = useSpring(p5, SPRING_CFG);
    const footerY = useTransform(s5, [0, 1], [-110, 0]);
    const footerScale = useTransform(s5, [0, 1], [0.96, 1]);
    const footerDim = useTransform(s5, [0, 1], [0.6, 0]);

    return (
        <>
            <Head title="CaLo: Cari Lomba & Partner Tim Mahasiswa" />

            <Navbar />

            {/* overflow-x-clip preserves position:sticky on Layer 1 while preventing horizontal bleed */}
            <main className="relative bg-calo-purple overflow-x-clip">
                {/* 1. Hero (#beranda) — Sticky backdrop covered by Tim Kami curtain */}
                <div className="sticky top-0 z-10 overflow-hidden bg-calo-purple">
                    <motion.div style={{ scale: heroScale, y: heroY }} className="will-change-transform origin-top">
                        <HeroSection />
                    </motion.div>
                    <motion.div
                        aria-hidden="true"
                        style={{ opacity: heroDim }}
                        className="pointer-events-none absolute inset-0 z-40 bg-[#140529]"
                    />
                </div>

                {/* 2. Tim Kami 360° (#tentang) — Curtain Drop-Over */}
                <section
                    id="tentang"
                    ref={tentangRef}
                    aria-label="Tim Kami"
                    className="scroll-mt-24 relative z-20 w-full bg-calo-purple rounded-t-[28px] sm:rounded-t-[40px] border-t-4 border-calo-lime shadow-[0_-20px_50px_rgba(20,5,41,0.55)] overflow-hidden"
                >
                    <Team360Section />
                </section>

                {/* 3. Alur di CaLo — Diagonal Slash Wipe over Tim Kami purple backdrop */}
                <div className="relative z-20 bg-calo-purple">
                    <motion.section
                        ref={alurRef}
                        aria-label="Alur di CaLo"
                        style={{ clipPath: alurClip }}
                        className="relative w-full bg-[#521BA6] overflow-hidden will-change-[clip-path]"
                    >
                        <motion.div
                            style={{ y: alurY }}
                            className="w-full py-10 sm:py-14 lg:py-12 xl:py-14 px-4 sm:px-8 lg:px-14 xl:px-20 2xl:px-24 will-change-transform"
                        >
                            <div className="w-full mx-auto">
                                <FlowSection showEyebrow={false} />
                            </div>
                        </motion.div>
                    </motion.section>
                </div>

                {/* 4. Lomba Pilihan (#lombaPilihan) — Horizontal Aperture Expand over Alur backdrop */}
                <div className="relative z-20 bg-[#521BA6]">
                    <motion.section
                        id="lombaPilihan"
                        ref={lombaRef}
                        aria-label="Lomba Pilihan"
                        style={{ clipPath: lombaClip }}
                        className="scroll-mt-24 relative w-full bg-calo-purple overflow-hidden will-change-[clip-path]"
                    >
                        <motion.div
                            style={{ scale: lombaScale }}
                            className="w-full py-10 sm:py-14 lg:py-12 xl:py-14 px-4 sm:px-8 lg:px-14 xl:px-20 2xl:px-24 will-change-transform origin-center"
                        >
                            <div className="w-full mx-auto">
                                <CompetitionCatalogSection />
                            </div>
                        </motion.div>
                    </motion.section>
                </div>

                {/* 5. Mitra Lomba (#partner) — 3D Perspective Hinge Tilt-Up */}
                <div
                    className="relative z-30 bg-calo-purple"
                    style={{ perspective: '1400px' }}
                >
                    <motion.div
                        id="partner"
                        ref={partnerRef}
                        style={{
                            rotateX: partnerRotateX,
                            scale: partnerScale,
                            opacity: partnerOpacity,
                            transformOrigin: 'center top',
                        }}
                        className="scroll-mt-24 relative z-20 w-full bg-calo-purpleDark border-b-4 border-calo-lime shadow-[0_20px_50px_rgba(20,5,41,0.55)] overflow-hidden will-change-transform"
                    >
                        <PartnerSection embedded />
                    </motion.div>
                </div>

                {/* 6. Footer — Reverse Shutter Uncover from underneath Mitra Lomba */}
                <div ref={footerWrapRef} className="relative z-20 overflow-hidden bg-[#3E1282]">
                    <motion.div
                        style={{ y: footerY, scale: footerScale }}
                        className="will-change-transform origin-bottom"
                    >
                        <Footer />
                    </motion.div>
                    <motion.div
                        aria-hidden="true"
                        style={{ opacity: footerDim }}
                        className="pointer-events-none absolute inset-0 z-30 bg-[#140529]"
                    />
                </div>
            </main>
        </>
    );
}
