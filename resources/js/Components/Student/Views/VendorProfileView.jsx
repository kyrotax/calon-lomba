import { Link } from '@inertiajs/react';
import {
    ArrowLeft,
    BadgeCheck,
    Building2,
    Clock,
    ExternalLink,
    Globe,
    Mail,
    Phone,
    Trophy,
} from 'lucide-react';

function getInitials(name = '') {
    const words = String(name).trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return 'VN';
    return words
        .slice(0, 2)
        .map((w) => w[0].toUpperCase())
        .join('');
}

function normalizeWebsiteUrl(url) {
    if (!url) return null;
    const trimmed = String(url).trim();
    if (!trimmed) return null;
    if (/^https?:\/\//i.test(trimmed)) return trimmed;
    return `https://${trimmed}`;
}

export default function VendorProfileView({ profile }) {
    if (!profile) {
        return (
            <div className="bg-white rounded-3xl border border-calo-purple/10 p-10 text-center space-y-4">
                <p className="text-sm font-bold text-calo-purple">Profil penyelenggara tidak ditemukan.</p>
                <Link
                    href="/student"
                    className="btn-calo-purple px-5 py-2.5 rounded-full text-xs font-extrabold uppercase tracking-wider inline-flex items-center gap-2"
                >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Kembali ke Katalog</span>
                </Link>
            </div>
        );
    }

    const websiteHref = normalizeWebsiteUrl(profile.website_url);
    const competitions = Array.isArray(profile.competitions) ? profile.competitions : [];
    const initials = getInitials(profile.organization_name);

    return (
        <div className="space-y-6">
            <div className="sticky top-16 z-30 -mx-4 sm:-mx-8 lg:-mx-10 -mt-5 sm:-mt-6 px-4 sm:px-8 lg:px-10 py-3 bg-white/95 backdrop-blur-xs border-b border-calo-purple/10">
                <Link
                    href="/student"
                    className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-calo-lime text-calo-purple border-2 border-calo-purple text-xs font-extrabold uppercase tracking-wider hover:bg-calo-purple hover:text-calo-lime transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Kembali ke Katalog</span>
                </Link>
            </div>

            <div className="bg-white rounded-3xl border border-calo-purple/10 p-6 sm:p-8 space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                    {profile.logo_url ? (
                        <img
                            src={profile.logo_url}
                            alt={`Logo ${profile.organization_name}`}
                            className="w-20 h-20 rounded-2xl object-cover border-2 border-calo-purple/15 flex-shrink-0 bg-calo-purpleSoft"
                        />
                    ) : (
                        <div className="w-20 h-20 rounded-2xl bg-calo-purple text-calo-lime font-display text-2xl flex items-center justify-center flex-shrink-0">
                            {initials}
                        </div>
                    )}

                    <div className="space-y-2 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                            {profile.organization_type && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-calo-purpleSoft text-calo-purple font-extrabold text-[11px] uppercase tracking-wider">
                                    <Building2 className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>{profile.organization_type}</span>
                                </span>
                            )}
                            {profile.is_verified && (
                                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-calo-lime text-calo-purple font-extrabold text-[11px] uppercase tracking-wider">
                                    <BadgeCheck className="w-3.5 h-3.5" aria-hidden="true" />
                                    <span>Terverifikasi</span>
                                </span>
                            )}
                        </div>
                        <h1 className="font-display text-2xl sm:text-3xl uppercase text-calo-purple leading-tight">
                            {profile.organization_name}
                        </h1>
                    </div>
                </div>

                {profile.description && (
                    <div className="text-sm text-[#1E1038]/85 leading-relaxed whitespace-pre-line">
                        {profile.description}
                    </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-4 border-t border-calo-purple/10">
                    {websiteHref && (
                        <a
                            href={websiteHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-calo-purpleSoft/60 hover:bg-calo-purpleSoft text-calo-purple transition-colors"
                        >
                            <Globe className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                                <div className="text-[10px] font-extrabold uppercase tracking-wider text-calo-purple/60">
                                    Website
                                </div>
                                <div className="text-xs font-bold truncate">{profile.website_url}</div>
                            </div>
                            <ExternalLink className="w-3.5 h-3.5 flex-shrink-0 opacity-70" aria-hidden="true" />
                        </a>
                    )}

                    {profile.contact_email && (
                        <a
                            href={`mailto:${profile.contact_email}`}
                            className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-calo-purpleSoft/60 hover:bg-calo-purpleSoft text-calo-purple transition-colors"
                        >
                            <Mail className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                                <div className="text-[10px] font-extrabold uppercase tracking-wider text-calo-purple/60">
                                    Email Kontak
                                </div>
                                <div className="text-xs font-bold truncate">{profile.contact_email}</div>
                            </div>
                        </a>
                    )}

                    {profile.contact_phone && (
                        <a
                            href={`tel:${profile.contact_phone}`}
                            className="flex items-center gap-2.5 p-3.5 rounded-2xl bg-calo-purpleSoft/60 hover:bg-calo-purpleSoft text-calo-purple transition-colors"
                        >
                            <Phone className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                            <div className="min-w-0 flex-1">
                                <div className="text-[10px] font-extrabold uppercase tracking-wider text-calo-purple/60">
                                    Kontak PIC
                                </div>
                                <div className="text-xs font-bold truncate">{profile.contact_phone}</div>
                            </div>
                        </a>
                    )}
                </div>
            </div>

            <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                    <h2 className="font-condensed font-extrabold text-2xl uppercase text-calo-purple flex items-center gap-2">
                        <Trophy className="w-5 h-5" aria-hidden="true" />
                        <span>Lomba Aktif ({competitions.length})</span>
                    </h2>
                </div>

                {competitions.length === 0 ? (
                    <div className="bg-white rounded-3xl border border-calo-purple/10 p-8 text-center text-xs font-bold text-[#1E1038]/60">
                        Belum ada lomba aktif dari penyelenggara ini saat ini.
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {competitions.map((comp) => (
                            <Link
                                key={comp.id}
                                href={`/student/lomba/${comp.id}`}
                                className="group bg-white rounded-2xl border border-calo-purple/10 p-4 flex items-center gap-4 hover:border-calo-purple/35 hover:shadow-md transition-all"
                            >
                                <img
                                    src={comp.poster_url || '/images/placeholder-poster.png'}
                                    alt={`Poster ${comp.title}`}
                                    className="w-16 h-20 rounded-xl object-cover bg-calo-purpleSoft flex-shrink-0"
                                />
                                <div className="min-w-0 flex-1 space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className="px-2.5 py-0.5 rounded-full bg-calo-purpleSoft text-calo-purple font-extrabold text-[10px]">
                                            {comp.category || 'Lainnya'}
                                        </span>
                                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-calo-lime text-calo-purple font-extrabold text-[10px] tabular-nums">
                                            <Clock className="w-3 h-3" aria-hidden="true" />
                                            <span>{comp.days_left} hari lagi</span>
                                        </span>
                                    </div>
                                    <h3 className="font-extrabold text-sm text-calo-purple group-hover:underline line-clamp-2">
                                        {comp.title}
                                    </h3>
                                    {comp.deadline_wib && (
                                        <p className="text-[11px] font-semibold text-[#1E1038]/60">
                                            Deadline: {comp.deadline_wib}
                                        </p>
                                    )}
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
