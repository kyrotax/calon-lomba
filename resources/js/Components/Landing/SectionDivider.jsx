import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';

const SMOOTH_SPRING = { stiffness: 120, damping: 24, restDelta: 0.001 };

function AtmosphericDissolveDivider() {
    return (
        <div
            className="w-full h-20 sm:h-28 bg-gradient-to-b from-calo-purple to-calo-purpleDark select-none pointer-events-none"
            aria-hidden="true"
        />
    );
}

function HairlineDiamondDivider() {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start end', 'end start'],
    });
    const smoothProgress = useSpring(scrollYProgress, SMOOTH_SPRING);
    const lineScale = useTransform(smoothProgress, [0.05, 0.7], [0.35, 1]);

    return (
        <div ref={ref} className="relative w-full bg-[#3E1282] py-1 px-5 sm:px-8 lg:px-14 select-none overflow-hidden" aria-hidden="true">
            <div className="max-w-[1280px] mx-auto">
                <motion.div
                    style={{ scaleX: lineScale }}
                    className="w-full h-[1px] bg-gradient-to-r from-transparent via-calo-lime/45 to-transparent origin-center will-change-transform"
                />
            </div>
        </div>
    );
}

function HorizonGlowDivider() {
    const ref = useRef(null);
    const { scrollYProgress } = useScroll({
        target: ref,
        offset: ['start end', 'end start'],
    });
    const smoothProgress = useSpring(scrollYProgress, SMOOTH_SPRING);

    const glowX = useTransform(smoothProgress, [0, 1], ['-25%', '100%']);
    const lineOpacity = useTransform(smoothProgress, [0, 0.5, 1], [0.25, 0.85, 0.25]);

    return (
        <div ref={ref} className="relative w-full bg-calo-purple py-2 px-5 sm:px-8 lg:px-14 select-none overflow-hidden" aria-hidden="true">
            <div className="max-w-[1280px] mx-auto">
                <motion.div
                    style={{ opacity: lineOpacity }}
                    className="relative w-full h-[1.5px] bg-calo-lime/15 overflow-hidden rounded-full"
                >
                    <motion.div
                        style={{ x: glowX }}
                        className="w-1/4 h-full bg-gradient-to-r from-transparent via-calo-lime to-transparent will-change-transform"
                    />
                </motion.div>
            </div>
        </div>
    );
}

export default function SectionDivider({ variant = 'pulse-diamond' }) {
    if (variant === 'wave-lime') return <AtmosphericDissolveDivider />;
    if (variant === 'hairline-diamond') return <HairlineDiamondDivider />;
    return <HorizonGlowDivider />;
}
