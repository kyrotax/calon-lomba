import { Fragment, useState } from 'react';
import { Link } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import { FLOW_STEPS } from '../../data/mockLandingData';
import { SPRING_BOUNCE, SPRING_SNAPPY, VIEWPORT_ONCE } from '../../lib/motionPresets';

function GutterArrow({ direction, active, delay = 0.15 }) {
    const isUp = direction === 'up';
    // Clean landscape-proportioned curve (4:3 aspect) so stroke and arrowhead never distort or droop
    const pathD = isUp ? 'M 10 94 Q 76 90 138 24' : 'M 10 24 Q 76 28 138 94';
    const headD = isUp ? 'M 118 20 L 142 20 L 138 44' : 'M 138 74 L 142 98 L 118 98';

    return (
        <div
            className="hidden md:flex items-center justify-center w-full pointer-events-none select-none"
            aria-hidden="true"
        >
            <svg
                viewBox="0 0 160 120"
                preserveAspectRatio="xMidYMid meet"
                className="w-full max-w-[120px] lg:max-w-[155px] xl:max-w-[180px] aspect-[4/3] overflow-visible"
                fill="none"
            >
                <motion.path
                    d={pathD}
                    stroke="#B8F818"
                    strokeWidth="9"
                    strokeLinecap="round"
                    initial={{ pathLength: 0, opacity: 0.25 }}
                    whileInView={{ pathLength: 1, opacity: active ? 1 : 0.4 }}
                    animate={{ opacity: active ? 1 : 0.4 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1], delay }}
                />
                <motion.path
                    d={headD}
                    stroke="#B8F818"
                    strokeWidth="9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: active ? 1 : 0.4 }}
                    animate={{ opacity: active ? 1 : 0.4 }}
                    viewport={VIEWPORT_ONCE}
                    transition={{ duration: 0.3, delay: delay + 0.4 }}
                />
            </svg>
        </div>
    );
}

function SpotlightContent({ info }) {
    return (
        <div className="flex items-center justify-between gap-4 w-full">
            <div className="flex items-center gap-4 lg:gap-5 min-w-0">
                <span className="px-4 py-1.5 rounded-full bg-calo-lime text-calo-purple font-display text-xl xl:text-2xl flex-shrink-0">
                    {info.num}
                </span>
                <div className="min-w-0">
                    <div className="font-condensed font-extrabold text-xl lg:text-2xl xl:text-3xl uppercase text-calo-lime leading-none">
                        {info.title}
                    </div>
                    <p className="text-xs sm:text-sm lg:text-base xl:text-lg font-bold text-white mt-1.5">
                        {info.desc}
                    </p>
                </div>
            </div>

            <span
                aria-hidden="true"
                className="w-11 h-11 lg:w-12 lg:h-12 rounded-full bg-calo-lime text-calo-purple border-2 border-calo-lime flex items-center justify-center flex-shrink-0 transition-transform duration-200 group-hover:translate-x-1.5 group-hover:scale-105"
            >
                <svg className="w-5 h-5 lg:w-6 lg:h-6" fill="none" stroke="currentColor" strokeWidth="2.8" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m-6-6l6 6-6 6" />
                </svg>
            </span>
        </div>
    );
}

