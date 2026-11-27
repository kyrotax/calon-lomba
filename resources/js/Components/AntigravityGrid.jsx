import { useEffect, useRef } from 'react';

export default function AntigravityGrid({ containerRef = null, fixed = false }) {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const targetEl = containerRef?.current || null;
        const spacing = 52;
        let width = 0;
        let height = 0;
        let dpr = 1;
        let nodes = [];
        let rafId = null;
        const mouse = { x: -9999, y: -9999, active: false };

        function buildGrid() {
            if (targetEl) {
                const rect = targetEl.getBoundingClientRect();
                width = Math.max(rect.width, 320);
                height = Math.max(rect.height, 480);
            } else {
                width = Math.max(window.innerWidth, 320);
                height = Math.max(window.innerHeight, 480);
            }

            dpr = Math.min(window.devicePixelRatio || 1, 2);
            canvas.width = Math.round(width * dpr);
            canvas.height = Math.round(height * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

            nodes = [];
            const cols = Math.ceil(width / spacing) + 1;
            const rows = Math.ceil(height / spacing) + 1;
            for (let r = 0; r < rows; r++) {
                for (let c = 0; c < cols; c++) {
                    const bx = c * spacing;
                    const by = r * spacing;
                    nodes.push({ bx, by, x: bx, y: by, vx: 0, vy: 0, phase: c * 0.4 + r * 0.3 });
                }
            }
        }

        function draw(t) {
            ctx.clearRect(0, 0, width, height);
            const time = t * 0.0012;

            ctx.strokeStyle = 'rgba(82, 27, 166, 0.72)';
            ctx.lineWidth = 1;
            ctx.beginPath();
            for (let x = 0; x <= width; x += spacing) {
                ctx.moveTo(x, 0);
                ctx.lineTo(x, height);
            }
            for (let y = 0; y <= height; y += spacing) {
                ctx.moveTo(0, y);
                ctx.lineTo(width, y);
            }
            ctx.stroke();

            const radius = 150;
            for (let i = 0; i < nodes.length; i++) {
                const n = nodes[i];
                let tx = n.bx + Math.sin(time + n.phase) * 2.2;
                let ty = n.by + Math.cos(time * 0.9 + n.phase) * 2.2;
                let prox = 0;

                if (mouse.active) {
                    const dx = n.x - mouse.x;
                    const dy = n.y - mouse.y;
                    const dist = Math.hypot(dx, dy);
                    if (dist < radius && dist > 0.01) {
                        prox = 1 - dist / radius;
                        const push = prox * 22;
                        tx += (dx / dist) * push;
                        ty += (dy / dist) * push;
                    }
                }

                n.vx = (n.vx + (tx - n.x) * 0.14) * 0.78;
                n.vy = (n.vy + (ty - n.y) * 0.14) * 0.78;
                n.x += n.vx;
                n.y += n.vy;

                if (prox > 0.08) {
                    ctx.fillStyle = '#B8F818';
                    ctx.beginPath();
                    ctx.arc(n.x, n.y, 2.2 + prox * 3.4, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.fillStyle = 'rgba(184, 248, 24, 0.28)';
                    ctx.fillRect(n.x - 1.5, n.y - 1.5, 3, 3);
                }
            }

            rafId = requestAnimationFrame(draw);
        }

        const pointerTarget = targetEl || window;
        const handleMove = (e) => {
            if (targetEl) {
                const rect = targetEl.getBoundingClientRect();
                mouse.x = e.clientX - rect.left;
                mouse.y = e.clientY - rect.top;
            } else {
                mouse.x = e.clientX;
                mouse.y = e.clientY;
            }
            mouse.active = true;
        };
        const handleLeave = () => {
            mouse.active = false;
        };

        pointerTarget.addEventListener('mousemove', handleMove);
        pointerTarget.addEventListener('mouseleave', handleLeave);
        window.addEventListener('resize', buildGrid);

        let resizeObserver = null;
        if (targetEl && typeof ResizeObserver !== 'undefined') {
            resizeObserver = new ResizeObserver(buildGrid);
            resizeObserver.observe(targetEl);
        }

        buildGrid();
        rafId = requestAnimationFrame(draw);

        return () => {
            if (rafId) cancelAnimationFrame(rafId);
            if (resizeObserver) resizeObserver.disconnect();
            pointerTarget.removeEventListener('mousemove', handleMove);
            pointerTarget.removeEventListener('mouseleave', handleLeave);
            window.removeEventListener('resize', buildGrid);
        };
    }, [containerRef]);

    return (
        <canvas
            ref={canvasRef}
            className={`${fixed ? 'fixed' : 'absolute'} inset-0 w-full h-full z-0 pointer-events-none select-none`}
            aria-hidden="true"
        />
    );
}
