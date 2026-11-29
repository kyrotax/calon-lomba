import { useStudentPortal } from '../../../hooks/useStudentPortal';
import PortalModal from '../Shared/PortalModal';
import ProfileRenderer from '../Shared/ProfileRenderer';

export default function PublicProfileModal({ modalProps, zIndexClass, isTopMost }) {
    const { dispatch, students } = useStudentPortal();
    const user = modalProps?.userId ? students[modalProps.userId] : null;
    const close = () => dispatch({ type: 'CLOSE_MODAL', modalType: 'publicProfile' });

    return (
        <PortalModal
            open={Boolean(user)}
            onClose={close}
            title={user ? `Profil ${user.name}` : 'Profil Mahasiswa'}
            zIndexClass={zIndexClass}
            isTopMost={isTopMost}
            maxWidthClass="max-w-4xl"
            shadowClass="shadow-[6px_6px_0_#B8F818]"
            stickyClose
        >
            {user && <ProfileRenderer user={user} isOwnProfile={false} />}
        </PortalModal>
    );
}
