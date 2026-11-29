import { GraduationCap } from 'lucide-react';

export default function AdvisorBadge({ requiresAdvisor }) {
    return (
        <span
            title={requiresAdvisor ? 'Dengan Dosen Pembimbing' : 'Tanpa Dosen Pembimbing'}
            className={`inline-flex items-center gap-1.5 text-xs font-extrabold ${
                requiresAdvisor ? 'text-calo-purple' : 'text-[#1E1038]/55'
            }`}
        >
            <span
                className={`w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 ${
                    requiresAdvisor
                        ? 'bg-calo-lime text-calo-purple border border-calo-purple'
                        : 'bg-calo-purpleSoft text-[#1E1038]/45'
                }`}
            >
                <GraduationCap className="w-3.5 h-3.5" aria-hidden="true" />
            </span>
            <span>{requiresAdvisor ? 'Dengan Dosen' : 'Tanpa Dosen'}</span>
        </span>
    );
}
