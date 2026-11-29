import { useCallback, useEffect, useRef, useState } from 'react';
import { DEG2RAD, DURATION_MS, STEP_DEG, TEAM360_MEMBERS, buildDummySvg } from '../data/team360Data';

function mod3(n) {
    return ((n % 3) + 3) % 3;
}

function normalizeAngle(deg) {
    return ((deg % 360) + 360) % 360;
}

function shortestDeltaSteps(fromIdx, toIdx) {
    let diff = mod3(toIdx) - mod3(fromIdx);
    if (diff === 2) diff = -1;
    if (diff === -2) diff = 1;
    return diff;
}

function easeInOut(t) {
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const p1x = 0.65;
    const p1y = 0;
    const p2x = 0.35;
    const p2y = 1;
    const sampleX = (u) => 3 * (1 - u) * (1 - u) * u * p1x + 3 * (1 - u) * u * u * p2x + u * u * u;
    const sampleDX = (u) => 3 * (1 - u) * (1 - u) * p1x + 6 * (1 - u) * u * (p2x - p1x) + 3 * u * u * (1 - p2x);
    const sampleY = (u) => 3 * (1 - u) * (1 - u) * u * p1y + 3 * (1 - u) * u * u * p2y + u * u * u;

    let u = t;
    for (let i = 0; i < 6; i++) {
        const err = sampleX(u) - t;
        if (Math.abs(err) < 1e-6) break;
        const dx = sampleDX(u);
        if (Math.abs(dx) < 1e-6) break;
        u -= err / dx;
    }
    return sampleY(Math.max(0, Math.min(1, u)));
}

function mapAngleToTurnFrame(keyframes, normDeg) {
    if (!keyframes || keyframes.length < 2) return 0;
    for (let i = 0; i < keyframes.length - 1; i++) {
        const [d0, f0] = keyframes[i];
        const [d1, f1] = keyframes[i + 1];
        if (normDeg >= d0 && normDeg <= d1) {
            const t = (normDeg - d0) / Math.max(0.001, d1 - d0);
            return f0 + (f1 - f0) * t;
        }
    }
    return keyframes[keyframes.length - 1][1];
}

function drawTurnFrame(view, thetaDeg) {
    if (!view.turnReady || !view.turnImg || !view.turnCtx) return;
    const m = view.turnMeta;
    const normDeg = normalizeAngle(thetaDeg);
    const fFloat = m.keyframes ? mapAngleToTurnFrame(m.keyframes, normDeg) : (normDeg / 360) * m.count;
    const f = Math.round(fFloat) % m.count;
    if (view.lastTurnFrame === f) return;
    view.lastTurnFrame = f;

    const ctx = view.turnCtx;
    ctx.clearRect(0, 0, m.frameW, m.frameH);
    ctx.drawImage(
        view.turnImg,
        (f % m.cols) * m.frameW,
        Math.floor(f / m.cols) * m.frameH,
        m.frameW,
        m.frameH,
        0,
        0,
        m.frameW,
        m.frameH,
    );
}

