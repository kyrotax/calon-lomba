import { useStudentPortal } from '../hooks/useStudentPortal';
import DesktopSidebar from '../Components/Student/Shell/DesktopSidebar';
import MobileBottomBar from '../Components/Student/Shell/MobileBottomBar';
import PortalToast from '../Components/Student/Shell/PortalToast';
import TopHeader from '../Components/Student/Shell/TopHeader';

export default function StudentLayout({ children }) {
    const { state } = useStudentPortal();
    const isMobileChatThread = state.activeView === 'pesan' && state.mobileChatThreadOpen;

    return (
        <div className="min-h-screen bg-white text-[#1E1038] antialiased selection:bg-calo-lime selection:text-calo-purple">
            <TopHeader />

            <div className="w-full flex items-start min-h-[calc(100vh-4rem)] lg:px-5">
                <DesktopSidebar />

                <main
                    className={
                        isMobileChatThread
                            ? 'flex-1 min-w-0 bg-white md:px-6 lg:px-10 md:py-6'
                            : 'flex-1 min-w-0 bg-white px-4 sm:px-8 lg:px-10 py-5 sm:py-6 pb-28 lg:pb-8'
                    }
                >
                    {children}
                </main>
            </div>

            <MobileBottomBar />
            <PortalToast />
        </div>
    );
}
