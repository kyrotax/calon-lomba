import { useEffect, useState } from 'react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import PortalModal from '../Shared/PortalModal';

export default function JoinRoleModal({ modalProps, zIndexClass, isTopMost }) {
    const { dispatch, teamById } = useStudentPortal();
    const team = modalProps?.teamId ? teamById[Number(modalProps.teamId)] : null;
    const roles = team?.neededRoles?.length ? team.neededRoles : ['Anggota'];

    const [selectedRole, setSelectedRole] = useState(roles[0]);
    const [note, setNote] = useState('');

    useEffect(() => {
        if (!team) return;
        const preferred = modalProps?.preferredRole;
        setSelectedRole(preferred && roles.includes(preferred) ? preferred : roles[0]);
        setNote('');
    }, [team?.id, modalProps?.preferredRole]);

    const close = () => dispatch({ type: 'CLOSE_MODAL', modalType: 'joinRole' });

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!team) return;
        dispatch({ type: 'SUBMIT_JOIN_REQUEST', teamId: team.id, role: selectedRole, note });
    };

    return (
        <PortalModal
            open={Boolean(team)}
            onClose={close}
            title="Pilih Role Gabung"
            zIndexClass={zIndexClass}
            isTopMost={isTopMost}
            maxWidthClass="max-w-md"
            shadowClass="shadow-[6px_6px_0_#B8F818]"
        >
            {team && (
                <div>
                    <h2 className="font-display text-3xl uppercase text-calo-purple mb-1 pr-10">
                        PILIH ROLE GABUNG
                    </h2>
                    <p className="text-xs font-bold text-[#1E1038]/70 mb-4">
                        Pilih salah satu role kosong di tim {team.name}:
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div className="space-y-2">
                            {roles.map((role) => (
                                <label
                                    key={role}
                                    className="flex items-center justify-between px-4 py-3 rounded-2xl bg-calo-purpleSoft border-2 border-calo-purple/20 hover:border-calo-purple cursor-pointer transition-colors"
                                >
                                    <span className="text-xs font-extrabold text-calo-purple">{role}</span>
                                    <input
                                        type="radio"
                                        name="apply_role_radio"
                                        value={role}
                                        checked={selectedRole === role}
                                        onChange={() => setSelectedRole(role)}
                                        className="w-4 h-4 accent-[#6D28D0]"
                                    />
                                </label>
                            ))}
                        </div>

                        <div>
                            <label
                                htmlFor="joinRoleNote"
                                className="block text-[11px] font-extrabold uppercase text-calo-purple mb-1"
                            >
                                Catatan Singkat ke Ketua (Opsional)
                            </label>
                            <input
                                id="joinRoleNote"
                                name="join_role_note"
                                type="text"
                                autoComplete="off"
                                value={note}
                                onChange={(e) => setNote(e.target.value)}
                                placeholder="Contoh: Siap bantu desain deck & riset…"
                                className="w-full px-4 py-2.5 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/25 focus:border-calo-purple text-xs font-bold text-[#1E1038] focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn-calo-lime w-full py-3 rounded-full text-xs font-extrabold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            Ajukan sebagai {selectedRole}
                        </button>
                    </form>
                </div>
            )}
        </PortalModal>
    );
}
