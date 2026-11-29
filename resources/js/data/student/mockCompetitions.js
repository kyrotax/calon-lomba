const DEADLINE_FORMATTER = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
});

export function getDaysLeft(deadlineAt) {
    const diffMs = new Date(deadlineAt).getTime() - Date.now();
    return Math.max(0, Math.ceil(diffMs / 86400000));
}

export function formatDeadlineLabel(deadlineAt) {
    return DEADLINE_FORMATTER.format(new Date(deadlineAt));
}

export function formatQuotaLabel(minMembers, maxMembers) {
    return minMembers === maxMembers ? `${minMembers} Anggota` : `${minMembers}–${maxMembers} Anggota`;
}

// Local posters ensure reliable rendering without external hotlink failures.
export const INITIAL_COMPETITIONS = [
    {
        id: 1,
        org: 'Belmawa Kemdiktisaintek',
        orgCode: 'BK',
        bidang: 'Tech',
        categoryLabel: 'TEKNOLOGI',
        deadlineAt: '2026-12-16T23:59:00+07:00',
        title: 'GEMASTIK 2026 — Cabang Pengembangan Perangkat Lunak',
        minMembers: 2,
        maxMembers: 5,
        requiresAdvisor: false,
        poster: '/images/posters/poster-1.png',
        desc: 'Kompetisi nasional bergengsi untuk menguji kemampuan pengembangan perangkat lunak berbasis inovasi kampus. Terbuka untuk seluruh mahasiswa aktif D3/S1 di Indonesia.',
        vendorUrl: 'https://gemastik.kemdikbud.go.id',
    },
    {
        id: 2,
        org: 'Fasilkom UI',
        orgCode: 'UI',
        bidang: 'Design',
        categoryLabel: 'UI/UX DESIGN',
        deadlineAt: '2026-12-21T23:59:00+07:00',
        title: 'UI/UX Design Challenge — COMPFEST 18',
        minMembers: 2,
        maxMembers: 3,
        requiresAdvisor: false,
        poster: '/images/posters/poster-2.jpeg',
        desc: 'Kompetisi desain pengalaman pengguna tingkat nasional untuk menciptakan solusi digital inklusif dan berdampak nyata.',
        vendorUrl: 'https://compfest.id',
    },
    {
        id: 3,
        org: 'FEB UGM',
        orgCode: 'UG',
        bidang: 'Business',
        categoryLabel: 'BISNIS & MANAJEMEN',
        deadlineAt: '2027-01-16T23:59:00+07:00',
        title: 'National Business Case Competition (NBCC)',
        minMembers: 3,
        maxMembers: 3,
        requiresAdvisor: true,
        poster: '/images/posters/poster-3.jpeg',
        desc: 'Adu strategi bisnis komprehensif untuk menyelesaikan studi kasus riil korporasi besar di Indonesia bersama tim lintas disiplin.',
        vendorUrl: 'https://nbcc-ugm.id',
    },
    {
        id: 4,
        org: 'GDGoC Indonesia',
        orgCode: 'GD',
        bidang: 'Science',
        categoryLabel: 'AI & SAINS DATA',
        deadlineAt: '2027-02-11T23:59:00+07:00',
        title: 'Hackathon AI & Cybersecurity 2027',
        minMembers: 3,
        maxMembers: 4,
        requiresAdvisor: true,
        poster: '/images/illustrations/step-01-cari.webp',
        desc: 'Hackathon kilat 24 jam membangun aplikasi berbasis AI dan sains data yang aman dari ancaman siber modern.',
        vendorUrl: 'https://gdgoc.dev',
    },
];
