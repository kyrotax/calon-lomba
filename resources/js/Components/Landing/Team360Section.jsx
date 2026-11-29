import { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import { TEAM360_MEMBERS } from '../../data/team360Data';
import { useTurntable360 } from '../../hooks/useTurntable360';

export default function Team360Section() {
    const sectionRef = useRef(null);
    const stageRef = useRef(null);
    const cameraRef = useRef(null);
    const bgDecorRef = useRef(null);
    const floorTiltRef = useRef(null);
    const floorRotorRef = useRef(null);
    const orbitLayerRef = useRef(null);

    const { scrollYProgress } = useScroll({
        target: sectionRef,
        offset: ['start end', 'end start'],
    });
    const smoothScroll = useSpring(scrollYProgress, { stiffness: 150, damping: 28, restDelta: 0.001 });
    const headerY = useTransform(smoothScroll, [0, 1], [24, -18]);

    const { activeIndex, activeMember, infoVisible, isDragging, stepBy, goTo } = useTurntable360({
        sectionRef,
        stageRef,
        cameraRef,
        bgDecorRef,
        floorTiltRef,
        floorRotorRef,
        orbitLayerRef,
    });

    return (
        <div ref={sectionRef} id="tim" className="t360-section" aria-label="Tim Kami">
            {/* Flat Geometric Background Decor (Parallax Layer) */}
            <div className="t360-bg-decor" ref={bgDecorRef} aria-hidden="true">
                <div className="t360-shape t360-shape-sq t360-shape-sq--1" />
                <div className="t360-shape t360-shape-sq t360-shape-sq--2" />
                <div className="t360-shape t360-shape-sq t360-shape-sq--3" />
                <div className="t360-shape t360-shape-sq t360-shape-sq--4" />
                <div className="t360-shape t360-shape-dot t360-shape-dot--1" />
                <div className="t360-shape t360-shape-dot t360-shape-dot--2" />
                <div className="t360-shape t360-shape-dot t360-shape-dot--3" />
                <div className="t360-shape t360-shape-dot t360-shape-dot--4" />
            </div>

            {/* Section Title with Subtle Vertical Stage Drift */}
            <motion.header style={{ y: headerY }} className="t360-header will-change-transform">
                <div className="t360-eyebrow">TENTANG KAMI</div>
                <h2 className="t360-title">TIM KAMI</h2>
            </motion.header>

            {/* 360° Bullet-Time Stage */}
            <div
                ref={stageRef}
                tabIndex={0}
                className={`t360-stage-wrap ${isDragging ? 't360-dragging' : ''}`}
                role="region"
                aria-roledescription="carousel"
                aria-label="Carousel 360 derajat anggota tim"
            >
                {/* Active Member Split Name & Role + Flat Arrow */}
                <div
                    className={`t360-info ${infoVisible ? 't360-info-visible' : 't360-info-hidden'}`}
                    aria-live="polite"
                    aria-atomic="true"
                >
                    <svg className="t360-arrow-desktop" viewBox="0 0 110 64" fill="none" aria-hidden="true">
                        <g transform="translate(3,3)">
                            <path d="M104 44 C68 44, 40 34, 14 14" stroke="#3E1282" strokeWidth="10" strokeLinecap="round" />
                            <path
                                d="M8 29 L11 11 L29 14"
                                stroke="#3E1282"
                                strokeWidth="10"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </g>
                        <path d="M104 44 C68 44, 40 34, 14 14" stroke="#B8F818" strokeWidth="6" strokeLinecap="round" />
                        <path
                            d="M8 29 L11 11 L29 14"
                            stroke="#B8F818"
                            strokeWidth="6"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        />
                    </svg>

                    <svg className="t360-arrow-mobile" viewBox="0 0 36 38" fill="none" aria-hidden="true">
                        <path d="M15 4V22L8 15L3 20L18 35L33 20L28 15L21 22V4H15Z" fill="#3E1282" transform="translate(3,3)" />
                        <path
                            d="M15 4V22L8 15L3 20L18 35L33 20L28 15L21 22V4H15Z"
                            fill="#B8F818"
                            stroke="#3E1282"
                            strokeWidth="2.5"
                            strokeLinejoin="round"
                        />
                    </svg>

                    <div className="t360-info-stack">
                        <div className="t360-name-card">
                            <h3 className="t360-member-name">{activeMember.name}</h3>
                        </div>
                        <div className="t360-role-card">
                            <p className="t360-member-role">{activeMember.role}</p>
                        </div>
                    </div>
                </div>

                <div className="t360-spotlight" aria-hidden="true" />

                <div className="t360-camera" ref={cameraRef}>
                    {/* Tilted Flat Circular Floor */}
                    <div className="t360-floor-anchor" aria-hidden="true">
                        <div className="t360-floor-tilt" ref={floorTiltRef}>
                            <div className="t360-floor-disc">
                                <div className="t360-floor-inner" />
                                <div className="t360-floor-rotor" ref={floorRotorRef}>
                                    <svg className="t360-floor-svg" viewBox="0 0 400 400" fill="none">
                                        <circle
                                            cx="200"
                                            cy="200"
                                            r="154"
                                            stroke="#B8F818"
                                            strokeWidth="3"
                                            strokeDasharray="14 14"
                                            strokeLinecap="round"
                                        />
                                        <g stroke="#B8F818" strokeWidth="6" strokeLinecap="round">
                                            <line x1="200" y1="16" x2="200" y2="38" />
                                            <line x1="200" y1="362" x2="200" y2="384" />
                                            <line x1="16" y1="200" x2="38" y2="200" />
                                            <line x1="362" y1="200" x2="384" y2="200" />
                                            <line x1="70" y1="70" x2="86" y2="86" />
                                            <line x1="314" y1="314" x2="330" y2="330" />
                                            <line x1="330" y1="70" x2="314" y2="86" />
                                            <line x1="86" y1="314" x2="70" y2="330" />
                                        </g>
                                    </svg>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 360° Orbit Billboard Sprites + Shadows */}
                    <div className="t360-orbit-layer" ref={orbitLayerRef} />
                </div>
            </div>

            {/* Navigation Controls */}
            <div>
                <div className="t360-controls">
                    <button
                        type="button"
                        className="t360-nav-btn"
                        onClick={() => stepBy(-1)}
                        aria-label="Anggota tim sebelumnya"
                    >
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M15 5L8 12L15 19" stroke="#3E1282" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>

                    <div className="t360-dots" role="tablist" aria-label="Pilih anggota tim">
                        {TEAM360_MEMBERS.map((member, idx) => (
                            <button
                                key={member.key}
                                type="button"
                                className="t360-dot"
                                role="tab"
                                aria-label={`Tampilkan ${member.name}`}
                                aria-selected={idx === activeIndex}
                                aria-current={idx === activeIndex ? 'true' : 'false'}
                                onClick={() => goTo(idx)}
                            />
                        ))}
                    </div>

                    <button
                        type="button"
                        className="t360-nav-btn"
                        onClick={() => stepBy(1)}
                        aria-label="Anggota tim berikutnya"
                    >
                        <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                            <path d="M9 5L16 12L9 19" stroke="#3E1282" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}
