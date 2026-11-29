export const INITIAL_CHAT_ROOMS = [
    {
        id: 1,
        teamId: 101,
        time: '18:05',
        unread: 1,
        messages: [
            {
                id: 'm-1',
                senderId: 'u-nadia',
                sender: 'Nadia Kusuma',
                text: 'Halo tim! Buat koordinasi cepat GEMASTIK boleh drop nomor WA kalian di grup ini ya.',
                time: '10:15',
                isMe: false,
            },
            {
                id: 'm-2',
                senderId: 'u-dicky',
                sender: 'Dicky Pratama',
                text: 'Siap Nad, ini nomor WA ku: 081299887766. Nanti kita buat grup WhatsApp juga.',
                time: '10:18',
                isMe: true,
            },
        ],
    },
    {
        id: 2,
        teamId: 102,
        time: 'Kemarin',
        unread: 0,
        messages: [
            {
                id: 'm-3',
                senderId: 'u-rina',
                sender: 'Rina Wati',
                text: 'Halo rekan-rekan, wireframe Figma sudah saya update di folder tim ya.',
                time: 'Kemarin',
                isMe: false,
            },
            {
                id: 'm-4',
                senderId: 'u-dicky',
                sender: 'Dicky Pratama',
                text: 'Mantap Rina, segera saya review malam ini.',
                time: 'Kemarin',
                isMe: true,
            },
        ],
    },
];
