export const TEAM360_MEMBERS = [
    {
        key: 'didimus',
        name: 'Didimus Chrisna Ananta Yuda',
        role: 'PROJECT MANAGER',
        baseAngle: 0,
        assets: {
            fallback: '/images/team360/didimus_fallback.webp',
            frontPose: '/images/team360/didimus_depan.webp',
            intro: '/images/team360/didimus_intro.webm',
            outro: '/images/team360/didimus_outro.webm',
            turn360: {
                src: '/images/team360/didimus_turn360.webp',
                cols: 12,
                rows: 8,
                count: 96,
                frameW: 300,
                frameH: 534,
                keyframes: [
                    [0, 6],
                    [90, 39],
                    [180, 64],
                    [270, 84],
                    [360, 95],
                ],
            },
        },
    },
    {
        key: 'daffa',
        name: 'M Daffa Arrafi',
        role: 'FRONTEND',
        baseAngle: 240,
        assets: {
            fallback: '/images/team360/daffa_fallback.webp',
            frontPose: '/images/team360/daffa_depan.webp',
            intro: '/images/team360/daffa_intro.webm',
            outro: '/images/team360/daffa_outro.webm',
            turn360: {
                src: '/images/team360/daffa_turn360.webp',
                cols: 12,
                rows: 8,
                count: 96,
                frameW: 300,
                frameH: 534,
                keyframes: [
                    [0, 0],
                    [90, 28],
                    [180, 51],
                    [270, 74],
                    [360, 95],
                ],
            },
        },
    },
    {
        key: 'dicky',
        name: 'Dicky Karillo Redinata',
        role: 'BACKEND',
        baseAngle: 120,
        assets: {
            fallback: '/images/team360/dicky_fallback.webp',
            frontPose: '/images/team360/dicky_depan.webp',
            intro: '/images/team360/dicky_intro.webm',
            outro: '/images/team360/dicky_outro.webm',
            turn360: {
                src: '/images/team360/dicky_turn360.webp',
                cols: 12,
                rows: 8,
                count: 96,
                frameW: 300,
                frameH: 534,
                keyframes: [
                    [0, 0],
                    [90, 28],
                    [180, 55],
                    [270, 76],
                    [360, 95],
                ],
            },
        },
    },
];

export const STEP_DEG = 120;
export const DURATION_MS = 1150;
export const DEG2RAD = Math.PI / 180;

export function buildDummySvg(pose, initials) {
    let detail = '';
    if (pose === 'depan' || pose === 'biasa') {
        detail = `
            <polygon points="100,104 91,126 100,164 109,126" fill="#B8F818" stroke="#3E1282" stroke-width="3"/>
            <circle cx="91" cy="64" r="3.5" fill="#3E1282"/>
            <circle cx="109" cy="64" r="3.5" fill="#3E1282"/>
            <path d="M92 75 Q100 82 108 75" stroke="#3E1282" stroke-width="3.5" stroke-linecap="round" fill="none"/>
        `;
    } else {
        detail = `
            <rect x="64" y="106" width="72" height="86" rx="22" fill="#3E1282"/>
            <rect x="78" y="38" width="44" height="44" rx="22" fill="#3E1282"/>
            <text x="100" y="156" text-anchor="middle" font-family="Anton, sans-serif" font-size="20" fill="#B8F818" letter-spacing="2">${initials}</text>
        `;
    }

    const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 300" width="200" height="300">
            <rect x="70" y="196" width="24" height="86" rx="12" fill="#3E1282"/>
            <rect x="106" y="196" width="24" height="86" rx="12" fill="#3E1282"/>
            <rect x="60" y="274" width="36" height="18" rx="9" fill="#B8F818" stroke="#3E1282" stroke-width="4"/>
            <rect x="104" y="274" width="36" height="18" rx="9" fill="#B8F818" stroke="#3E1282" stroke-width="4"/>
            <rect x="52" y="100" width="96" height="106" rx="34" fill="#521BA6" stroke="#3E1282" stroke-width="5"/>
            <rect x="44" y="110" width="20" height="74" rx="10" fill="#521BA6" stroke="#3E1282" stroke-width="4"/>
            <rect x="136" y="110" width="20" height="74" rx="10" fill="#521BA6" stroke="#3E1282" stroke-width="4"/>
            <circle cx="100" cy="64" r="28" fill="#F5F3FF" stroke="#3E1282" stroke-width="5"/>
            <path d="M72 58 C74 34, 126 34, 128 58 C118 46, 82 46, 72 58 Z" fill="#3E1282"/>
            ${detail}
        </svg>
    `.trim();

    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
