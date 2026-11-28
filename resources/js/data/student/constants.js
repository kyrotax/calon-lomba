export const CURRENT_USER_ID = 'u-dicky';

export const BIDANG_LIST = [
    'Tech',
    'Business',
    'Economy',
    'Design',
    'Architect',
    'Law',
    'Science',
    'Politics',
    'Medical & Health',
    'Agriculture',
];

export const BIDANG_SUGGEST_MAP = {
    Tech: { role: 'FULL STACK DEVELOPER', skill: 'LARAVEL' },
    Business: { role: 'BUSINESS STRATEGIST', skill: 'PITCHING & BMC' },
    Economy: { role: 'FINANCIAL ANALYST', skill: 'FINANCIAL MODELING' },
    Design: { role: 'UI/UX DESIGNER', skill: 'FIGMA' },
    Architect: { role: 'ARCHITECTURAL DESIGNER', skill: 'AUTOCAD & SKETCHUP' },
    Law: { role: 'LEGAL RESEARCHER', skill: 'LEGAL DRAFTING' },
    Science: { role: 'SCIENTIFIC RESEARCHER', skill: 'DATA & LAB ANALYSIS' },
    Politics: { role: 'POLICY ANALYST', skill: 'PUBLIC POLICY DEBATE' },
    'Medical & Health': { role: 'HEALTHCARE RESEARCHER', skill: 'CLINICAL LITERATURE REVIEW' },
    Agriculture: { role: 'AGRITECH SPECIALIST', skill: 'SMART FARMING SYSTEM' },
};

export const EXISTING_ROLES_POOL = [
    'FRONT END DEVELOPER',
    'BACK END DEVELOPER',
    'DATA SCIENTIST',
    'UI/UX DESIGNER',
    'PRODUCT MANAGER',
    'LEGAL RESEARCHER',
    'FINANCIAL ANALYST',
    'FULL STACK DEVELOPER',
    'BUSINESS STRATEGIST',
    'CYBERSECURITY ANALYST',
    'PITCHING LEAD',
];

export const EXISTING_SKILLS_POOL = [
    'LARAVEL',
    'REACT JS',
    'TAILWIND CSS',
    'PYTHON',
    'FIGMA',
    'PUBLIC SPEAKING',
    'FINANCIAL MODELING',
    'LEGAL DRAFTING',
    'AUTOCAD',
    'PITCHING & BMC',
    'REST API',
];

export const DEFAULT_NEEDED_ROLE_OPTIONS = [
    'Front End Dev',
    'UI/UX Designer',
    'Back End Dev',
    'Business / Pitching',
];

export function detectLinkType(url) {
    const u = (url || '').toLowerCase();
    if (u.includes('github')) return 'github';
    if (u.includes('linkedin')) return 'linkedin';
    if (u.includes('instagram')) return 'instagram';
    return 'web';
}

export function getInitials(name) {
    return (
        String(name || '')
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .slice(0, 2)
            .map((w) => w[0])
            .join('')
            .toUpperCase() || 'MH'
    );
}
