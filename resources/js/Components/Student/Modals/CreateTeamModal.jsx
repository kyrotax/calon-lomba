import { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import { DEFAULT_NEEDED_ROLE_OPTIONS } from '../../../data/student';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import PortalModal from '../Shared/PortalModal';

export default function CreateTeamModal({ modalProps, zIndexClass, isTopMost }) {
    const { dispatch, competitions, compById } = useStudentPortal();
    const lockedCompId = modalProps?.lockedCompId ? Number(modalProps.lockedCompId) : null;
    const isOpen = modalProps !== undefined;

    const [name, setName] = useState('');
    const [selectedCompId, setSelectedCompId] = useState(lockedCompId || competitions[0]?.id || 1);
    const activeComp = compById[lockedCompId || selectedCompId] || competitions[0];

    const [maxSlots, setMaxSlots] = useState(activeComp?.maxMembers || 4);
    const [isPublic, setIsPublic] = useState(true);
    const [roleOptions, setRoleOptions] = useState(DEFAULT_NEEDED_ROLE_OPTIONS);
    const [checkedRoles, setCheckedRoles] = useState(['Front End Dev', 'UI/UX Designer']);
    const [customRoleInput, setCustomRoleInput] = useState('');

    useEffect(() => {
        if (!isOpen) return;
        const comp = compById[lockedCompId || competitions[0]?.id];
        setName('');
        setSelectedCompId(comp?.id || 1);
        setMaxSlots(comp?.maxMembers || 4);
        setIsPublic(true);
        setRoleOptions(DEFAULT_NEEDED_ROLE_OPTIONS);
        setCheckedRoles(['Front End Dev', 'UI/UX Designer']);
        setCustomRoleInput('');
    }, [isOpen, lockedCompId]);

    useEffect(() => {
        if (!activeComp) return;
        setMaxSlots((prev) =>
            Math.max(Math.max(1, activeComp.minMembers), Math.min(activeComp.maxMembers, Number(prev) || activeComp.maxMembers)),
        );
    }, [activeComp?.id]);

    const close = () => dispatch({ type: 'CLOSE_MODAL', modalType: 'createTeam' });

    const toggleRole = (role) => {
        setCheckedRoles((prev) => (prev.includes(role) ? prev.filter((r) => r !== role) : [...prev, role]));
    };

    const handleAddCustomRole = () => {
        const val = customRoleInput.trim();
        if (!val) return;
        if (!roleOptions.includes(val)) {
            setRoleOptions((prev) => [...prev, val]);
        }
        if (!checkedRoles.includes(val)) {
            setCheckedRoles((prev) => [...prev, val]);
        }
        setCustomRoleInput('');
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        if (name.trim().length < 3) return;
        dispatch({
            type: 'CREATE_TEAM',
            payload: {
                name,
                compId: lockedCompId || selectedCompId,
                maxSlots,
                isPublic,
                neededRoles: checkedRoles,
                autoRegister: Boolean(lockedCompId),
            },
        });
    };

    return (
        <PortalModal
            open={isOpen}
            onClose={close}
            title="Buat Tim Baru"
            zIndexClass={zIndexClass}
            isTopMost={isTopMost}
            maxWidthClass="max-w-lg"
            shadowClass="shadow-[6px_6px_0_#6D28D0]"
        >
            <div>
                <h2 className="font-display text-3xl uppercase text-calo-purple mb-1 pr-10">BUAT TIM BARU</h2>
                <p className="text-xs font-semibold text-[#1E1038]/65 mb-5">
                    Buka lobby rekrutmen dan buat ruang group chat tim otomatis.
                </p>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="ct-name" className="block text-xs font-extrabold uppercase text-calo-purple mb-1.5">
                            Nama Tim
                        </label>
                        <input
                            id="ct-name"
                            name="team_name"
                            type="text"
                            required
                            minLength={3}
                            maxLength={60}
                            autoComplete="off"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="Contoh: Tim Inovasi Kampus…"
                            className="w-full px-4 py-2.5 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/25 focus:border-calo-purple text-xs font-bold text-[#1E1038] focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        />
                    </div>

                    <div>
                        <label htmlFor="ct-comp" className="block text-xs font-extrabold uppercase text-calo-purple mb-1.5">
                            Target Kompetisi / Lomba
                        </label>
                        {lockedCompId ? (
                            <div className="bg-calo-purpleSoft border-2 border-calo-purple/30 text-calo-purple font-extrabold rounded-2xl px-4 py-2.5 flex items-center justify-between gap-2 text-xs">
                                <span className="truncate">{activeComp?.title}</span>
                                <span className="bg-calo-lime text-calo-purple text-[10px] font-extrabold px-2.5 py-0.5 rounded-full flex items-center gap-1 flex-shrink-0">
                                    <Lock className="w-3 h-3" aria-hidden="true" />
                                    <span>Otomatis Terpilih</span>
                                </span>
                            </div>
                        ) : (
                            <select
                                id="ct-comp"
                                name="competition_id"
                                value={selectedCompId}
                                onChange={(e) => setSelectedCompId(Number(e.target.value))}
                                className="w-full px-4 py-2.5 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/25 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                            >
                                {competitions.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.title}
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                            <label htmlFor="ct-slots" className="block text-xs font-extrabold uppercase text-calo-purple mb-1.5">
                                Kapasitas Maksimal ({activeComp?.quota || '2–5 Anggota'})
                            </label>
                            <input
                                id="ct-slots"
                                name="max_slots"
                                type="number"
                                min={Math.max(1, activeComp?.minMembers || 1)}
                                max={activeComp?.maxMembers || 10}
                                value={maxSlots}
                                onChange={(e) => setMaxSlots(Number(e.target.value))}
                                className="w-full px-4 py-2.5 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/25 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple tabular-nums"
                            />
                        </div>

                        <label className="flex items-center justify-between p-3 rounded-2xl bg-calo-purpleSoft border-2 border-calo-purple/20 cursor-pointer mt-auto">
                            <div>
                                <div className="text-xs font-extrabold text-calo-purple">Open Public</div>
                                <div className="text-[10px] font-semibold text-[#1E1038]/65">Tampil di Lobby Cari Tim</div>
                            </div>
                            <input
                                name="is_public"
                                type="checkbox"
                                checked={isPublic}
                                onChange={(e) => setIsPublic(e.target.checked)}
                                className="w-5 h-5 accent-[#6D28D0]"
                            />
                        </label>
                    </div>

                    <div>
                        <div className="block text-xs font-extrabold uppercase text-calo-purple mb-1.5">
                            Role Anggota yang Dibutuhkan
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {roleOptions.map((role) => (
                                <label
                                    key={role}
                                    className="flex items-center gap-2 px-3 py-2 rounded-xl bg-calo-purpleSoft border border-calo-purple/20 cursor-pointer text-xs font-bold"
                                >
                                    <input
                                        type="checkbox"
                                        checked={checkedRoles.includes(role)}
                                        onChange={() => toggleRole(role)}
                                        className="accent-[#6D28D0]"
                                    />
                                    <span className="truncate">{role}</span>
                                </label>
                            ))}
                        </div>

                        <div className="flex gap-2 mt-2">
                            <label htmlFor="ct-custom-role" className="sr-only">
                                Tambah role spesifik lain
                            </label>
                            <input
                                id="ct-custom-role"
                                name="custom_role"
                                type="text"
                                autoComplete="off"
                                value={customRoleInput}
                                onChange={(e) => setCustomRoleInput(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddCustomRole();
                                    }
                                }}
                                placeholder="Tambah role spesifik lain…"
                                className="flex-1 min-w-0 px-4 py-2 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/20 text-xs font-bold focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                            />
                            <button
                                type="button"
                                onClick={handleAddCustomRole}
                                className="btn-calo-purple px-4 py-2 rounded-full text-xs font-extrabold flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                            >
                                + Role
                            </button>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn-calo-lime w-full py-3 rounded-full text-xs font-extrabold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    >
                        Buka Rekrutmen Tim
                    </button>
                </form>
            </div>
        </PortalModal>
    );
}
