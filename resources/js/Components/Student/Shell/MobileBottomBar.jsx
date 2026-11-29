import { usePage } from '@inertiajs/react';
import { AnimatePresence, LayoutGroup, motion } from 'motion/react';
import { GraduationCap, MessageCircleMore, Trophy, User, Users } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';

export default function MobileBottomBar() {
    const { state, dispatch, badges } = useStudentPortal();
    const { auth } = usePage().props;
    const isVendor = auth?.user?.role === 'vendor';

    // Hide bottom bar while inside active mobile chat thread so WhatsApp composer sits cleanly at bottom
    if (state.activeView === 'pesan' && state.mobileChatThreadOpen) {
        return null;
    }

    const activeTarget = state.activeView === 'detail' ? 'catalog' : state.activeView;

    const allSlots = [
        { id: 'catalog', label: isVendor ? 'Katalog Lomba' : 'Lomba', icon: Trophy, badge: 0 },
        { id: 'team', label: 'Tim', icon: Users, badge: badges.teamsCount },
        { id: 'pesan', label: 'Pesan', icon: MessageCircleMore, badge: badges.unreadChatCount },
        { id: 'dosen', label: 'Dosen', icon: GraduationCap, badge: 0 },
        { id: 'profile', label: 'Profil', icon: User, badge: 0 },
    ];

    const slots = isVendor
        ? allSlots.filter((slot) => slot.id === 'catalog' || slot.id === 'profile')
        : allSlots;

    return (
        <nav
            aria-label="Navigasi Mobile"
            className="lg:hidden fixed bottom-3 inset-x-0 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)] pointer-events-none"
        >
            <LayoutGroup id="student-mobile-nav">
                <div className="pointer-events-auto w-full max-w-[390px] rounded-full bg-[#6D28D0] border-2 border-[#3E1282] shadow-[0_5px_0_#3E1282] p-1.5 flex items-center justify-between gap-1">
                    {slots.map((slot) => {
                        const Icon = slot.icon;
                        const isActive = activeTarget === slot.id;

                        return (
                            <motion.button
                                key={slot.id}
                                layout
                                type="button"
                                whileTap={{ scale: 0.92 }}
                                transition={{ type: 'spring', stiffness: 480, damping: 34 }}
                                onClick={() => dispatch({ type: 'SWITCH_VIEW', view: slot.id })}
                                aria-label={slot.label}
                                aria-current={isActive ? 'page' : undefined}
                                className={`relative min-h-[44px] rounded-full flex items-center justify-center transition-colors touch-manipulation focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B8F818] ${
                                    isActive
                                        ? 'px-3.5 py-2 text-[#3E1282] font-extrabold text-xs'
                                        : 'min-w-[44px] px-2.5 py-2 text-[#F5F3FF] hover:text-[#B8F818]'
                                }`}
                            >
                                {isActive && (
                                    <motion.span
                                        layoutId="studentMobileNavPill"
                                        transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                                        className="absolute inset-0 rounded-full bg-[#B8F818]"
                                        aria-hidden="true"
                                    />
                                )}

                                <span className="relative z-10 inline-flex items-center gap-1.5">
                                    <motion.span
                                        animate={{
                                            scale: isActive ? 1.08 : 1,
                                            rotate: isActive ? [0, -10, 0] : 0,
                                        }}
                                        transition={{ duration: 0.32, ease: 'easeOut' }}
                                        className="inline-flex items-center justify-center"
                                    >
                                        <Icon
                                            className="w-5 h-5 flex-shrink-0"
                                            fill={isActive ? 'currentColor' : 'none'}
                                            strokeWidth={2.2}
                                            aria-hidden="true"
                                        />
                                    </motion.span>

                                    <AnimatePresence mode="popLayout" initial={false}>
                                        {isActive && (
                                            <motion.span
                                                key={`${slot.id}-label`}
                                                initial={{ opacity: 0, width: 0, x: -4 }}
                                                animate={{ opacity: 1, width: 'auto', x: 0 }}
                                                exit={{ opacity: 0, width: 0, x: 4 }}
                                                transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                                                className="tracking-tight whitespace-nowrap overflow-hidden inline-block"
                                            >
                                                {slot.label}
                                            </motion.span>
                                        )}
                                    </AnimatePresence>
                                </span>

                                {!isActive && slot.badge > 0 && (
                                    <span
                                        className="absolute top-1.5 right-1.5 z-20 min-w-[16px] h-4 px-1 rounded-full bg-[#B8F818] text-[#3E1282] border border-[#3E1282] text-[9px] font-extrabold flex items-center justify-center tabular-nums"
                                        aria-hidden="true"
                                    >
                                        {slot.badge}
                                    </span>
                                )}
                            </motion.button>
                        );
                    })}
                </div>
            </LayoutGroup>
        </nav>
    );
}
