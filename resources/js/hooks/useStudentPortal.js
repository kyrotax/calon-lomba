import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react';
import { router, usePage } from '@inertiajs/react';
import {
    CURRENT_USER_ID,
    INITIAL_CHAT_ROOMS,
    INITIAL_COMPETITIONS,
    INITIAL_INCOMING_REQUESTS,
    INITIAL_LECTURERS,
    INITIAL_OUTGOING_REQUESTS,
    INITIAL_REGISTRATIONS,
    INITIAL_STUDENTS,
    INITIAL_TEAMS,
    detectLinkType,
    formatDeadlineLabel,
    formatQuotaLabel,
    getDaysLeft,
    getInitials,
} from '../data/student';

const StudentPortalContext = createContext(null);

const VIEW_TO_PATH = {
    catalog: '/student',
    team: '/student/tim',
    bookmark: '/student/bookmark',
    pesan: '/student/pesan',
    dosen: '/student/dosen',
    profile: '/student/profil',
};

function getPathForView(view, compId) {
    if (view === 'detail' && compId) return `/student/lomba/${compId}`;
    if (view === 'vendorProfile') {
        return typeof window !== 'undefined' && window.location.pathname.startsWith('/student/vendor/')
            ? window.location.pathname
            : '/student';
    }
    return VIEW_TO_PATH[view] || '/student';
}

function mapDbCompetition(c) {
    const minSize = Number(c.min_team_size ?? c.min_anggota ?? 1);
    const maxSize = Number(c.max_team_size ?? c.max_anggota ?? minSize);
    const quota = minSize === maxSize ? `${minSize} Anggota` : `${minSize}–${maxSize} Anggota`;
    return {
        id: c.id,
        title: c.title,
        bidang: c.category || 'Lainnya',
        categoryLabel: c.category || 'Lainnya',
        org: c.org || 'Penyelenggara',
        orgCode: c.org_code || 'CL',
        desc: c.description || '',
        registrationUrl: c.registration_url || '#',
        poster: c.poster_url || '/images/placeholder-poster.png',
        minTeamSize: minSize,
        maxTeamSize: maxSize,
        minMembers: minSize,
        maxMembers: maxSize,
        quota,
        requiresAdvisor: Boolean(c.requires_advisor),
        startAt: c.start_wib || '-',
        deadlineAt: c.deadline_at || null,
        deadline: c.deadline_wib || '-',
        daysLeft: Number(c.days_left ?? 0),
        isBookmarked: Boolean(c.is_bookmarked),
        vendorId: c.vendor_id ?? c.vendor_profile?.user_id ?? null,
        vendorProfile: c.vendor_profile ?? null,
    };
}

function createInitialState({
    initialView = 'catalog',
    initialCompId = null,
    competitions = [],
    lecturers = [],
    bookmarkedIds = [],
}) {
    const mappedComps = competitions.map(mapDbCompetition);
    return {
        currentUserId: CURRENT_USER_ID,
        students: INITIAL_STUDENTS,
        competitions: mappedComps,
        teams: INITIAL_TEAMS,
        registrations: INITIAL_REGISTRATIONS,
        chatRooms: INITIAL_CHAT_ROOMS,
        incomingRequests: INITIAL_INCOMING_REQUESTS,
        outgoingRequests: INITIAL_OUTGOING_REQUESTS,
        lecturers,
        bookmarks: bookmarkedIds.map((id) => Number(id)),
        isOnboarded: true,

        // View & filters
        activeView: initialView,
        activeCompDetailId: initialCompId ? Number(initialCompId) : 1,
        activeTeamsTab: 'my',
        globalSearch: '',
        bidangFilter: 'semua',
        advisorFilter: 'all',
        sortDeadline: 'nearest',
        findTeamFilter: 'semua',
        activeChatRoomId: 1,
        mobileChatThreadOpen: false,
        isSidebarCollapsed: false,

        // Modal & drawer layers
        modalStack: [],
        drawerCompId: null,
        confirmDialog: null,
        toast: null,
    };
}

