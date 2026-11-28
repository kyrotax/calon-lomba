import { useStudentPortal } from '../../../hooks/useStudentPortal';
import ProfileRenderer from '../Shared/ProfileRenderer';
import OnboardingWizard from './OnboardingWizard';

export default function ProfileView() {
    const { state, dispatch, currentUser } = useStudentPortal();

    return (
        <section className="max-w-[960px] mx-auto space-y-6" aria-label="Profil Mahasiswa">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-calo-purple">
                    {state.isOnboarded ? 'Profile Mahasiswa' : 'Onboarding Mahasiswa Baru'}
                </span>
                <button
                    type="button"
                    onClick={() => dispatch({ type: 'TOGGLE_ONBOARDED_DEMO' })}
                    className="px-4 py-2 rounded-full bg-calo-purpleSoft hover:bg-calo-lime text-calo-purple border border-calo-purple/25 text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                >
                    {state.isOnboarded ? 'Simulasi Onboarding Wizard' : 'Lihat Profile Lengkap'}
                </button>
            </div>

            {state.isOnboarded ? <ProfileRenderer user={currentUser} isOwnProfile /> : <OnboardingWizard />}
        </section>
    );
}
