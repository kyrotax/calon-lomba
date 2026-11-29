import { Head } from '@inertiajs/react';
import { StudentPortalProvider, useStudentPortal } from '../../hooks/useStudentPortal';
import StudentLayout from '../../Layouts/StudentLayout';
import ConfirmModal from '../../Components/Student/Shared/ConfirmModal';
import PortalDrawer from '../../Components/Student/Shared/PortalDrawer';
import BookmarkView from '../../Components/Student/Views/BookmarkView';
import CatalogView from '../../Components/Student/Views/CatalogView';
import ChatView from '../../Components/Student/Views/ChatView';
import CompetitionDetailView from '../../Components/Student/Views/CompetitionDetailView';
import LecturersView from '../../Components/Student/Views/LecturersView';
import ProfileView from '../../Components/Student/Views/ProfileView';
import VendorProfileView from '../../Components/Student/Views/VendorProfileView';
import TeamsView from '../../Components/Student/Views/TeamsView';
import CreateTeamModal from '../../Components/Student/Modals/CreateTeamModal';
import DocPreviewModal from '../../Components/Student/Modals/DocPreviewModal';
import EditProfileModal from '../../Components/Student/Modals/EditProfileModal';
import JoinCodeModal from '../../Components/Student/Modals/JoinCodeModal';
import JoinRoleModal from '../../Components/Student/Modals/JoinRoleModal';
import LecturerDetailModal from '../../Components/Student/Modals/LecturerDetailModal';
import MailboxModal from '../../Components/Student/Modals/MailboxModal';
import PublicProfileModal from '../../Components/Student/Modals/PublicProfileModal';
import RegisterTeamModal from '../../Components/Student/Modals/RegisterTeamModal';
import TeamDetailModal from '../../Components/Student/Modals/TeamDetailModal';

const MODAL_Z_CLASSES = ['z-50', 'z-[60]', 'z-[70]'];

function StudentPortalContent({ publicVendorProfile = null }) {
    const { state } = useStudentPortal();

    const renderView = () => {
        switch (state.activeView) {
            case 'detail':
                return <CompetitionDetailView />;
            case 'vendorProfile':
                return <VendorProfileView profile={publicVendorProfile} />;
            case 'team':
                return <TeamsView />;
            case 'bookmark':
                return <BookmarkView />;
            case 'pesan':
                return <ChatView />;
            case 'dosen':
                return <LecturersView />;
            case 'profile':
                return <ProfileView />;
            case 'catalog':
            default:
                return <CatalogView />;
        }
    };

    const getModalEntry = (type) => {
        const idx = state.modalStack.findIndex((m) => m.type === type);
        if (idx === -1) return null;
        return {
            props: state.modalStack[idx].props,
            zIndexClass: MODAL_Z_CLASSES[Math.min(idx, MODAL_Z_CLASSES.length - 1)],
            isTopMost: idx === state.modalStack.length - 1,
        };
    };

    const joinRole = getModalEntry('joinRole');
    const registerSelection = getModalEntry('registerSelection');
    const createTeam = getModalEntry('createTeam');
    const joinCode = getModalEntry('joinCode');
    const teamDetail = getModalEntry('teamDetail');
    const mailbox = getModalEntry('mailbox');
    const editProfile = getModalEntry('editProfile');
    const docPreview = getModalEntry('docPreview');
    const publicProfile = getModalEntry('publicProfile');
    const lecturerDetail = getModalEntry('lecturerDetail');

    return (
        <StudentLayout>
            {renderView()}

            <JoinRoleModal
                modalProps={joinRole?.props}
                zIndexClass={joinRole?.zIndexClass || 'z-50'}
                isTopMost={Boolean(joinRole?.isTopMost)}
            />
            <RegisterTeamModal
                modalProps={registerSelection?.props}
                zIndexClass={registerSelection?.zIndexClass || 'z-50'}
                isTopMost={Boolean(registerSelection?.isTopMost)}
            />
            <CreateTeamModal
                modalProps={createTeam?.props}
                zIndexClass={createTeam?.zIndexClass || 'z-50'}
                isTopMost={Boolean(createTeam?.isTopMost)}
            />
            <JoinCodeModal
                isOpen={Boolean(joinCode)}
                zIndexClass={joinCode?.zIndexClass || 'z-50'}
                isTopMost={Boolean(joinCode?.isTopMost)}
            />
            <TeamDetailModal
                modalProps={teamDetail?.props}
                zIndexClass={teamDetail?.zIndexClass || 'z-50'}
                isTopMost={Boolean(teamDetail?.isTopMost)}
            />
            <MailboxModal
                isOpen={Boolean(mailbox)}
                zIndexClass={mailbox?.zIndexClass || 'z-50'}
                isTopMost={Boolean(mailbox?.isTopMost)}
            />
            <EditProfileModal
                isOpen={Boolean(editProfile)}
                zIndexClass={editProfile?.zIndexClass || 'z-50'}
                isTopMost={Boolean(editProfile?.isTopMost)}
            />
            <DocPreviewModal
                modalProps={docPreview?.props}
                zIndexClass={docPreview?.zIndexClass || 'z-[60]'}
                isTopMost={Boolean(docPreview?.isTopMost)}
            />
            <PublicProfileModal
                modalProps={publicProfile?.props}
                zIndexClass={publicProfile?.zIndexClass || 'z-[60]'}
                isTopMost={Boolean(publicProfile?.isTopMost)}
            />
            <LecturerDetailModal
                modalProps={lecturerDetail?.props}
                zIndexClass={lecturerDetail?.zIndexClass || 'z-50'}
                isTopMost={Boolean(lecturerDetail?.isTopMost)}
            />

            <PortalDrawer />
            <ConfirmModal />
        </StudentLayout>
    );
}

export default function Portal({
    initialView = 'catalog',
    initialCompId = null,
    competitions = [],
    lecturers = [],
    bookmarkedIds = [],
    publicVendorProfile = null,
}) {
    return (
        <>
            <Head title="Portal Mahasiswa — CaLo" />
            <StudentPortalProvider
                initialView={initialView}
                initialCompId={initialCompId}
                competitions={competitions}
                lecturers={lecturers}
                bookmarkedIds={bookmarkedIds}
            >
                <StudentPortalContent publicVendorProfile={publicVendorProfile} />
            </StudentPortalProvider>
        </>
    );
}
