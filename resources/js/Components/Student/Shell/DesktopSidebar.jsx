import { Link, router, usePage } from '@inertiajs/react';
import {
    Bookmark,
    GraduationCap,
    LayoutDashboard,
    MessageCircleMore,
    PanelLeftClose,
    PanelLeftOpen,
    Trophy,
    User,
    Users,
} from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';

export default function DesktopSidebar() {
    const { state, dispatch, badges } = useStudentPortal();
    const { auth } = usePage().props;
    const isAuthenticated = Boolean(auth?.user);
    const role = auth?.user?.role;
    const isVendor = role === 'vendor';
    const isAdmin = role === 'admin';

    const handleLogout = () => {
        if (!isAuthenticated) {
            router.visit('/login');
            return;
        }
        router.post('/logout');
    };
    const activeTarget = state.activeView === 'detail' ? 'catalog' : state.activeView;

    const allNavItems = [
        { id: 'catalog', label: 'Katalog Lomba', icon: Trophy, badge: 0 },
        { id: 'team', label: 'Tim', icon: Users, badge: badges.teamsCount },
        { id: 'bookmark', label: 'Bookmark', icon: Bookmark, badge: badges.bookmarksCount },
        { id: 'pesan', label: 'Pesan', icon: MessageCircleMore, badge: badges.unreadChatCount },
        { id: 'dosen', label: 'Dosen', icon: GraduationCap, badge: 0 },
        { id: 'profile', label: isVendor ? 'Profil' : 'Profile', icon: User, badge: 0 },
    ];

    const navItems = isVendor
        ? allNavItems.filter((item) => item.id === 'catalog' || item.id === 'profile')
        : allNavItems;

    if (state.isSidebarCollapsed) {
        return (
            <button
                type="button"
                onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR', collapsed: false })}
                title="Tampilkan Sidebar"
                aria-label="Tampilkan Sidebar"
                className="hidden lg:flex sticky top-[84px] mt-4 mr-2 z-30 w-10 h-10 rounded-full bg-calo-purple text-calo-lime border-2 border-calo-purple shadow-[3px_3px_0_#3E1282] hover:bg-calo-purpleDark flex-shrink-0 items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
            >
                <PanelLeftOpen className="w-4 h-4" aria-hidden="true" />
            </button>
        );
    }

    return (
        <div className="hidden lg:block relative sticky top-[72px] flex-shrink-0 my-3 mr-2">
            <button
                type="button"
                onClick={() => dispatch({ type: 'TOGGLE_SIDEBAR', collapsed: true })}
                title="Sembunyikan Sidebar"
                aria-label="Sembunyikan Sidebar"
                className="absolute -right-3.5 top-6 z-30 w-8 h-8 rounded-full bg-white border-2 border-calo-purple text-calo-purple hover:bg-calo-lime shadow-sm flex items-center justify-center transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
            >
                <PanelLeftClose className="w-4 h-4" aria-hidden="true" />
            </button>

            <aside
                className="student-portal-scroll w-[248px] h-[calc(100vh-5.5rem)] rounded-3xl bg-calo-purple text-white overflow-y-auto px-3.5 py-5 flex flex-col justify-between shadow-[0_6px_20px_rgba(109,40,208,0.16)]"
                aria-label="Sidebar Portal Mahasiswa"
            >
                <div className="space-y-4">
                    <div className="px-3 pb-3 border-b border-white/15">
                        <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-calo-lime">Menu Utama</p>
                        <p className="text-xs font-bold text-white/80 mt-0.5">Portal Mahasiswa CaLo</p>
                    </div>

                    <nav className="space-y-1.5" aria-label="Navigasi Utama">
                        {navItems.map((item) => {
                            const Icon = item.icon;
                            const isActive = activeTarget === item.id;
                            return (
                                <button
                                    key={item.id}
                                    type="button"
                                    onClick={() => dispatch({ type: 'SWITCH_VIEW', view: item.id })}
                                    aria-current={isActive ? 'page' : undefined}
                                    className={`w-full flex items-center justify-between px-4 py-2.5 rounded-2xl text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime ${
                                        isActive
                                            ? 'font-extrabold bg-[#4C1D95] text-[#B8F818]'
                                            : 'font-semibold text-white/90 hover:bg-white/10 hover:text-white'
                                    }`}
                                >
                                    <span className="flex items-center gap-3">
                                        <Icon
                                            className="w-5 h-5 flex-shrink-0 text-calo-lime"
                                            fill={isActive ? 'currentColor' : 'none'}
                                            aria-hidden="true"
                                        />
                                        <span>{item.label}</span>
                                    </span>
                                    {item.badge > 0 && (
                                        <span className="px-2 py-0.5 rounded-full bg-calo-lime text-calo-purple text-[11px] font-extrabold tabular-nums">
                                            {item.badge}
                                        </span>
                                    )}
                                </button>
                            );
                        })}
                    </nav>
                </div>

                <div className="pt-4 mt-5 border-t border-white/15 space-y-2.5">
                    {(isVendor || isAdmin) && (
                        <Link
                            href={isVendor ? '/vendor/competitions' : '/admin/dashboard'}
                            className="w-full py-2.5 px-4 rounded-full bg-calo-lime text-calo-purple hover:bg-white font-extrabold text-xs uppercase tracking-wider transition-colors flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        >
                            <LayoutDashboard className="w-4 h-4" aria-hidden="true" />
                            <span>Kembali ke Dashboard</span>
                        </Link>
                    )}
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full py-2.5 rounded-full bg-calo-purpleDark border-2 border-calo-lime text-calo-lime hover:bg-calo-lime hover:text-calo-purple font-extrabold text-xs uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    >
                        Keluar
                    </button>
                </div>
            </aside>
        </div>
    );
}
