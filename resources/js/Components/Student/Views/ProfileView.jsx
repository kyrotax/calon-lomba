import { Link, usePage } from '@inertiajs/react';
import { Building2, CheckCircle2, Clock, ExternalLink, Globe, Mail, Phone, ShieldCheck } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import ProfileRenderer from '../Shared/ProfileRenderer';
import OnboardingWizard from './OnboardingWizard';

function VendorProfileCard({ user, vendorProfile }) {
    const orgName = vendorProfile?.organization_name || user?.name || 'Vendor';
    const initials = orgName
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((w) => w[0]?.toUpperCase())
        .join('') || 'VN';

    return (
        <div className="space-y-6">
            <div className="rounded-3xl bg-white border-2 border-calo-purple/15 overflow-hidden">
                <div className="h-28 sm:h-32 bg-calo-purple relative overflow-hidden" aria-hidden="true">
                    <div className="absolute -right-8 -top-8 w-36 h-36 rounded-full bg-calo-purpleDark" />
                    <div className="absolute right-24 top-8 w-10 h-10 rounded-2xl bg-calo-lime rotate-12" />
                    <div className="absolute left-40 bottom-4 w-5 h-5 rounded-full bg-calo-lime" />
                </div>

                <div className="px-5 sm:px-8 pb-6 sm:pb-7">
                    <div className="flex items-end justify-between gap-4">
                        <div className="-mt-12 relative z-10 w-24 h-24 rounded-full bg-calo-lime text-calo-purple border-4 border-white font-display text-3xl flex items-center justify-center shadow-sm flex-shrink-0 overflow-hidden">
                            {vendorProfile?.logo_url ? (
                                <img
                                    src={vendorProfile.logo_url}
                                    alt={orgName}
                                    className="w-full h-full object-cover"
                                />
                            ) : (
                                initials
                            )}
                        </div>
                        <div className="pt-4 flex flex-wrap items-center gap-2">
                            <Link
                                href="/vendor/profile"
                                className="btn-calo-lime px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            >
                                <span>Edit Profil di Dashboard</span>
                                <ExternalLink className="w-3.5 h-3.5" aria-hidden="true" />
                            </Link>
                        </div>
                    </div>

                    <div className="mt-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1.5 min-w-0">
                            <h1 className="font-condensed font-extrabold text-3xl sm:text-4xl text-[#1E1038] leading-none">
                                {orgName}
                            </h1>
                            <p className="text-xs sm:text-sm font-bold text-calo-purple flex items-center gap-1.5">
                                <Building2 className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                                <span>{vendorProfile?.organization_type || 'Penyelenggara Lomba'}</span>
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold ${
                                    vendorProfile?.is_profile_complete
                                        ? 'bg-emerald-100 text-emerald-800'
                                        : 'bg-amber-100 text-amber-800'
                                }`}
                            >
                                {vendorProfile?.is_profile_complete ? (
                                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                                ) : (
                                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                                )}
                                <span>{vendorProfile?.is_profile_complete ? 'Profil Lengkap' : 'Profil Belum Lengkap'}</span>
                            </span>

                            <span
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-extrabold ${
                                    vendorProfile?.is_verified
                                        ? 'bg-calo-purpleSoft text-calo-purple'
                                        : 'bg-slate-100 text-slate-600'
                                }`}
                            >
                                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                <span>{vendorProfile?.is_verified ? 'OTP Terverifikasi' : 'Belum Verifikasi OTP'}</span>
                            </span>
                        </div>
                    </div>

                    {vendorProfile?.description && (
                        <p className="mt-5 text-sm text-slate-700 leading-relaxed whitespace-pre-line">
                            {vendorProfile.description}
                        </p>
                    )}

                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div className="p-3.5 rounded-2xl bg-calo-purpleSoft/60 border border-calo-purple/15 flex items-center gap-3">
                            <Mail className="w-4 h-4 text-calo-purple flex-shrink-0" aria-hidden="true" />
                            <div className="min-w-0">
                                <p className="text-[10px] font-extrabold uppercase tracking-wider text-calo-purple">Email Kontak</p>
                                <p className="text-xs font-bold text-[#1E1038] truncate">
                                    {vendorProfile?.contact_email || user?.email || '-'}
                                </p>
                            </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-calo-purpleSoft/60 border border-calo-purple/15 flex items-center gap-3">
                            <Phone className="w-4 h-4 text-calo-purple flex-shrink-0" aria-hidden="true" />
                            <div className="min-w-0">
                                <p className="text-[10px] font-extrabold uppercase tracking-wider text-calo-purple">Telepon Kontak</p>
                                <p className="text-xs font-bold text-[#1E1038] truncate">
                                    {vendorProfile?.contact_phone || '-'}
                                </p>
                            </div>
                        </div>

                        <div className="p-3.5 rounded-2xl bg-calo-purpleSoft/60 border border-calo-purple/15 flex items-center gap-3">
                            <Globe className="w-4 h-4 text-calo-purple flex-shrink-0" aria-hidden="true" />
                            <div className="min-w-0">
                                <p className="text-[10px] font-extrabold uppercase tracking-wider text-calo-purple">Website</p>
                                {vendorProfile?.website_url ? (
                                    <a
                                        href={vendorProfile.website_url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs font-bold text-calo-purple hover:underline truncate block"
                                    >
                                        {vendorProfile.website_url}
                                    </a>
                                ) : (
                                    <p className="text-xs font-bold text-[#1E1038]">-</p>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default function ProfileView() {
    const { state, currentUser } = useStudentPortal();
    const { auth, vendorProfile, studentProfile } = usePage().props;
    const isVendor = auth?.user?.role === 'vendor';
    const isStudent = auth?.user?.role === 'student' && Boolean(studentProfile);

    const resolvedUser = isStudent
        ? {
              ...currentUser,
              name: studentProfile.name || currentUser.name,
              nim: studentProfile.nim || currentUser.nim,
              prodi: studentProfile.prodi || currentUser.prodi,
              faculty: studentProfile.fakultas || currentUser.faculty,
              bio: studentProfile.bio ?? '',
              skills: Array.isArray(studentProfile.skills) ? studentProfile.skills : [],
              links: Array.isArray(studentProfile.portfolio_links)
                  ? studentProfile.portfolio_links.map((url) => ({
                        label: url.replace(/^https?:\/\//, ''),
                        url,
                    }))
                  : [],
          }
        : currentUser;

    if (isVendor) {
        return (
            <section className="max-w-[960px] mx-auto space-y-6" aria-label="Profil Vendor">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="text-xs font-extrabold uppercase tracking-wider text-calo-purple">
                        Profil Vendor
                    </span>
                </div>

                <VendorProfileCard user={auth.user} vendorProfile={vendorProfile} />
            </section>
        );
    }

    const showProfile = isStudent || state.isOnboarded;

    return (
        <section className="max-w-[960px] mx-auto space-y-6" aria-label="Profil Mahasiswa">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-xs font-extrabold uppercase tracking-wider text-calo-purple">
                    {showProfile ? 'Profile Mahasiswa' : 'Onboarding Mahasiswa Baru'}
                </span>
            </div>

            {showProfile ? <ProfileRenderer user={resolvedUser} isOwnProfile /> : <OnboardingWizard />}
        </section>
    );
}
