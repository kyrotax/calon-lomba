import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Search, Send } from 'lucide-react';
import { getInitials } from '../../../data/student';
import { useStudentPortal } from '../../../hooks/useStudentPortal';

// WhatsApp-style clean 2-pane (desktop) & 2-screen master-detail (mobile).
// Strictly tailored to CaLo features: NO mic, emoji, photo/camera, phone, video call, 3-dot menu, or floating FAB.
export default function ChatView() {
    const { state, dispatch, chatRooms, students } = useStudentPortal();
    const [searchQuery, setSearchQuery] = useState('');
    const [draft, setDraft] = useState('');
    const messagesEndRef = useRef(null);

    const q = searchQuery.trim().toLowerCase();
    const filteredRooms = chatRooms.filter(
        (r) => r.teamName.toLowerCase().includes(q) || r.competition.toLowerCase().includes(q),
    );

    const activeRoom = chatRooms.find((r) => r.id === state.activeChatRoomId) || chatRooms[0] || null;

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }, [activeRoom?.id, activeRoom?.messages?.length]);

    const handleSelectRoom = (roomId) => {
        dispatch({ type: 'SELECT_CHAT_ROOM', roomId, openMobileThread: true });
    };

    const handleSend = (e) => {
        e.preventDefault();
        if (!draft.trim() || !activeRoom) return;
        dispatch({ type: 'SEND_CHAT_MESSAGE', text: draft });
        setDraft('');
    };

    if (chatRooms.length === 0) {
        return (
            <section className="max-w-[1040px] mx-auto" aria-label="Group Chat Tim">
                <div className="rounded-3xl bg-white border-2 border-calo-purple/20 p-10 text-center space-y-3">
                    <h1 className="font-condensed font-extrabold text-2xl uppercase text-calo-purple">
                        Group Chat Tim
                    </h1>
                    <p className="text-xs font-semibold text-[#1E1038]/65">
                        Kamu belum tergabung di grup chat tim mana pun. Buat atau gabung tim terlebih dahulu di menu Tim.
                    </p>
                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'SWITCH_VIEW', view: 'team' })}
                        className="btn-calo-lime px-5 py-2.5 rounded-full text-xs font-extrabold uppercase focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    >
                        Jelajahi Tim
                    </button>
                </div>
            </section>
        );
    }

    const showThreadOnMobile = state.mobileChatThreadOpen;

    return (
        <section className="max-w-[1040px] mx-auto" aria-label="Pesan Group Chat Tim">
            <div
                className={
                    showThreadOnMobile
                        ? 'h-[100dvh] md:h-[calc(100vh-8rem)] md:min-h-[540px] md:rounded-3xl bg-white md:border-2 md:border-calo-purple/20 overflow-hidden flex flex-col md:flex-row'
                        : 'min-h-[calc(100vh-14rem)] md:h-[calc(100vh-8rem)] md:min-h-[540px] rounded-3xl bg-white border-2 border-calo-purple/20 overflow-hidden flex flex-col md:flex-row'
                }
            >
                {/* Left Pane (Desktop) / Screen 1 (Mobile): WhatsApp-style Clean Room List */}
                <div
                    className={`${
                        showThreadOnMobile ? 'hidden md:flex' : 'flex'
                    } w-full md:w-[320px] flex-shrink-0 md:border-r border-calo-purple/15 flex-col bg-white min-h-0 flex-1 md:flex-none`}
                >
                    <div className="p-4 border-b border-calo-purple/12 space-y-2.5">
                        <h1 className="font-condensed font-extrabold text-2xl uppercase text-calo-purple">
                            Group Chat Tim
                        </h1>
                        <div className="relative">
                            <Search
                                className="w-3.5 h-3.5 text-calo-purple/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                aria-hidden="true"
                            />
                            <label htmlFor="chatSearchInput" className="sr-only">
                                Cari grup tim atau lomba
                            </label>
                            <input
                                id="chatSearchInput"
                                name="chat_search"
                                type="search"
                                autoComplete="off"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Cari grup tim atau lomba…"
                                className="w-full pl-9 pr-3.5 py-2 rounded-full bg-calo-purpleSoft text-xs font-bold text-[#1E1038] placeholder-calo-purple/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            />
                        </div>
                    </div>

                    <div className="student-portal-scroll flex-1 overflow-y-auto divide-y divide-calo-purple/10">
                        {filteredRooms.length === 0 ? (
                            <div className="p-6 text-center text-xs font-bold text-calo-purple">
                                Tidak ada grup chat tim yang cocok.
                            </div>
                        ) : (
                            filteredRooms.map((room) => {
                                const last = room.messages[room.messages.length - 1];
                                const active = activeRoom?.id === room.id;
                                const initials = getInitials(room.teamName);
                                return (
                                    <button
                                        key={room.id}
                                        type="button"
                                        onClick={() => handleSelectRoom(room.id)}
                                        className={`w-full px-4 py-3.5 text-left flex items-center gap-3 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-calo-purple ${
                                            active
                                                ? 'bg-calo-purpleSoft md:border-r-4 md:border-calo-purple'
                                                : 'hover:bg-calo-purpleSoft/50'
                                        }`}
                                    >
                                        <span
                                            className={`w-11 h-11 rounded-full font-extrabold text-xs flex items-center justify-center flex-shrink-0 ${
                                                active
                                                    ? 'bg-calo-purple text-calo-lime'
                                                    : 'bg-calo-lime text-calo-purple'
                                            }`}
                                        >
                                            {initials}
                                        </span>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <span className="text-sm font-extrabold text-[#1E1038] truncate">
                                                    {room.teamName}
                                                </span>
                                                <span className="text-[11px] font-bold text-[#1E1038]/50 flex-shrink-0 tabular-nums">
                                                    {room.time || last?.time || ''}
                                                </span>
                                            </div>
                                            <div className="text-[11px] font-extrabold text-calo-purple truncate">
                                                {room.competition.split('—')[0].trim()}
                                            </div>
                                            <div className="flex items-center justify-between gap-2 mt-0.5">
                                                <span className="text-xs font-semibold text-[#1E1038]/65 truncate">
                                                    {last
                                                        ? `${last.isMe ? 'Anda: ' : last.sender === 'System' ? '' : `${last.sender.split(' ')[0]}: `}${last.text}`
                                                        : 'Belum ada pesan…'}
                                                </span>
                                                {room.unread > 0 && (
                                                    <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-calo-lime text-calo-purple text-[10px] font-extrabold flex items-center justify-center flex-shrink-0 tabular-nums">
                                                        {room.unread}
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </button>
                                );
                            })
                        )}
                    </div>
                </div>

                {/* Right Pane (Desktop) / Screen 2 (Mobile): Active Group Conversation */}
                {activeRoom && (
                    <div
                        className={`${
                            showThreadOnMobile ? 'flex' : 'hidden md:flex'
                        } flex-1 flex-col bg-calo-purpleSoft/60 min-h-0`}
                    >
                        {/* Clean Chat Header (NO VC, NO Phone, NO 3-dots) */}
                        <div className="px-3.5 sm:px-5 py-3 bg-calo-purple text-white md:bg-white md:text-[#1E1038] border-b border-calo-purple/15 flex items-center justify-between gap-3 flex-shrink-0">
                            <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                                <button
                                    type="button"
                                    onClick={() => dispatch({ type: 'CLOSE_MOBILE_CHAT_THREAD' })}
                                    aria-label="Kembali ke daftar grup chat"
                                    className="md:hidden w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-calo-lime flex items-center justify-center flex-shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                                >
                                    <ArrowLeft className="w-5 h-5" aria-hidden="true" />
                                </button>

                                <span className="w-9 h-9 rounded-full bg-calo-lime text-calo-purple md:bg-calo-purple md:text-calo-lime font-extrabold text-xs flex items-center justify-center flex-shrink-0">
                                    {getInitials(activeRoom.teamName)}
                                </span>

                                <div className="min-w-0">
                                    <div className="text-sm font-extrabold truncate">{activeRoom.teamName}</div>
                                    <div className="text-[11px] font-bold text-calo-lime md:text-calo-purple truncate">
                                        {activeRoom.competition} · {activeRoom.membersCount} Anggota
                                    </div>
                                </div>
                            </div>

                            <span className="hidden sm:inline-flex px-3 py-1 rounded-full bg-calo-lime text-calo-purple text-[10px] font-extrabold uppercase flex-shrink-0">
                                Group Chat Tim
                            </span>
                        </div>

                        {/* Messages Thread (NO audio/voice notes) */}
                        <div className="student-portal-scroll flex-1 overflow-y-auto p-4 sm:p-5 space-y-3">
                            {activeRoom.messages.map((m) => {
                                if (m.sender === 'System') {
                                    return (
                                        <div key={m.id} className="flex justify-center">
                                            <span className="px-3.5 py-1.5 rounded-full bg-white border border-calo-purple/15 text-[11px] font-bold text-calo-purple text-center max-w-[85%]">
                                                {m.text}
                                            </span>
                                        </div>
                                    );
                                }

                                if (m.isMe) {
                                    return (
                                        <div key={m.id} className="flex justify-end">
                                            <div className="max-w-[78%] sm:max-w-[72%] px-4 py-2.5 rounded-2xl rounded-br-sm text-xs sm:text-sm font-semibold bg-calo-purple text-white shadow-xs">
                                                <div className="break-words">{m.text}</div>
                                                <div className="text-[10px] mt-1 text-right text-calo-lime tabular-nums">
                                                    {m.time}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                }

                                const canScreen = Boolean(m.senderId && students[m.senderId]);
                                return (
                                    <div key={m.id} className="flex justify-start">
                                        <div className="max-w-[78%] sm:max-w-[72%] px-4 py-2.5 rounded-2xl rounded-bl-sm text-xs sm:text-sm font-semibold bg-white border border-calo-purple/15 text-[#1E1038] shadow-xs">
                                            {canScreen ? (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        dispatch({
                                                            type: 'OPEN_MODAL',
                                                            modalType: 'publicProfile',
                                                            props: { userId: m.senderId },
                                                        })
                                                    }
                                                    className="text-[11px] font-extrabold text-calo-purple hover:underline mb-0.5 block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded"
                                                >
                                                    {m.sender}
                                                </button>
                                            ) : (
                                                <div className="text-[11px] font-extrabold text-calo-purple mb-0.5">
                                                    {m.sender}
                                                </div>
                                            )}
                                            <div className="break-words">{m.text}</div>
                                            <div className="text-[10px] mt-1 text-right text-[#1E1038]/45 tabular-nums">
                                                {m.time}
                                            </div>
                                        </div>
                                    </div>
                                );
                            })}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Clean WhatsApp-Style Input Bar (Text input + Send button ONLY — NO emoji, NO photo/camera, NO mic) */}
                        <form
                            onSubmit={handleSend}
                            className="px-3 sm:px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] bg-white border-t border-calo-purple/15 flex items-center gap-2.5 flex-shrink-0"
                        >
                            <label htmlFor="chatMessageInput" className="sr-only">
                                Ketik pesan ke grup tim
                            </label>
                            <input
                                id="chatMessageInput"
                                name="chat_message"
                                type="text"
                                autoComplete="off"
                                value={draft}
                                onChange={(e) => setDraft(e.target.value)}
                                placeholder="Ketik pesan ke grup tim (mis. koordinasi WA)…"
                                className="flex-1 min-w-0 px-4 py-2.5 rounded-full bg-calo-purpleSoft border border-calo-purple/20 focus:border-calo-purple text-xs sm:text-sm font-semibold text-[#1E1038] focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            />
                            <button
                                type="submit"
                                aria-label="Kirim pesan"
                                className="btn-calo-purple px-4 sm:px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                            >
                                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                                <span className="hidden sm:inline">Kirim</span>
                            </button>
                        </form>
                    </div>
                )}
            </div>
        </section>
    );
}
