import { usePage } from '@inertiajs/react';
import { Bookmark, Users } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import AdvisorBadge from './AdvisorBadge';

export default function CompetitionMetaBar({ comp }) {
    const { state, dispatch } = useStudentPortal();
    const { auth } = usePage().props;
    const isVendor = auth?.user?.role === 'vendor';
    const isBookmarked = state.bookmarks.includes(comp.id);

    return (
        <div className="flex flex-wrap items-center gap-3 sm:gap-4 pt-1">
            <span
                title={`Kuota Tim: ${comp.quota}`}
                className="inline-flex items-center gap-1.5 text-calo-purple text-xs font-extrabold"
            >
                <Users className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                <span>{comp.quota}</span>
            </span>

            <AdvisorBadge requiresAdvisor={comp.requiresAdvisor} />

            {!isVendor && (
                <button
                    type="button"
                    onClick={() => dispatch({ type: 'TOGGLE_BOOKMARK', compId: comp.id })}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-extrabold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple ${
                        isBookmarked
                            ? 'bg-calo-lime text-calo-purple border border-calo-purple'
                            : 'bg-calo-purpleSoft text-calo-purple hover:bg-calo-lime'
                    }`}
                >
                    <Bookmark
                        className="w-3.5 h-3.5"
                        fill={isBookmarked ? 'currentColor' : 'none'}
                        aria-hidden="true"
                    />
                    <span>{isBookmarked ? 'Tersimpan' : 'Simpan'}</span>
                </button>
            )}
        </div>
    );
}