export function useTurntable360({ sectionRef, stageRef, cameraRef, bgDecorRef, floorTiltRef, floorRotorRef, orbitLayerRef }) {
    const [activeIndex, setActiveIndex] = useState(0);
    const [infoVisible, setInfoVisible] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    const engineRef = useRef(null);
    const actionsRef = useRef({ stepBy: () => {}, goTo: () => {} });

    useEffect(() => {
        const sectionEl = sectionRef.current;
        const stageEl = stageRef.current;
        const cameraEl = cameraRef.current;
        const bgDecorEl = bgDecorRef.current;
        const floorTiltEl = floorTiltRef.current;
        const floorRotorEl = floorRotorRef.current;
        const orbitLayerEl = orbitLayerRef.current;

        if (!sectionEl || !stageEl || !cameraEl || !bgDecorEl || !floorTiltEl || !floorRotorEl || !orbitLayerEl) {
            return undefined;
        }

        let disposed = false;

        const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
        let prefersReducedMotion = reducedMotionQuery.matches;
        const onMotionChange = (e) => {
            prefersReducedMotion = e.matches;
            if (engineRef.current) {
                engineRef.current.forceRender = true;
            }
        };
        reducedMotionQuery.addEventListener?.('change', onMotionChange);

        const mobileMediaQuery = window.matchMedia('(max-width: 767px)');
        let isMobileStaticMode = mobileMediaQuery.matches;

        const state = {
            ringAngle: 0,
            activeIndex: 0,
            phase: 'waiting',
            phaseStart: performance.now(),
            phaseDuration: DURATION_MS,
            fromAngle: 0,
            toAngle: 0,
            pendingAngle: 0,
            pendingIndex: 0,
            progress: 1,
            orbitDir: 1,
            queuedDelta: 0,
            transitionToken: 0,
            outroWatchdog: null,
            pointerDown: false,
            activePointerId: null,
            dragging: false,
            dragStartX: 0,
            dragStartAngle: 0,
            lastDragX: 0,
            lastDragTime: 0,
            dragVelocity: 0,
            labelTimer: null,
            wheelTimer: null,
            settleUntil: 0,
            rx: 220,
            ry: 82,
            discSize: 560,
            baseTilt: 62,
            isVisible: false,
            assetsLoaded: false,
            videosLoaded: false,
            introStarted: false,
            lastRenderedAngle: null,
            lastRenderedPhase: null,
            lastRenderedMoving: null,
            forceRender: true,
            rafId: null,
        };
        engineRef.current = state;

        const memberViews = [];

        const clearOutroWatchdog = () => {
            if (state.outroWatchdog !== null) {
                clearTimeout(state.outroWatchdog);
                state.outroWatchdog = null;
            }
        };

        const pauseAllVideos = (exceptView = null) => {
            memberViews.forEach((view) => {
                if (view === exceptView) return;
                view.introVideo.pause();
                view.outroVideo.pause();
                if (view.videoMode !== 'none') {
                    view.videoMode = 'none';
                }
            });
        };

        const ensureVideosLoaded = () => {
            if (isMobileStaticMode || state.videosLoaded) return;
            state.videosLoaded = true;

            memberViews.forEach((view) => {
                const { assets } = view.member;
                if (!view.introVideo.getAttribute('src')) {
                    view.introVideo.src = assets.intro;
                }
                if (!view.outroVideo.getAttribute('src')) {
                    view.outroVideo.src = assets.outro;
                }
            });
        };

        const onMobileModeChange = (e) => {
            isMobileStaticMode = e.matches;
            if (isMobileStaticMode) {
                clearOutroWatchdog();
                pauseAllVideos(null);
                if (state.phase === 'intro' || state.phase === 'outro') {
                    if (state.phase === 'outro') {
                        state.ringAngle = normalizeAngle(state.pendingAngle);
                        state.activeIndex = state.pendingIndex;
                        setActiveIndex(state.activeIndex);
                    }
                    state.phase = 'idle';
                }
            } else if (state.assetsLoaded) {
                ensureVideosLoaded();
            }
            state.forceRender = true;
            if (!state.isVisible) {
                renderFrame(performance.now());
            }
        };
        mobileMediaQuery.addEventListener?.('change', onMobileModeChange);

        const hideLabel = () => {
            if (state.labelTimer) {
                clearTimeout(state.labelTimer);
                state.labelTimer = null;
            }
            setInfoVisible(false);
        };

        const scheduleShowLabel = (idx) => {
            if (state.labelTimer) clearTimeout(state.labelTimer);
            const delay = prefersReducedMotion ? 30 : 0;
            state.labelTimer = setTimeout(() => {
                if (disposed) return;
                setActiveIndex(idx);
                setInfoVisible(true);
            }, delay);
        };

        const loadAssetsOnce = () => {
            if (!state.assetsLoaded) {
                state.assetsLoaded = true;

                memberViews.forEach((view) => {
                    const { assets } = view.member;

                    if (assets.frontPose) {
                        const frontImg = new Image();
                        frontImg.onload = () => {
                            const finalizeFront = () => {
                                if (disposed) return;
                                view.frontPoseImg.src = assets.frontPose;
                                view.frontPoseReady = true;
                                state.forceRender = true;
                                if (!state.isVisible) {
                                    renderFrame(performance.now());
                                }
                            };
                            if (typeof frontImg.decode === 'function') {
                                frontImg.decode().catch(() => {}).then(finalizeFront);
                            } else {
                                finalizeFront();
                            }
                        };
                        frontImg.src = assets.frontPose;
                    }

                    const tImg = new Image();
                    tImg.onload = () => {
                        const finalizeTurn = () => {
                            if (disposed) return;
                            view.turnImg = tImg;
                            view.turnReady = true;
                            view.lastTurnFrame = undefined;
                            state.forceRender = true;
                            if (!state.isVisible) {
                                renderFrame(performance.now());
                            }
                        };
                        if (typeof tImg.decode === 'function') {
                            tImg.decode().catch(() => {}).then(finalizeTurn);
                        } else {
                            finalizeTurn();
                        }
                    };
                    tImg.onerror = () => {
                        if (disposed) return;
                        const fb = new Image();
                        fb.onload = () => {
                            if (disposed) return;
                            view.fallbackImg.src = assets.fallback;
                            view.fallbackReady = true;
                            state.forceRender = true;
                        };
                        fb.onerror = () => {
                            if (disposed) return;
                            view.fallbackImg.src = buildDummySvg('depan', view.initials);
                            view.fallbackReady = true;
                            state.forceRender = true;
                        };
                        fb.src = assets.fallback;
                    };
                    tImg.src = assets.turn360.src;
                });
            }

            ensureVideosLoaded();
        };

        const beginOrbit = (targetAngle, targetIndex, now) => {
            clearOutroWatchdog();
            pauseAllVideos(null);
            state.fromAngle = state.ringAngle;
            state.toAngle = targetAngle;
            state.orbitDir = targetAngle >= state.fromAngle ? 1 : -1;
            state.phaseDuration = DURATION_MS;
            state.phaseStart = now;
            state.phase = 'orbit';
            state.progress = 0;
            state.activeIndex = mod3(targetIndex);
            state.forceRender = true;
            setActiveIndex(state.activeIndex);

            if (!isMobileStaticMode) {
                const nextView = memberViews[state.activeIndex];
                if (nextView?.introVideo && nextView.introVideo.readyState >= 1) {
                    try {
                        nextView.introVideo.currentTime = 0.28;
                    } catch {
                        // Ignore seek errors while metadata settles
                    }
                }
            }
        };

        const beginIntro = (now) => {
            clearOutroWatchdog();
            state.ringAngle = normalizeAngle(state.ringAngle);
            state.lastRenderedAngle = null;
            state.forceRender = true;

            const token = ++state.transitionToken;
            const activeView = memberViews[state.activeIndex];
            state.settleUntil = now + 260;
            scheduleShowLabel(state.activeIndex);

            if (isMobileStaticMode) {
                pauseAllVideos(null);
                state.phase = 'idle';
                return;
            }

            pauseAllVideos(activeView ?? null);

            if (activeView?.introVideo && !activeView.videoFailed) {
                activeView.outroVideo.pause();
                activeView.outroVideo.preload = 'auto';
                activeView.videoMode = 'intro';
                state.phase = 'intro';

                const playIntro = () => {
                    if (disposed || token !== state.transitionToken || isMobileStaticMode) return;
                    if (activeView.index !== state.activeIndex || state.phase !== 'intro') return;
                    if (activeView.introVideo.readyState >= 1 && (activeView.introVideo.currentTime < 0.2 || activeView.introVideo.ended)) {
                        try {
                            activeView.introVideo.currentTime = 0.28;
                        } catch {
                            // Ignore seek error while buffering
                        }
                    }
                    const playPromise = activeView.introVideo.play();
                    if (playPromise?.catch) {
                        playPromise.catch(() => {
                            if (disposed || token !== state.transitionToken) return;
                            activeView.videoMode = 'none';
                            state.phase = 'idle';
                            state.forceRender = true;
                        });
                    }
                };

                if (activeView.introVideo.readyState >= 2) {
                    playIntro();
                } else {
                    const onCanPlay = () => {
                        activeView.introVideo.removeEventListener('canplay', onCanPlay);
                        playIntro();
                    };
                    activeView.introVideo.addEventListener('canplay', onCanPlay, { once: true });
                    if (activeView.introVideo.networkState === HTMLMediaElement.NETWORK_EMPTY) {
                        activeView.introVideo.load();
                    }
                }
                return;
            }
            if (activeView) activeView.videoMode = 'none';
            state.phase = 'idle';
        };

        const startTransitionTo = (targetAngle, targetIndex) => {
            loadAssetsOnce();
            state.introStarted = true;
            const now = performance.now();
            const token = ++state.transitionToken;
            clearOutroWatchdog();

            const activeView = memberViews[state.activeIndex];
            hideLabel();

            if (isMobileStaticMode) {
                pauseAllVideos(null);
                beginOrbit(targetAngle, targetIndex, now);
                return;
            }

            pauseAllVideos(activeView ?? null);

            if (
                activeView?.outroVideo &&
                activeView.videoMode === 'intro' &&
                !activeView.videoFailed &&
                activeView.outroVideo.readyState >= 1
            ) {
                activeView.introVideo.pause();
                activeView.videoMode = 'outro';
                activeView.outroVideo.playbackRate = 1.0;
                try {
                    activeView.outroVideo.currentTime = 0;
                } catch {
                    // Ignore seek errors
                }
                state.pendingAngle = targetAngle;
                state.pendingIndex = mod3(targetIndex);
                state.phase = 'outro';
                state.forceRender = true;

                const durMs = Number.isFinite(activeView.outroVideo.duration) && activeView.outroVideo.duration > 0
                    ? activeView.outroVideo.duration * 1000
                    : 3200;
                const timeoutMs = Math.max(4500, Math.round(durMs + 1200));

                state.outroWatchdog = setTimeout(() => {
                    if (disposed || token !== state.transitionToken || state.phase !== 'outro') return;
                    activeView.outroVideo.pause();
                    activeView.videoMode = 'none';
                    beginOrbit(state.pendingAngle, state.pendingIndex, performance.now());
                }, timeoutMs);

                const playPromise = activeView.outroVideo.play();
                if (playPromise?.catch) {
                    playPromise.catch(() => {
                        if (disposed || token !== state.transitionToken) return;
                        clearOutroWatchdog();
                        activeView.videoMode = 'none';
                        beginOrbit(targetAngle, targetIndex, performance.now());
                    });
                }
                return;
            }

            if (activeView) {
                activeView.introVideo.pause();
                activeView.outroVideo.pause();
                activeView.videoMode = 'none';
            }
            beginOrbit(targetAngle, targetIndex, now);
        };

        const stepBy = (deltaSteps) => {
            if (deltaSteps === 0 || state.dragging) return;
            loadAssetsOnce();
            if (state.phase === 'outro') {
                clearOutroWatchdog();
                state.transitionToken++;
                state.queuedDelta = 0;
                pauseAllVideos(null);
                const targetIndex = mod3(state.activeIndex + deltaSteps);
                const targetAngle = state.ringAngle + deltaSteps * STEP_DEG;
                beginOrbit(targetAngle, targetIndex, performance.now());
                return;
            }
            if (state.phase === 'orbit') {
                state.queuedDelta = Math.sign(deltaSteps);
                return;
            }
            const targetIndex = mod3(state.activeIndex + deltaSteps);
            const targetAngle = state.ringAngle + deltaSteps * STEP_DEG;
            startTransitionTo(targetAngle, targetIndex);
        };

        const goTo = (targetIndex) => {
            if (state.dragging) return;
            const normalized = mod3(targetIndex);
            const delta = shortestDeltaSteps(state.activeIndex, normalized);
            if (delta === 0 && (state.phase === 'idle' || state.phase === 'intro')) return;
            stepBy(delta);
        };

        actionsRef.current = { stepBy, goTo };

        // Build member DOM nodes inside orbitLayerRef
        orbitLayerEl.innerHTML = '';
        TEAM360_MEMBERS.forEach((member, idx) => {
            const shadow = document.createElement('div');
            shadow.className = 't360-shadow';
            orbitLayerEl.appendChild(shadow);

            const wrap = document.createElement('div');
            wrap.className = 't360-member';

            const body = document.createElement('div');
            body.className = 't360-sprite-body';

            const squeeze = document.createElement('div');
            squeeze.className = 't360-sprite-squeeze';

            const fallbackImg = document.createElement('img');
            fallbackImg.className = 't360-pose-img';
            fallbackImg.alt = member.name;
            fallbackImg.decoding = 'async';
            fallbackImg.draggable = false;
            squeeze.appendChild(fallbackImg);

            const frontPoseImg = document.createElement('img');
            frontPoseImg.className = 't360-front-pose';
            frontPoseImg.alt = '';
            frontPoseImg.decoding = 'async';
            frontPoseImg.draggable = false;
            frontPoseImg.setAttribute('aria-hidden', 'true');
            squeeze.appendChild(frontPoseImg);

            const turnCanvas = document.createElement('canvas');
            turnCanvas.className = 't360-turn-canvas';
            turnCanvas.width = member.assets.turn360.frameW;
            turnCanvas.height = member.assets.turn360.frameH;
            turnCanvas.setAttribute('aria-hidden', 'true');
            squeeze.appendChild(turnCanvas);

            const createVideoEl = () => {
                const v = document.createElement('video');
                v.className = 't360-pose-video';
                v.muted = true;
                v.defaultMuted = true;
                v.setAttribute('muted', '');
                v.playsInline = true;
                v.setAttribute('playsinline', '');
                v.preload = 'metadata';
                v.setAttribute('aria-hidden', 'true');
                squeeze.appendChild(v);
                return v;
            };

            const introVideo = createVideoEl();
            const outroVideo = createVideoEl();

            body.appendChild(squeeze);
            wrap.appendChild(body);
            orbitLayerEl.appendChild(wrap);

            const initials = member.name
                .split(' ')
                .slice(0, 2)
                .map((w) => w[0])
                .join('')
                .toUpperCase();

            // Seed immediate lightweight SVG silhouette until WebP turntable finishes decoding
            fallbackImg.src = buildDummySvg(idx === 0 ? 'depan' : 'belakang', initials);

            const view = {
                member,
                index: idx,
                wrap,
                body,
                squeeze,
                shadow,
                fallbackImg,
                fallbackReady: true,
                frontPoseImg,
                frontPoseReady: false,
                turnCanvas,
                turnCtx: turnCanvas.getContext('2d'),
                turnImg: null,
                turnMeta: member.assets.turn360,
                turnReady: false,
                lastTurnFrame: undefined,
                lastVisualMode: null,
                introVideo,
                outroVideo,
                videoMode: 'none',
                videoFailed: false,
                initials,
            };

            if (idx === 0) {
                const preSeekFirst = () => {
                    if (introVideo.readyState >= 1 && introVideo.currentTime < 0.2) {
                        try {
                            introVideo.currentTime = 0.28;
                        } catch {
                            // Ignore seek error while buffering
                        }
                    }
                };
                introVideo.addEventListener('loadedmetadata', preSeekFirst, { once: true });
            }

            const onVideoError = () => {
                view.videoFailed = true;
                view.videoMode = 'none';
                state.forceRender = true;
                if (view.index === state.activeIndex && (state.phase === 'intro' || state.phase === 'outro')) {
                    if (state.phase === 'outro') {
                        clearOutroWatchdog();
                        beginOrbit(state.pendingAngle, state.pendingIndex, performance.now());
                    } else {
                        state.phase = 'idle';
                    }
                }
            };

            const onVideoStalled = () => {
                if (view.index !== state.activeIndex) return;
                if (state.phase === 'intro') {
                    view.videoMode = 'none';
                    state.phase = 'idle';
                    state.forceRender = true;
                }
            };

            const onIntroEnded = () => {
                if (view.index === state.activeIndex && state.phase === 'intro') {
                    state.phase = 'idle';
                    state.forceRender = true;
                }
            };

            const onOutroEnded = () => {
                if (view.index === state.activeIndex && state.phase === 'outro') {
                    clearOutroWatchdog();
                    view.videoMode = 'none';
                    beginOrbit(state.pendingAngle, state.pendingIndex, performance.now());
                }
            };

            introVideo.addEventListener('error', onVideoError);
            outroVideo.addEventListener('error', onVideoError);
            introVideo.addEventListener('stalled', onVideoStalled);
            introVideo.addEventListener('ended', onIntroEnded);
            outroVideo.addEventListener('ended', onOutroEnded);
            view.cleanupListeners = () => {
                introVideo.removeEventListener('error', onVideoError);
                outroVideo.removeEventListener('error', onVideoError);
                introVideo.removeEventListener('stalled', onVideoStalled);
                introVideo.removeEventListener('ended', onIntroEnded);
                outroVideo.removeEventListener('ended', onOutroEnded);
            };

            memberViews.push(view);
        });

        const layout = () => {
            const w = stageEl.clientWidth || window.innerWidth;
            const h = cameraEl.clientHeight || window.innerHeight * 0.68;

            let discSize;
            if (w < 600) {
                discSize = Math.min(w * 0.94, 400);
                state.baseTilt = 64;
            } else if (w < 1024) {
                discSize = Math.min(w * 0.8, 580);
                state.baseTilt = 63;
            } else {
                discSize = Math.min(w * 0.72, h * 1.12, 740);
                state.baseTilt = 62;
            }

            state.discSize = Math.round(discSize);
            state.rx = state.discSize * 0.385;
            state.ry = state.rx * Math.cos(state.baseTilt * DEG2RAD);
            floorTiltEl.style.setProperty('--t360-disc-size', `${state.discSize}px`);
            state.forceRender = true;
        };

        function renderFrame(now) {
            let p = 1;
            let moving = false;

            if (state.phase === 'orbit') {
                const elapsed = now - state.phaseStart;
                const rawT = Math.max(0, Math.min(1, elapsed / state.phaseDuration));
                p = easeInOut(rawT);
                state.progress = p;
                state.ringAngle = state.fromAngle + (state.toAngle - state.fromAngle) * p;
                moving = true;

                if (rawT >= 1) {
                    state.ringAngle = state.toAngle;
                    state.progress = 1;
                    if (state.queuedDelta !== 0) {
                        const nextDelta = state.queuedDelta;
                        state.queuedDelta = 0;
                        beginOrbit(state.ringAngle + nextDelta * STEP_DEG, mod3(state.activeIndex + nextDelta), now);
                    } else {
                        beginIntro(now);
                    }
                }
            } else if (state.dragging) {
                moving = true;
                p = 0.5;
            }

            const orbitDirty =
                state.forceRender ||
                state.lastRenderedPhase !== state.phase ||
                state.lastRenderedMoving !== moving ||
                Math.abs((state.lastRenderedAngle ?? NaN) - state.ringAngle) > 0.005;

            if (orbitDirty) {
                const breath = !prefersReducedMotion && state.phase === 'orbit' ? Math.sin(p * Math.PI) : 0;
                const camScale = 1 + 0.04 * breath;
                const floorTiltDeg = state.baseTilt + 2 * breath;

                cameraEl.style.transform = `scale(${camScale.toFixed(4)})`;
                floorTiltEl.style.transform = `rotateX(${floorTiltDeg.toFixed(2)}deg)`;
                floorRotorEl.style.transform = `rotate(${state.ringAngle.toFixed(2)}deg)`;

                if (!prefersReducedMotion) {
                    const parallaxShift =
                        state.phase === 'orbit'
                            ? -state.orbitDir * Math.sin(p * Math.PI) * (STEP_DEG * 0.15) * 1.4
                            : state.dragging
                              ? -(state.ringAngle - state.dragStartAngle) * 0.15
                              : 0;
                    bgDecorEl.style.transform = `translate3d(${parallaxShift.toFixed(2)}px, 0, 0)`;
                }
            }

            memberViews.forEach((view) => {
                const isActiveView = view.index === state.activeIndex;
                const thetaDeg = view.member.baseAngle + state.ringAngle;
                const theta = thetaDeg * DEG2RAD;
                const cosT = Math.cos(theta);

                if (orbitDirty) {
                    const sinT = Math.sin(theta);
                    const x = -sinT * state.rx;
                    const z = cosT;
                    const y = z * state.ry;
                    const tDepth = (z + 1) / 2;
                    const scale = 0.46 + 0.66 * Math.pow(tDepth, 1.15);
                    const zIndex = Math.round((z + 1) * 50) + 10;
                    const brightness = 0.45 + 0.55 * Math.pow(tDepth, 1.35);
                    const opacity = 0.8 + 0.2 * tDepth;

                    view.wrap.style.zIndex = zIndex;
                    view.wrap.style.opacity = opacity.toFixed(3);
                    view.wrap.style.filter = `brightness(${brightness.toFixed(3)})`;
                    view.wrap.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) translate(-50%, -100%) scale(${scale.toFixed(4)})`;

                    view.shadow.style.zIndex = Math.max(3, zIndex - 1);
                    view.shadow.style.opacity = (0.45 + 0.45 * tDepth).toFixed(3);
                    view.shadow.style.transform = `translate3d(${x.toFixed(2)}px, ${(y + 2).toFixed(2)}px, 0) scale(${(scale * 0.96).toFixed(4)})`;

                    if (!isActiveView || moving || state.phase !== 'idle') {
                        view.body.style.transform = 'translate3d(0, 0, 0)';
                    }
                }

                const showIntro =
                    !isMobileStaticMode &&
                    isActiveView &&
                    !moving &&
                    !state.dragging &&
                    cosT > 0.85 &&
                    view.videoMode === 'intro' &&
                    !view.videoFailed;
                const showOutro =
                    !isMobileStaticMode &&
                    isActiveView &&
                    !moving &&
                    !state.dragging &&
                    cosT > 0.85 &&
                    view.videoMode === 'outro' &&
                    !view.videoFailed;
                const showVideo = showIntro || showOutro;
                const showFrontPose =
                    isMobileStaticMode &&
                    isActiveView &&
                    !moving &&
                    !state.dragging &&
                    cosT > 0.85 &&
                    view.frontPoseReady;
                const showTurn = view.turnReady && !showVideo && !showFrontPose;
                const nextVisualMode = showIntro
                    ? 'intro'
                    : showOutro
                      ? 'outro'
                      : showFrontPose
                        ? 'frontPose'
                        : showTurn
                          ? 'turn'
                          : 'fallback';

                if (nextVisualMode !== view.lastVisualMode) {
                    view.lastVisualMode = nextVisualMode;
                    view.introVideo.classList.toggle('t360-pose-visible', showIntro);
                    view.outroVideo.classList.toggle('t360-pose-visible', showOutro);
                    view.frontPoseImg.classList.toggle('t360-pose-visible', showFrontPose);
                    view.turnCanvas.classList.toggle('t360-pose-visible', showTurn);
                    view.fallbackImg.classList.toggle('t360-pose-visible', nextVisualMode === 'fallback');
                }

                if (showTurn && (orbitDirty || view.lastTurnFrame === undefined)) {
                    drawTurnFrame(view, thetaDeg);
                }

                if (!moving && state.phase === 'idle' && isActiveView && !prefersReducedMotion) {
                    const bobFade = Math.min(1, Math.max(0, (now - state.settleUntil) / 450));
                    const bobY = Math.sin(now * 0.0022) * 3 * bobFade;
                    view.body.style.transform = `translate3d(0, ${bobY.toFixed(2)}px, 0)`;
                }
            });

            if (orbitDirty) {
                state.lastRenderedAngle = state.ringAngle;
                state.lastRenderedPhase = state.phase;
                state.lastRenderedMoving = moving;
                state.forceRender = false;
            }

            if (state.isVisible) {
                state.rafId = requestAnimationFrame(renderFrame);
            } else {
                state.rafId = null;
            }
        }

        const startLoop = () => {
            if (state.rafId === null && state.isVisible) {
                state.rafId = requestAnimationFrame(renderFrame);
            }
        };

        const stopLoop = () => {
            if (state.rafId !== null) {
                cancelAnimationFrame(state.rafId);
                state.rafId = null;
            }
        };

        // Pointer drag handlers with 6px tap threshold + pointerId guard
        const DEG_PER_PX = 0.4;
        const DRAG_THRESHOLD_PX = 6;

        const onPointerDown = (e) => {
            if (e.target.closest('button')) return;
            if (e.pointerType === 'mouse' && e.button !== 0) return;

            state.pointerDown = true;
            state.activePointerId = e.pointerId;
            state.dragging = false;
            state.dragStartX = e.clientX;
            state.dragStartAngle = state.ringAngle;
            state.lastDragX = e.clientX;
            state.lastDragTime = performance.now();
            state.dragVelocity = 0;
        };

        const onPointerMove = (e) => {
            if (!state.pointerDown || e.pointerId !== state.activePointerId) return;
            const now = performance.now();
            const dxTotal = e.clientX - state.dragStartX;

            if (!state.dragging) {
                if (Math.abs(dxTotal) < DRAG_THRESHOLD_PX) return;
                loadAssetsOnce();
                state.dragging = true;
                state.introStarted = true;
                state.transitionToken++;
                clearOutroWatchdog();
                setIsDragging(true);
                state.phase = 'idle';
                state.queuedDelta = 0;
                state.forceRender = true;
                pauseAllVideos(null);
                hideLabel();
                try {
                    stageEl.setPointerCapture(e.pointerId);
                } catch {
                    // Ignore capture errors on synthetic/detached events
                }
            }

            const dxStep = e.clientX - state.lastDragX;
            const dt = Math.max(1, now - state.lastDragTime);

            state.ringAngle = state.dragStartAngle + dxTotal * DEG_PER_PX;
            state.dragVelocity = (dxStep * DEG_PER_PX) / dt;
            if (Math.abs(dxStep) > 0.5) {
                state.orbitDir = dxStep > 0 ? 1 : -1;
            }

            state.lastDragX = e.clientX;
            state.lastDragTime = now;
        };

        const endDrag = (e) => {
            if (!state.pointerDown || (e && e.pointerId !== undefined && e.pointerId !== state.activePointerId)) return;
            state.pointerDown = false;
            const capturedId = state.activePointerId;
            state.activePointerId = null;

            if (!state.dragging) {
                return;
            }

            state.dragging = false;
            setIsDragging(false);
            if (capturedId !== null && stageEl.hasPointerCapture?.(capturedId)) {
                try {
                    stageEl.releasePointerCapture(capturedId);
                } catch {
                    // Ignore release error
                }
            }

            const inertiaDeg = Math.max(-75, Math.min(75, state.dragVelocity * 240));
            const projected = state.ringAngle + inertiaDeg;
            const snappedSteps = Math.round(projected / STEP_DEG);
            const targetAngle = snappedSteps * STEP_DEG;
            const targetIndex = mod3(snappedSteps);

            const remainingDeg = Math.abs(targetAngle - state.ringAngle);
            const ratio = Math.max(0.32, Math.min(1, remainingDeg / STEP_DEG));

            state.fromAngle = state.ringAngle;
            state.toAngle = targetAngle;
            state.orbitDir = targetAngle >= state.fromAngle ? 1 : -1;
            state.phaseDuration = Math.round(DURATION_MS * ratio);
            state.phaseStart = performance.now();
            state.phase = 'orbit';
            state.progress = 0;
            state.activeIndex = targetIndex;
            state.forceRender = true;
            setActiveIndex(targetIndex);

            if (!isMobileStaticMode) {
                const nextView = memberViews[targetIndex];
                if (nextView?.introVideo && nextView.introVideo.readyState >= 1) {
                    try {
                        nextView.introVideo.currentTime = 0.28;
                    } catch {
                        // Ignore
                    }
                }
            }
        };

        // Scoped keyboard navigation (only when stage is focused or section dominates viewport)
        const onKeyDown = (e) => {
            if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
            const tag = document.activeElement?.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
            if (!state.isVisible) return;

            const rect = sectionEl.getBoundingClientRect();
            const isMostlyInView = rect.top < window.innerHeight * 0.65 && rect.bottom > window.innerHeight * 0.35;
            const isStageFocused = sectionEl.contains(document.activeElement);
            if (!isStageFocused && !isMostlyInView) return;

            e.preventDefault();
            stepBy(e.key === 'ArrowRight' ? 1 : -1);
        };

        let wheelLocked = false;
        const onWheel = (e) => {
            if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 18) {
                e.preventDefault();
                if (wheelLocked) return;
                wheelLocked = true;
                stepBy(e.deltaX > 0 ? 1 : -1);
                state.wheelTimer = setTimeout(() => {
                    wheelLocked = false;
                }, 380);
            }
        };

        stageEl.addEventListener('pointerdown', onPointerDown);
        stageEl.addEventListener('pointermove', onPointerMove);
        stageEl.addEventListener('pointerup', endDrag);
        stageEl.addEventListener('pointercancel', endDrag);
        stageEl.addEventListener('wheel', onWheel, { passive: false });
        window.addEventListener('keydown', onKeyDown);

        const resizeObserver = new ResizeObserver(() => {
            layout();
            if (!state.isVisible) {
                renderFrame(performance.now());
            }
        });
        resizeObserver.observe(stageEl);

        // Preload assets slightly before entering viewport; run rAF only while visible
        const preloadObserver = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    loadAssetsOnce();
                    preloadObserver.disconnect();
                }
            },
            { rootMargin: '500px 0px' },
        );
        preloadObserver.observe(sectionEl);

        const visibilityObserver = new IntersectionObserver(
            (entries) => {
                const visible = entries.some((entry) => entry.isIntersecting);
                state.isVisible = visible;
                if (visible) {
                    loadAssetsOnce();
                    state.forceRender = true;
                    startLoop();
                } else {
                    stopLoop();
                    clearOutroWatchdog();
                    if (state.phase === 'outro') {
                        state.ringAngle = normalizeAngle(state.pendingAngle);
                        state.activeIndex = state.pendingIndex;
                        setActiveIndex(state.activeIndex);
                        state.phase = 'idle';
                        state.queuedDelta = 0;
                        state.forceRender = true;
                    }
                    pauseAllVideos(null);
                }
            },
            { threshold: 0.05 },
        );
        visibilityObserver.observe(sectionEl);

        const introTriggerObserver = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting) && !state.introStarted) {
                    state.introStarted = true;
                    loadAssetsOnce();
                    beginIntro(performance.now());
                    introTriggerObserver.disconnect();
                }
            },
            { threshold: 0.45 },
        );
        introTriggerObserver.observe(sectionEl);

        layout();
        // Render initial frame immediately with lightweight SVG silhouettes; heavy media preloads near viewport
        renderFrame(performance.now());

        return () => {
            disposed = true;
            stopLoop();
            clearOutroWatchdog();
            if (state.labelTimer) clearTimeout(state.labelTimer);
            if (state.wheelTimer) clearTimeout(state.wheelTimer);
            preloadObserver.disconnect();
            visibilityObserver.disconnect();
            introTriggerObserver.disconnect();
            resizeObserver.disconnect();
            reducedMotionQuery.removeEventListener?.('change', onMotionChange);
            mobileMediaQuery.removeEventListener?.('change', onMobileModeChange);
            stageEl.removeEventListener('pointerdown', onPointerDown);
            stageEl.removeEventListener('pointermove', onPointerMove);
            stageEl.removeEventListener('pointerup', endDrag);
            stageEl.removeEventListener('pointercancel', endDrag);
            stageEl.removeEventListener('wheel', onWheel);
            window.removeEventListener('keydown', onKeyDown);
            memberViews.forEach((v) => {
                v.cleanupListeners?.();
                v.introVideo.pause();
                v.outroVideo.pause();
                v.introVideo.removeAttribute('src');
                v.outroVideo.removeAttribute('src');
                v.introVideo.load();
                v.outroVideo.load();
            });
            orbitLayerEl.innerHTML = '';
        };
    }, [sectionRef, stageRef, cameraRef, bgDecorRef, floorTiltRef, floorRotorRef, orbitLayerRef]);

    const stepBy = useCallback((delta) => actionsRef.current.stepBy(delta), []);
    const goTo = useCallback((idx) => actionsRef.current.goTo(idx), []);

    return {
        activeIndex,
        activeMember: TEAM360_MEMBERS[activeIndex] ?? TEAM360_MEMBERS[0],
        infoVisible,
        isDragging,
        stepBy,
        goTo,
    };
}
