export const INITIAL_TEAMS = [
    {
        id: 101,
        code: 'CALO-GRD101',
        name: 'Garuda Tech',
        compId: 1,
        bidang: 'Tech',
        leaderId: 'u-dicky',
        isPublic: true,
        maxSlots: 4,
        memberIds: ['u-dicky', 'u-nadia'],
        memberRoles: {
            'u-dicky': 'Ketua · Full Stack Developer',
            'u-nadia': 'UI/UX Designer',
        },
        neededRoles: ['Front End Dev', 'Business / Pitching'],
    },
    {
        id: 102,
        code: 'CALO-SRK102',
        name: 'Srikandi UI/UX',
        compId: 2,
        bidang: 'Design',
        leaderId: 'u-rina',
        isPublic: true,
        maxSlots: 3,
        memberIds: ['u-rina', 'u-dicky'],
        memberRoles: {
            'u-rina': 'Ketua · Product Manager',
            'u-dicky': 'UI/UX Designer',
        },
        neededRoles: ['UX Researcher'],
    },
    {
        id: 103,
        code: 'CALO-ALP103',
        name: 'Alpha Strategists',
        compId: 3,
        bidang: 'Business',
        leaderId: 'u-kevin',
        isPublic: true,
        maxSlots: 3,
        memberIds: ['u-kevin'],
        memberRoles: {
            'u-kevin': 'Ketua · Business Strategist',
        },
        neededRoles: ['Financial Analyst', 'Pitch Deck Designer'],
    },
    {
        id: 104,
        code: 'CALO-CYB104',
        name: 'Cyber Shield Lab',
        compId: 4,
        bidang: 'Science',
        leaderId: 'u-ahmad',
        isPublic: true,
        maxSlots: 4,
        memberIds: ['u-ahmad', 'u-nadia'],
        memberRoles: {
            'u-ahmad': 'Ketua · Front End Developer',
            'u-nadia': 'Product Designer',
        },
        neededRoles: ['ML Engineer', 'Back End Dev'],
    },
];

// Normalized competition registrations (single source of truth for registered teams & activeComps)
export const INITIAL_REGISTRATIONS = [
    { id: 'reg-101', compId: 1, teamId: 101 },
    { id: 'reg-102', compId: 2, teamId: 102 },
];
