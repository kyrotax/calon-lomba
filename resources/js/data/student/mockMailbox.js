// Single source of truth for team join requests & mailbox notifications.
// `outgoingRequests` drives BOTH the "Menunggu (...)" badge in LobbyRowCard AND "Status Pengajuan Anda" in MailboxModal.

export const INITIAL_INCOMING_REQUESTS = [
    {
        id: 'req-1',
        applicantId: 'u-ahmad',
        teamId: 101,
        teamName: 'Garuda Tech',
        role: 'FRONT END DEV',
        message: 'Halo kak, saya berpengalaman React & Tailwind CSS, siap gabung Garuda Tech untuk GEMASTIK 2026!',
        time: '15 menit lalu',
        status: 'pending',
    },
];

export const INITIAL_OUTGOING_REQUESTS = [
    {
        id: 'notif-301',
        teamId: 102,
        teamName: 'Srikandi UI/UX',
        role: 'UI/UX Designer',
        text: 'Pengajuan gabung kamu ke Srikandi UI/UX (Role: UI/UX Designer) telah disetujui!',
        status: 'accepted',
        read: false,
    },
    {
        id: 'notif-302',
        teamId: 104,
        teamName: 'Cyber Shield Lab',
        role: 'ML Engineer',
        text: 'Pengajuan gabung kamu ke Cyber Shield Lab (Role: ML Engineer) sedang ditinjau ketua tim.',
        status: 'pending',
        read: false,
    },
];