export default function FlowSection() {
    const [activeStep, setActiveStep] = useState('1');

    const currentInfo = FLOW_STEPS.find((s) => s.id === activeStep) ?? FLOW_STEPS[0];
    const arrow12Active = activeStep === '1' || activeStep === '2';
    const arrow23Active = activeStep === '2' || activeStep === '3';

    return (
        <div>
            <motion.div
                initial={{ opacity: 0, y: 36 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={SPRING_BOUNCE}
                className="mb-10 xl:mb-14"
            >
                <div className="text-xs lg:text-sm xl:text-base font-extrabold uppercase tracking-[0.22em] text-white mb-2">
                    TENTANG KAMI
                </div>
                <h2
                    className="font-display uppercase leading-[0.94] text-calo-lime"
                    style={{ fontSize: 'clamp(2.75rem, 4.6vw, 5.5rem)' }}
                >
                    ALUR DI CALO
                </h2>
            </motion.div>

            {/* Dedicated 5-track grid on md+ so proportional 4:3 curved arrows sit cleanly between columns */}
            <div className="pb-10 xl:pb-12 grid grid-cols-1 md:grid-cols-[1fr_minmax(84px,130px)_1fr_minmax(84px,130px)_1fr] lg:grid-cols-[1fr_minmax(110px,170px)_1fr_minmax(110px,170px)_1fr] gap-10 md:gap-2 items-center">
                {FLOW_STEPS.map((step, index) => {
                    const isActive = activeStep === step.id;
                    const isMiddle = step.id === '2';

                    return (
                        <Fragment key={step.id}>
                            <motion.div
                                initial={{ opacity: 0, y: 56 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={VIEWPORT_ONCE}
                                transition={{ ...SPRING_BOUNCE, delay: index * 0.12 }}
                            >
                                <motion.div
                                    role="button"
                                    tabIndex={0}
                                    onMouseEnter={() => setActiveStep(step.id)}
                                    onClick={() => setActiveStep(step.id)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter' || e.key === ' ') {
                                            e.preventDefault();
                                            setActiveStep(step.id);
                                        }
                                    }}
                                    animate={{
                                        opacity: isActive ? 1 : 0.78,
                                        scale: isActive ? 1.03 : 0.98,
                                    }}
                                    whileHover={{ y: -5 }}
                                    whileTap={{ scale: 0.97 }}
                                    transition={SPRING_SNAPPY}
                                    className={`cursor-pointer flex ${
                                        isMiddle ? 'flex-col-reverse md:flex-col' : 'flex-col'
                                    } items-center text-center group rounded-3xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime`}
                                >
                                    {!isMiddle ? (
                                        <>
                                            <div className="w-full max-w-[320px] md:max-w-none lg:max-w-[380px] xl:max-w-[440px] mb-4 transition-transform duration-300 group-hover:-translate-y-1.5">
                                                <img
                                                    src={step.image}
                                                    alt={step.imageAlt}
                                                    width="640"
                                                    height="477"
                                                    loading="lazy"
                                                    className="w-full h-auto block mx-auto cartoon-step-bob"
                                                    style={{ animationDelay: `${index * 0.7}s` }}
                                                />
                                            </div>
                                            <span
                                                className={`w-20 h-20 xl:w-24 xl:h-24 2xl:w-28 2xl:h-28 rounded-3xl flex items-center justify-center font-display text-4xl xl:text-5xl border-4 shadow-[0_6px_0_#521BA6] transition-[transform,background-color,color,border-color] duration-200 ${
                                                    isActive
                                                        ? 'bg-calo-lime text-calo-purple border-calo-purpleDark scale-110'
                                                        : 'bg-calo-purpleDark text-calo-lime border-calo-lime'
                                                }`}
                                            >
                                                {step.num}
                                            </span>
                                            <div className="mt-3 xl:mt-4 font-display text-3xl xl:text-4xl 2xl:text-5xl uppercase tracking-wide text-calo-lime">
                                                {step.title}
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="flex flex-col items-center mb-0 mt-4 md:mt-0 md:mb-4">
                                                <span
                                                    className={`w-20 h-20 xl:w-24 xl:h-24 2xl:w-28 2xl:h-28 rounded-3xl flex items-center justify-center font-display text-4xl xl:text-5xl border-4 shadow-[0_6px_0_#521BA6] transition-[transform,background-color,color,border-color] duration-200 ${
                                                        isActive
                                                            ? 'bg-calo-lime text-calo-purple border-calo-purpleDark scale-110'
                                                            : 'bg-calo-purpleDark text-calo-lime border-calo-lime'
                                                    }`}
                                                >
                                                    {step.num}
                                                </span>
                                                <div className="mt-3 xl:mt-4 font-display text-3xl xl:text-4xl 2xl:text-5xl uppercase tracking-wide text-calo-lime">
                                                    {step.title}
                                                </div>
                                            </div>
                                            <div className="w-full max-w-[330px] md:max-w-none lg:max-w-[390px] xl:max-w-[450px] transition-transform duration-300 group-hover:-translate-y-1.5">
                                                <img
                                                    src={step.image}
                                                    alt={step.imageAlt}
                                                    width="640"
                                                    height="477"
                                                    loading="lazy"
                                                    className="w-full h-auto block mx-auto cartoon-step-bob"
                                                    style={{ animationDelay: `${index * 0.7}s` }}
                                                />
                                            </div>
                                        </>
                                    )}
                                </motion.div>
                            </motion.div>

                            {index === 0 && <GutterArrow direction="up" active={arrow12Active} delay={0.15} />}
                            {index === 1 && <GutterArrow direction="down" active={arrow23Active} delay={0.35} />}
                        </Fragment>
                    );
                })}
            </div>

            {/* Whole shape acts as the interactive navigation trigger with a clean right-arrow indicator */}
            <div className="pt-2">
                {currentInfo.isInertiaLink ? (
                    <Link
                        href={currentInfo.href}
                        aria-label={`${currentInfo.title} — ${currentInfo.cta}`}
                        className="group block px-6 py-4 lg:px-8 lg:py-5 xl:px-10 xl:py-6 rounded-2xl bg-calo-purpleDark hover:bg-calo-purpleDark/85 border-2 border-calo-lime motion-card-lime overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentInfo.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={SPRING_SNAPPY}
                            >
                                <SpotlightContent info={currentInfo} />
                            </motion.div>
                        </AnimatePresence>
                    </Link>
                ) : (
                    <a
                        href={currentInfo.href}
                        aria-label={`${currentInfo.title} — ${currentInfo.cta}`}
                        className="group block px-6 py-4 lg:px-8 lg:py-5 xl:px-10 xl:py-6 rounded-2xl bg-calo-purpleDark hover:bg-calo-purpleDark/85 border-2 border-calo-lime motion-card-lime overflow-hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                        <AnimatePresence mode="wait">
                            <motion.div
                                key={currentInfo.id}
                                initial={{ opacity: 0, y: 12 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -10 }}
                                transition={SPRING_SNAPPY}
                            >
                                <SpotlightContent info={currentInfo} />
                            </motion.div>
                        </AnimatePresence>
                    </a>
                )}
            </div>
        </div>
    );
}
