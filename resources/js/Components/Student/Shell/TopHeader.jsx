import { Link, usePage } from '@inertiajs/react';
import { Bookmark, LayoutDashboard, Mail, MessageCircleMore } from 'lucide-react';
import CaloLogo from '../../CaloLogo';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import SearchFilterPopover from './SearchFilterPopover';

export default function TopHeader() {
    const { state, dispatch, currentUser, badges } = useStudentPortal();
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const isVendor = role === 'vendor';
    const isAdmin = role === 'admin';

    const openMailbox = () => {
        dispatch({ type: 'MARK_MAILBOX_READ' });
        dispatch({ type: 'OPEN_MODAL', modalType: 'mailbox' });
    };

    const isMobileChatThread = state.activeView === 'pesan' && state.mobileChatThreadOpen;

    return (
        <div className={isMobileChatThread ? 'hidden md:block sticky top-0 z-40' : 'sticky top-0 z-40'}>
            <header className="h-16 w-full bg-white border-b border-calo-purple/15 flex items-center justify-between px-3 sm:px-4 lg:px-6 gap-2.5 sm:gap-4">
                {/* Left: Brand Logo */}
                <div className="flex items-center lg:w-[248px] flex-shrink-0">
                    <Link
                        href="/"
                        aria-label="Kembali ke Landing Page"
                        className="inline-flex items-center px-3 sm:px-3.5 py-1.5 rounded-xl bg-calo-purple hover:bg-calo-purpleDark transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                    >
                        <CaloLogo className="h-5 sm:h-6 w-auto" />
                    </Link>
                </div>

                {/* Center: Search + Filter Popover */}
                <SearchFilterPopover />

                {/* Right Actions:
                    - Mobile (< lg): Bookmark (quick access since Bottom Bar has 5 slots) + Mailbox
                    - Desktop (lg+): Chat + Mailbox + Profile Avatar
                */}
                <div className="flex items-center gap-2 sm:gap-2.5 flex-shrink-0">
                    {(isVendor || isAdmin) && (
                        <Link
                            href={isVendor ? '/vendor/competitions' : '/admin/dashboard'}
                            className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-2 rounded-full bg-calo-lime text-calo-purple border border-calo-purple/25 hover:bg-calo-purple hover:text-calo-lime text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                            <span className="hidden sm:inline">Kembali ke Dashboard</span>
                            <span className="sm:hidden">Dashboard</span>
                        </Link>
                    )}

                    {!isVendor && (
                        <>
                            {/* Mobile-only Bookmark shortcut */}
                            <button
                                type="button"
                                onClick={() => dispatch({ type: 'SWITCH_VIEW', view: 'bookmark' })}
                                title="Bookmark Lomba"
                                aria-label={`Buka Bookmark (${badges.bookmarksCount} tersimpan)`}
                                className={`lg:hidden relative w-10 h-10 rounded-full flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple ${
                                    state.activeView === 'bookmark'
                                        ? 'bg-calo-lime text-calo-purple border-2 border-calo-purple'
                                        : 'bg-calo-purpleSoft hover:bg-calo-lime text-calo-purple'
                                }`}
                            >
                                <Bookmark
                                    className="w-5 h-5"
                                    fill={state.activeView === 'bookmark' ? 'currentColor' : 'none'}
                                    aria-hidden="true"
                                />
                                {badges.bookmarksCount > 0 && (
                                    <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-calo-purple text-calo-lime border-2 border-white text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                                        {badges.bookmarksCount}
                                    </span>
                                )}
                            </button>

                            {/* Desktop-only Chat shortcut */}
                            <button
                                type="button"
                                onClick={() => dispatch({ type: 'SWITCH_VIEW', view: 'pesan' })}
                                title="Pesan / Group Chat Tim"
                                aria-label="Buka Pesan"
                                className="hidden lg:flex relative w-10 h-10 rounded-full bg-calo-purpleSoft hover:bg-calo-lime text-calo-purple items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            >
                                <MessageCircleMore className="w-5 h-5" aria-hidden="true" />
                                {badges.unreadChatCount > 0 && (
                                    <span
                                        className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-calo-purple border-2 border-white"
                                        aria-hidden="true"
                                    />
                                )}
                            </button>

                            {/* Mailbox (Desktop & Mobile) */}
                            <button
                                type="button"
                                onClick={openMailbox}
                                title="Kotak Masuk & Permintaan Gabung Tim"
                                aria-label={`Buka Mailbox (${badges.mailboxCount} belum dibaca)`}
                                className="relative w-10 h-10 rounded-full bg-calo-purpleSoft hover:bg-calo-lime text-calo-purple flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            >
                                <Mail className="w-5 h-5" aria-hidden="true" />
                                {badges.mailboxCount > 0 && (
                                    <span className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-calo-lime text-calo-purple border-2 border-calo-purple text-[10px] font-extrabold flex items-center justify-center tabular-nums">
                                        {badges.mailboxCount}
                                    </span>
                                )}
                            </button>
                        </>
                    )}

                    {/* Desktop-only Profile Avatar */}
                    <button
                        type="button"
                        onClick={() => dispatch({ type: 'SWITCH_VIEW', view: 'profile' })}
                        title="Profile Saya"
                        aria-label="Buka Profile Saya"
                        className="hidden lg:flex w-10 h-10 rounded-full bg-calo-purple text-calo-lime border-2 border-calo-lime font-extrabold text-xs items-center justify-center hover:scale-105 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    >
                        {isVendor ? (auth?.user?.name?.slice(0, 2).toUpperCase() || 'VN') : currentUser.initials}
                    </button>
                </div>
            </header>

            <SearchFilterPopover showMobileChipsStrip />
        </div>
    );
}