function pushModalToStack(stack, modal) {
    const filtered = stack.filter((m) => m.type !== modal.type);
    return [...filtered, modal];
}

function reducer(state, action) {
    switch (action.type) {
        case 'SWITCH_VIEW': {
            const nextView = action.view;
            const nextCompId = action.compId ? Number(action.compId) : state.activeCompDetailId;
            return {
                ...state,
                activeView: nextView,
                activeCompDetailId: nextCompId,
                mobileChatThreadOpen: nextView === 'pesan' ? Boolean(action.openThread) : false,
            };
        }
        case 'SET_TEAMS_TAB':
            return { ...state, activeTeamsTab: action.tab };
        case 'SET_FILTER':
            return { ...state, [action.key]: action.value };
        case 'TOGGLE_SIDEBAR':
            return { ...state, isSidebarCollapsed: action.collapsed ?? !state.isSidebarCollapsed };
        case 'SYNC_DB_DATA': {
            return {
                ...state,
                competitions: action.competitions.map(mapDbCompetition),
                lecturers: action.lecturers,
                bookmarks: action.bookmarkedIds.map((id) => Number(id)),
            };
        }
        case 'TOGGLE_ONBOARDED_DEMO':
            return { ...state, isOnboarded: !state.isOnboarded };

        case 'TOGGLE_BOOKMARK': {
            const id = Number(action.compId);
            const exists = state.bookmarks.includes(id);
            const bookmarks = exists ? state.bookmarks.filter((x) => x !== id) : [...state.bookmarks, id];
            return {
                ...state,
                bookmarks,
                toast: {
                    id: Date.now(),
                    message: exists ? 'Lomba dihapus dari Bookmark.' : 'Lomba berhasil disimpan ke Bookmark.',
                },
            };
        }

        case 'SELECT_CHAT_ROOM': {
            const roomId = Number(action.roomId);
            return {
                ...state,
                activeChatRoomId: roomId,
                mobileChatThreadOpen: action.openMobileThread ?? true,
                chatRooms: state.chatRooms.map((r) => (r.id === roomId ? { ...r, unread: 0 } : r)),
            };
        }
        case 'CLOSE_MOBILE_CHAT_THREAD':
            return { ...state, mobileChatThreadOpen: false };
        case 'SEND_CHAT_MESSAGE': {
            const text = action.text.trim();
            if (!text) return state;
            const me = state.students[state.currentUserId];
            return {
                ...state,
                chatRooms: state.chatRooms.map((r) =>
                    r.id === state.activeChatRoomId
                        ? {
                              ...r,
                              time: 'Baru saja',
                              messages: [
                                  ...r.messages,
                                  {
                                      id: `m-${Date.now()}`,
                                      senderId: state.currentUserId,
                                      sender: me?.name || 'Mahasiswa',
                                      text,
                                      time: 'Baru saja',
                                      isMe: true,
                                  },
                              ],
                          }
                        : r,
                ),
            };
        }

        case 'SUBMIT_JOIN_REQUEST': {
            const { teamId, role, note } = action;
            const team = state.teams.find((t) => t.id === Number(teamId));
            if (!team) return state;
            const alreadyPending = state.outgoingRequests.some(
                (n) => n.teamId === team.id && n.status === 'pending',
            );
            if (alreadyPending) return state;

            const newNotif = {
                id: `notif-${Date.now()}`,
                teamId: team.id,
                teamName: team.name,
                role,
                note: note?.trim() || '',
                text: `Pengajuan gabung kamu ke ${team.name} (Role: ${role}) sedang ditinjau ketua tim.`,
                status: 'pending',
                read: false,
            };
            return {
                ...state,
                outgoingRequests: [newNotif, ...state.outgoingRequests],
                modalStack: state.modalStack.filter((m) => m.type !== 'joinRole'),
                toast: { id: Date.now(), message: `Pengajuan gabung ke ${team.name} sebagai ${role} terkirim!` },
            };
        }
        case 'CANCEL_JOIN_REQUEST': {
            const team = state.teams.find((t) => t.id === Number(action.teamId));
            return {
                ...state,
                outgoingRequests: state.outgoingRequests.filter(
                    (n) => !(n.teamId === Number(action.teamId) && n.status === 'pending'),
                ),
                toast: {
                    id: Date.now(),
                    message: team ? `Pengajuan gabung ke ${team.name} dibatalkan.` : 'Pengajuan gabung dibatalkan.',
                },
            };
        }

        case 'MARK_MAILBOX_READ':
            return {
                ...state,
                outgoingRequests: state.outgoingRequests.map((n) => ({ ...n, read: true })),
            };
        case 'REMOVE_ACCEPTED_NOTIF':
            return {
                ...state,
                outgoingRequests: state.outgoingRequests.filter(
                    (n) => !(n.id === action.notifId && n.status === 'accepted'),
                ),
                toast: { id: Date.now(), message: 'Pesan status disetujui dihapus.' },
            };
        case 'CLEAR_ACCEPTED_NOTIFS':
            return {
                ...state,
                outgoingRequests: state.outgoingRequests.filter((n) => n.status !== 'accepted'),
                toast: { id: Date.now(), message: 'Semua notifikasi yang sudah disetujui berhasil dihapus.' },
            };
        case 'RESPOND_INCOMING_REQUEST': {
            const { reqId, decision } = action;
            const req = state.incomingRequests.find((r) => r.id === reqId);
            if (!req) return state;

            const applicant = state.students[req.applicantId];
            let nextTeams = state.teams;
            let nextChatRooms = state.chatRooms;
            let toastMsg = `Permintaan ${applicant?.name || 'pelamar'} ditolak.`;

            if (decision === 'accept') {
                const targetTeam = state.teams.find((t) => t.id === req.teamId);
                if (targetTeam && targetTeam.memberIds.length >= targetTeam.maxSlots) {
                    return {
                        ...state,
                        toast: { id: Date.now(), message: `Slot tim ${targetTeam.name} sudah penuh.` },
                    };
                }

                nextTeams = state.teams.map((t) => {
                    if (t.id !== req.teamId) return t;
                    const memberIds = t.memberIds.includes(req.applicantId)
                        ? t.memberIds
                        : [...t.memberIds, req.applicantId];
                    const neededRoles = t.neededRoles.filter(
                        (r) => r.trim().toLowerCase() !== req.role.trim().toLowerCase(),
                    );
                    return {
                        ...t,
                        memberIds,
                        memberRoles: { ...t.memberRoles, [req.applicantId]: req.role },
                        neededRoles,
                    };
                });

                const existingRoom = state.chatRooms.find((r) => r.teamId === req.teamId);
                const systemMsg = {
                    id: `m-${Date.now()}`,
                    senderId: null,
                    sender: 'System',
                    text: `${applicant?.name || 'Anggota baru'} bergabung sebagai ${req.role}.`,
                    time: 'Baru saja',
                    isMe: false,
                };
                if (existingRoom) {
                    nextChatRooms = state.chatRooms.map((r) =>
                        r.teamId === req.teamId
                            ? { ...r, time: 'Baru saja', messages: [...r.messages, systemMsg] }
                            : r,
                    );
                } else if (targetTeam) {
                    nextChatRooms = [
                        {
                            id: Date.now() + 1,
                            teamId: targetTeam.id,
                            time: 'Baru saja',
                            unread: 0,
                            messages: [systemMsg],
                        },
                        ...state.chatRooms,
                    ];
                }
                toastMsg = `${applicant?.name || 'Pelamar'} (${req.role}) diterima masuk ke ${req.teamName}!`;
            }

            return {
                ...state,
                incomingRequests: state.incomingRequests.map((r) =>
                    r.id === reqId ? { ...r, status: decision === 'accept' ? 'accepted' : 'rejected' } : r,
                ),
                teams: nextTeams,
                chatRooms: nextChatRooms,
                toast: { id: Date.now(), message: toastMsg },
            };
        }

        case 'JOIN_BY_CODE': {
            const rawCode = action.code.trim().toUpperCase();
            const targetTeam = state.teams.find((x) => (x.code || '').toUpperCase() === rawCode);
            if (!targetTeam) {
                return {
                    ...state,
                    toast: { id: Date.now(), message: 'Kode tim tidak ditemukan. Periksa kembali kode undangan.' },
                };
            }
            if (targetTeam.memberIds.includes(state.currentUserId)) {
                return {
                    ...state,
                    toast: { id: Date.now(), message: `Kamu sudah bergabung di tim ${targetTeam.name}.` },
                };
            }
            if (targetTeam.memberIds.length >= targetTeam.maxSlots) {
                return {
                    ...state,
                    toast: {
                        id: Date.now(),
                        message: `Slot tim ${targetTeam.name} sudah penuh (${targetTeam.maxSlots}/${targetTeam.maxSlots}).`,
                    },
                };
            }

            const assignedRole = targetTeam.neededRoles[0] || 'Anggota';
            const nextTeams = state.teams.map((t) =>
                t.id === targetTeam.id
                    ? {
                          ...t,
                          memberIds: [...t.memberIds, state.currentUserId],
                          memberRoles: { ...t.memberRoles, [state.currentUserId]: assignedRole },
                          neededRoles: t.neededRoles.slice(1),
                      }
                    : t,
            );

            const me = state.students[state.currentUserId];
            const joinMsg = {
                id: `m-${Date.now()}`,
                senderId: state.currentUserId,
                sender: me?.name || 'Mahasiswa',
                text: 'Bergabung ke tim menggunakan kode undangan.',
                time: 'Baru saja',
                isMe: true,
            };
            const existingRoom = state.chatRooms.find((r) => r.teamId === targetTeam.id);
            const nextChatRooms = existingRoom
                ? state.chatRooms.map((r) =>
                      r.teamId === targetTeam.id
                          ? { ...r, time: 'Baru saja', messages: [...r.messages, joinMsg] }
                          : r,
                  )
                : [
                      {
                          id: Date.now() + 1,
                          teamId: targetTeam.id,
                          time: 'Baru saja',
                          unread: 0,
                          messages: [joinMsg],
                      },
                      ...state.chatRooms,
                  ];

            return {
                ...state,
                teams: nextTeams,
                chatRooms: nextChatRooms,
                outgoingRequests: state.outgoingRequests.filter(
                    (n) => !(n.teamId === targetTeam.id && n.status === 'pending'),
                ),
                activeView: 'team',
                activeTeamsTab: 'my',
                modalStack: state.modalStack.filter((m) => m.type !== 'joinCode'),
                toast: {
                    id: Date.now(),
                    message: `Berhasil bergabung ke tim ${targetTeam.name} via kode ${targetTeam.code}!`,
                },
            };
        }

        case 'CREATE_TEAM': {
            const { name, compId, maxSlots, isPublic, neededRoles, autoRegister } = action.payload;
            const comp = state.competitions.find((c) => c.id === Number(compId)) || state.competitions[0];
            const clampedSlots = Math.max(
                Math.max(1, comp.minMembers),
                Math.min(comp.maxMembers, Number(maxSlots) || comp.maxMembers),
            );
            const newTeamId = Date.now();
            const newTeam = {
                id: newTeamId,
                code: 'CALO-' + Math.random().toString(36).substring(2, 7).toUpperCase(),
                name: name.trim(),
                compId: comp.id,
                bidang: comp.bidang,
                leaderId: state.currentUserId,
                isPublic,
                maxSlots: clampedSlots,
                memberIds: [state.currentUserId],
                memberRoles: { [state.currentUserId]: 'Ketua Tim' },
                neededRoles: neededRoles.length ? neededRoles : ['Front End Dev'],
            };

            const newRoomId = newTeamId + 1;
            const newRoom = {
                id: newRoomId,
                teamId: newTeamId,
                time: 'Baru saja',
                unread: 0,
                messages: [
                    {
                        id: `m-${Date.now()}`,
                        senderId: null,
                        sender: 'System',
                        text: `Grup tim "${newTeam.name}" dibuat untuk ${comp.title}. Silakan koordinasi di sini.`,
                        time: 'Baru saja',
                        isMe: false,
                    },
                ],
            };

            let nextRegistrations = state.registrations;
            let toastMessage = `Tim "${newTeam.name}" & ruang Group Chat tim berhasil dibuat!`;

            if (autoRegister) {
                if (comp.minMembers <= 1) {
                    nextRegistrations = [
                        ...state.registrations.filter((r) => r.compId !== comp.id),
                        { id: `reg-${Date.now()}`, compId: comp.id, teamId: newTeamId },
                    ];
                    toastMessage = `Tim "${newTeam.name}" dibuat & langsung terdaftar ke ${comp.title}!`;
                } else {
                    toastMessage = `Tim "${newTeam.name}" dibuat! Rekrut minimal ${comp.minMembers - 1} anggota lagi untuk mendaftarkan tim ke lomba ini.`;
                }
            }

            return {
                ...state,
                teams: [newTeam, ...state.teams],
                chatRooms: [newRoom, ...state.chatRooms],
                registrations: nextRegistrations,
                activeChatRoomId: newRoomId,
                activeView: autoRegister ? 'detail' : 'team',
                activeCompDetailId: autoRegister ? comp.id : state.activeCompDetailId,
                activeTeamsTab: 'my',
                modalStack: state.modalStack.filter((m) => m.type !== 'createTeam'),
                toast: { id: Date.now(), message: toastMessage },
            };
        }

        case 'REGISTER_EXISTING_TEAM': {
            const team = state.teams.find((t) => t.id === Number(action.teamId));
            const comp = state.competitions.find((c) => c.id === Number(action.compId));
            if (!team || !comp) return state;

            if (team.memberIds.length < comp.minMembers || team.memberIds.length > comp.maxMembers) {
                return {
                    ...state,
                    toast: {
                        id: Date.now(),
                        message: `Jumlah anggota ${team.name} (${team.memberIds.length}) belum memenuhi kuota lomba (${formatQuotaLabel(comp.minMembers, comp.maxMembers)}).`,
                    },
                };
            }

            const filtered = state.registrations.filter((r) => !(r.compId === comp.id && r.teamId === team.id));
            return {
                ...state,
                registrations: [...filtered, { id: `reg-${Date.now()}`, compId: comp.id, teamId: team.id }],
                modalStack: state.modalStack.filter((m) => m.type !== 'registerSelection'),
                toast: { id: Date.now(), message: `Tim ${team.name} berhasil didaftarkan ke ${comp.title}!` },
            };
        }

        case 'WITHDRAW_REGISTRATION': {
            const compId = Number(action.compId);
            const teamId = Number(action.teamId);
            return {
                ...state,
                registrations: state.registrations.filter(
                    (r) => !(r.compId === compId && (teamId ? r.teamId === teamId : true)),
                ),
                drawerCompId: null,
                confirmDialog: null,
                toast: { id: Date.now(), message: 'Tim berhasil membatalkan keikutsertaan dari lomba ini.' },
            };
        }

        case 'DISBAND_TEAM': {
            const tid = Number(action.teamId);
            const team = state.teams.find((t) => t.id === tid);
            const remainingRooms = state.chatRooms.filter((r) => r.teamId !== tid);
            return {
                ...state,
                teams: state.teams.filter((t) => t.id !== tid),
                registrations: state.registrations.filter((r) => r.teamId !== tid),
                chatRooms: remainingRooms,
                incomingRequests: state.incomingRequests.filter((r) => r.teamId !== tid),
                outgoingRequests: state.outgoingRequests.filter((n) => n.teamId !== tid),
                activeChatRoomId:
                    remainingRooms.find((r) => r.id === state.activeChatRoomId)?.id ?? remainingRooms[0]?.id ?? null,
                drawerCompId: null,
                confirmDialog: null,
                modalStack: state.modalStack.filter((m) => m.type !== 'teamDetail'),
                toast: { id: Date.now(), message: `Tim "${team?.name || ''}" telah dibubarkan.` },
            };
        }

        case 'LEAVE_TEAM': {
            const tid = Number(action.teamId);
            const team = state.teams.find((t) => t.id === tid);
            return {
                ...state,
                teams: state.teams.map((t) =>
                    t.id === tid
                        ? { ...t, memberIds: t.memberIds.filter((id) => id !== state.currentUserId) }
                        : t,
                ),
                chatRooms: state.chatRooms.filter((r) => r.teamId !== tid),
                confirmDialog: null,
                modalStack: state.modalStack.filter((m) => m.type !== 'teamDetail'),
                toast: { id: Date.now(), message: `Kamu keluar dari tim ${team?.name || ''}.` },
            };
        }

        case 'KICK_MEMBER': {
            const tid = Number(action.teamId);
            const uid = action.userId;
            const kickedUser = state.students[uid];
            return {
                ...state,
                teams: state.teams.map((t) =>
                    t.id === tid ? { ...t, memberIds: t.memberIds.filter((id) => id !== uid) } : t,
                ),
                confirmDialog: null,
                toast: {
                    id: Date.now(),
                    message: `${kickedUser?.name || 'Anggota'} dikeluarkan dari tim.`,
                },
            };
        }

        case 'SAVE_PROFILE': {
            const { name, nim, prodi, faculty, bio, bidangs, roles, skills, links, pastComps, completeOnboarding } =
                action.payload;
            const prev = state.students[state.currentUserId];
            const cleanName = (name || prev.name).trim();
            const normalizedLinks = (links || [])
                .map((l) => (typeof l === 'string' ? l : l.url))
                .map((u) => u.trim())
                .filter(Boolean)
                .map((url) => ({
                    type: detectLinkType(url),
                    label: url.replace(/^https?:\/\//, ''),
                    url,
                }));

            const updated = {
                ...prev,
                name: cleanName,
                initials: getInitials(cleanName),
                nim: (nim || prev.nim).trim(),
                prodi: (prodi || prev.prodi).trim(),
                faculty: (faculty || prev.faculty).trim(),
                bio: (bio ?? prev.bio).trim(),
                bidangs: [...(bidangs || prev.bidangs)],
                roles: [...(roles || prev.roles)],
                skills: [...(skills || prev.skills)],
                links: normalizedLinks,
                pastComps: pastComps ? pastComps.map((pc) => ({ ...pc })) : prev.pastComps,
            };

            return {
                ...state,
                students: { ...state.students, [state.currentUserId]: updated },
                isOnboarded: completeOnboarding ? true : state.isOnboarded,
                modalStack: state.modalStack.filter((m) => m.type !== 'editProfile'),
                toast: {
                    id: Date.now(),
                    message: completeOnboarding
                        ? 'Onboarding selesai! Profil lengkap tersimpan.'
                        : 'Profile & riwayat kompetisi berhasil diperbarui!',
                },
            };
        }

        case 'OPEN_MODAL':
            return {
                ...state,
                modalStack: pushModalToStack(state.modalStack, { type: action.modalType, props: action.props || {} }),
            };
        case 'CLOSE_MODAL':
            return {
                ...state,
                modalStack: action.modalType
                    ? state.modalStack.filter((m) => m.type !== action.modalType)
                    : state.modalStack.slice(0, -1),
            };
        case 'OPEN_DRAWER':
            return { ...state, drawerCompId: Number(action.compId) };
        case 'CLOSE_DRAWER':
            return { ...state, drawerCompId: null };
        case 'OPEN_CONFIRM':
            return { ...state, confirmDialog: action.config };
        case 'CLOSE_CONFIRM':
            return { ...state, confirmDialog: null };
        case 'SHOW_TOAST':
            return { ...state, toast: { id: Date.now(), message: action.message } };
        case 'HIDE_TOAST':
            return { ...state, toast: null };

        default:
            return state;
    }
}

export function StudentPortalProvider({
    initialView = 'catalog',
    initialCompId = null,
    competitions = [],
    lecturers = [],
    bookmarkedIds = [],
    children,
}) {
    const { auth } = usePage().props;
    const [state, dispatch] = useReducer(
        reducer,
        { initialView, initialCompId, competitions, lecturers, bookmarkedIds },
        createInitialState,
    );
    const toastTimerRef = useRef(null);
    const objectUrlsRef = useRef(new Set());

    useEffect(() => {
        dispatch({ type: 'SYNC_DB_DATA', competitions, lecturers, bookmarkedIds });
    }, [competitions, lecturers, bookmarkedIds]);

    // Register & revoke blob URLs cleanly on unmount
    const registerObjectUrl = useCallback((url) => {
        if (url && url.startsWith('blob:')) {
            objectUrlsRef.current.add(url);
        }
    }, []);

    const revokeObjectUrl = useCallback((url) => {
        if (url && url.startsWith('blob:')) {
            URL.revokeObjectURL(url);
            objectUrlsRef.current.delete(url);
        }
    }, []);

    useEffect(() => {
        const urls = objectUrlsRef.current;
        return () => {
            urls.forEach((url) => URL.revokeObjectURL(url));
            urls.clear();
        };
    }, []);

    // Auto-dismiss toast
    useEffect(() => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        if (!state.toast) return undefined;
        toastTimerRef.current = setTimeout(() => {
            dispatch({ type: 'HIDE_TOAST' });
        }, 3000);
        return () => {
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, [state.toast]);

    // Sync URL quietly when switching views inside the prototype
    useEffect(() => {
        if (typeof window === 'undefined') return;
        const targetPath = getPathForView(state.activeView, state.activeCompDetailId);
        if (window.location.pathname !== targetPath) {
            window.history.replaceState({ view: state.activeView, compId: state.activeCompDetailId }, '', targetPath);
        }
    }, [state.activeView, state.activeCompDetailId]);

    // Derived enriched competitions, teams, chatRooms, and activeComps (single source of truth!)
    const derived = useMemo(() => {
        const currentUser = state.students[state.currentUserId];

        const competitions = state.competitions.map((c) => {
            const regForUser = state.registrations.find((r) => {
                if (r.compId !== c.id) return false;
                const team = state.teams.find((t) => t.id === r.teamId);
                return Boolean(team && team.memberIds.includes(state.currentUserId));
            });
            const regTeam = regForUser ? state.teams.find((t) => t.id === regForUser.teamId) : null;

            return {
                ...c,
                daysLeft: c.deadlineAt ? getDaysLeft(c.deadlineAt) : Number(c.daysLeft ?? 0),
                deadline: c.deadlineAt ? formatDeadlineLabel(c.deadlineAt) : (c.deadline || '-'),
                quota: formatQuotaLabel(c.minMembers, c.maxMembers),
                registeredTeam: regTeam,
            };
        });

        const compById = Object.fromEntries(competitions.map((c) => [c.id, c]));

        const pendingByTeamId = Object.fromEntries(
            state.outgoingRequests.filter((n) => n.status === 'pending').map((n) => [n.teamId, n]),
        );

        const teams = state.teams.map((t) => {
            const comp = compById[t.compId];
            return {
                ...t,
                compName: comp ? comp.title : 'Kompetisi CaLo',
                deadlineText: comp ? `${comp.daysLeft} Hari Lagi` : '-',
                pendingRequest: pendingByTeamId[t.id] || null,
            };
        });

        const teamById = Object.fromEntries(teams.map((t) => [t.id, t]));

        const myTeams = teams.filter((t) => t.memberIds.includes(state.currentUserId));
        const myTeamIds = new Set(myTeams.map((t) => t.id));

        const chatRooms = state.chatRooms
            .filter((r) => myTeamIds.has(r.teamId))
            .map((r) => {
                const team = teamById[r.teamId];
                return {
                    ...r,
                    teamName: team?.name || 'Tim CaLo',
                    competition: team?.compName || 'Kompetisi CaLo',
                    membersCount: team?.memberIds.length || 1,
                };
            });

        const getUserActiveComps = (uid) => {
            const rows = [];
            state.registrations.forEach((reg) => {
                const team = teamById[reg.teamId];
                const comp = compById[reg.compId];
                if (!team || !comp || !team.memberIds.includes(uid)) return;
                rows.push({
                    compId: comp.id,
                    teamId: team.id,
                    comp: comp.title.split('—')[0].trim(),
                    division: comp.title,
                    teamName: team.name,
                    role: team.memberRoles?.[uid] || (team.leaderId === uid ? 'Ketua' : 'Anggota'),
                });
            });
            return rows;
        };

        const badges = {
            teamsCount: myTeams.length,
            bookmarksCount: state.bookmarks.length,
            unreadChatCount: chatRooms.reduce((acc, r) => acc + (r.unread || 0), 0),
            mailboxCount:
                state.incomingRequests.filter((r) => r.status === 'pending').length +
                state.outgoingRequests.filter((n) => !n.read).length,
        };

        return {
            currentUser,
            students: state.students,
            competitions,
            compById,
            teams,
            teamById,
            myTeams,
            chatRooms,
            getUserActiveComps,
            badges,
        };
    }, [state]);

    const showToast = useCallback((message) => dispatch({ type: 'SHOW_TOAST', message }), []);

    const toggleBookmark = useCallback(
        (compId) => {
            if (!auth?.user) {
                showToast('Silakan masuk terlebih dahulu untuk menyimpan lomba.');
                router.visit('/login');
                return;
            }
            const id = Number(compId);
            const wasBookmarked = state.bookmarks.includes(id);
            dispatch({ type: 'TOGGLE_BOOKMARK', compId: id });
            router.post(
                `/student/bookmark/${id}`,
                {},
                {
                    preserveScroll: true,
                    preserveState: true,
                    onError: () => {
                        dispatch({ type: 'TOGGLE_BOOKMARK', compId: id });
                        showToast('Gagal memperbarui bookmark.');
                    },
                    onSuccess: () => {
                        showToast(wasBookmarked ? 'Bookmark dihapus' : 'Lomba disimpan ke bookmark');
                    },
                },
            );
        },
        [auth?.user, state.bookmarks, showToast],
    );

    const copyText = useCallback(
        (value, label) => {
            navigator.clipboard?.writeText(value).catch(() => {});
            showToast(`${label}: ${value}`);
        },
        [showToast],
    );

    const value = useMemo(
        () => ({
            state,
            dispatch,
            ...derived,
            showToast,
            toggleBookmark,
            copyText,
            registerObjectUrl,
            revokeObjectUrl,
        }),
        [state, derived, showToast, toggleBookmark, copyText, registerObjectUrl, revokeObjectUrl],
    );

    return createElement(StudentPortalContext.Provider, { value }, children);
}

export function useStudentPortal() {
    const ctx = useContext(StudentPortalContext);
    if (!ctx) {
        throw new Error('useStudentPortal must be used within StudentPortalProvider');
    }
    return ctx;
}
