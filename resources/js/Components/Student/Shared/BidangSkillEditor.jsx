import { useState } from 'react';
import { X } from 'lucide-react';
import {
    BIDANG_LIST,
    BIDANG_SUGGEST_MAP,
    EXISTING_ROLES_POOL,
    EXISTING_SKILLS_POOL,
} from '../../../data/student';
import { useStudentPortal } from '../../../hooks/useStudentPortal';

export default function BidangSkillEditor({
    prefix,
    bidangs,
    setBidangs,
    roles,
    setRoles,
    skills,
    setSkills,
    bidangLabel = 'Bidang Utama',
    roleLabel = 'Peran Spesialis (Role)',
    skillLabel = 'Keahlian (Skill)',
    suggestTitle = 'Saran Cepat Berdasarkan Bidang',
}) {
    const { showToast } = useStudentPortal();
    const [roleInput, setRoleInput] = useState('');
    const [skillInput, setSkillInput] = useState('');
    const [roleOpen, setRoleOpen] = useState(false);
    const [skillOpen, setSkillOpen] = useState(false);

    const toggleBidang = (val) => {
        setBidangs((prev) => (prev.includes(val) ? prev.filter((b) => b !== val) : [...prev, val]));
    };

    const addValue = (kind, raw) => {
        const val = raw.trim().toUpperCase();
        if (!val) return;
        const list = kind === 'role' ? roles : skills;
        const setList = kind === 'role' ? setRoles : setSkills;
        if (list.length >= 10) {
            showToast(`Maksimal 10 ${kind}!`);
            return;
        }
        if (list.includes(val)) {
            showToast(`${kind === 'role' ? 'Role' : 'Skill'} sudah ada.`);
            return;
        }
        setList([...list, val]);
        if (kind === 'role') {
            setRoleInput('');
            setRoleOpen(false);
        } else {
            setSkillInput('');
            setSkillOpen(false);
        }
    };

    const applySuggestion = (role, skill) => {
        if (role && !roles.includes(role) && roles.length < 10) {
            setRoles((prev) => [...prev, role]);
        }
        if (skill && !skills.includes(skill) && skills.length < 10) {
            setSkills((prev) => [...prev, skill]);
        }
    };

    const roleMatches = roleInput.trim()
        ? EXISTING_ROLES_POOL.filter((x) => x.includes(roleInput.trim().toUpperCase()) && !roles.includes(x))
        : [];
    const skillMatches = skillInput.trim()
        ? EXISTING_SKILLS_POOL.filter((x) => x.includes(skillInput.trim().toUpperCase()) && !skills.includes(x))
        : [];

    return (
        <div className="space-y-4">
            {/* 10 Pilihan Bidang */}
            <div className="space-y-2">
                <div className="block text-xs font-extrabold uppercase text-calo-purple">{bidangLabel}</div>
                <div className="flex flex-wrap gap-1.5">
                    {BIDANG_LIST.map((b) => {
                        const act = bidangs.includes(b);
                        return (
                            <button
                                key={b}
                                type="button"
                                onClick={() => toggleBidang(b)}
                                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple ${
                                    act
                                        ? 'bg-calo-lime text-calo-purple border-calo-purple'
                                        : 'bg-calo-purpleSoft text-[#1E1038] border-calo-purple/20 hover:border-calo-purple'
                                }`}
                            >
                                {b}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Saran Cepat Kontekstual */}
            <div className="bg-calo-purpleSoft p-3.5 rounded-2xl border border-calo-purple/15 space-y-2">
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-calo-purple block">
                    {suggestTitle}
                </span>
                <div className="flex flex-wrap gap-2">
                    {bidangs.length === 0 ? (
                        <span className="text-xs font-semibold text-[#1E1038]/55">
                            Pilih bidang di atas untuk melihat saran role &amp; skill.
                        </span>
                    ) : (
                        bidangs.map((b) => {
                            const h = BIDANG_SUGGEST_MAP[b];
                            if (!h) return null;
                            return (
                                <div
                                    key={b}
                                    className="flex items-center gap-1.5 bg-white border border-calo-purple/25 rounded-full px-3 py-1 text-xs font-extrabold text-calo-purple"
                                >
                                    <span>
                                        {b}: {h.role} / {h.skill}
                                    </span>
                                    <button
                                        type="button"
                                        onClick={() => applySuggestion(h.role, h.skill)}
                                        className="bg-calo-lime text-calo-purple px-2 py-0.5 rounded-full text-[10px] font-extrabold hover:bg-calo-purple hover:text-calo-lime transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                    >
                                        + Pakai
                                    </button>
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* Role Input + Chips */}
            <div className="space-y-1.5 relative">
                <div className="flex justify-between items-center">
                    <label htmlFor={`${prefix}-role-input`} className="text-xs font-extrabold uppercase text-calo-purple">
                        {roleLabel}
                    </label>
                    <span className="text-[11px] font-extrabold text-calo-purple tabular-nums">{roles.length}/10</span>
                </div>
                <div className="flex gap-2">
                    <input
                        id={`${prefix}-role-input`}
                        name={`${prefix}_role`}
                        type="text"
                        maxLength={50}
                        autoComplete="off"
                        value={roleInput}
                        onChange={(e) => {
                            setRoleInput(e.target.value.toUpperCase());
                            setRoleOpen(true);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                addValue('role', roleInput);
                            }
                        }}
                        placeholder="Ketik role (mis: FULL STACK DEVELOPER)…"
                        className="flex-1 min-w-0 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/20 focus:border-calo-purple px-4 py-2 text-xs font-bold uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    />
                    <button
                        type="button"
                        onClick={() => addValue('role', roleInput)}
                        className="btn-calo-purple px-4 py-2 rounded-full text-xs font-extrabold flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                    >
                        + Tambah
                    </button>
                </div>
                {roleOpen && roleMatches.length > 0 && (
                    <div className="absolute z-20 left-0 right-24 bg-white border-2 border-calo-purple rounded-2xl shadow-lg max-h-40 overflow-y-auto">
                        {roleMatches.map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => addValue('role', m)}
                                className="w-full text-left px-3.5 py-2 text-xs font-extrabold text-calo-purple hover:bg-calo-purpleSoft"
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                )}
                <div className="flex flex-wrap gap-1.5 pt-1">
                    {roles.map((r, idx) => (
                        <span
                            key={`${r}-${idx}`}
                            className="bg-calo-purple text-calo-lime font-extrabold text-[11px] px-3 py-1 rounded-full inline-flex items-center gap-1.5"
                        >
                            <span>{r}</span>
                            <button
                                type="button"
                                onClick={() => setRoles((prev) => prev.filter((_, i) => i !== idx))}
                                aria-label={`Hapus role ${r}`}
                                className="hover:text-white rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                            >
                                <X className="w-3 h-3" aria-hidden="true" />
                            </button>
                        </span>
                    ))}
                </div>
            </div>

            {/* Skill Input + Chips */}
            <div className="space-y-1.5 relative">
                <div className="flex justify-between items-center">
                    <label htmlFor={`${prefix}-skill-input`} className="text-xs font-extrabold uppercase text-calo-purple">
                        {skillLabel}
                    </label>
                    <span className="text-[11px] font-extrabold text-calo-purple tabular-nums">{skills.length}/10</span>
                </div>
                <div className="flex gap-2">
                    <input
                        id={`${prefix}-skill-input`}
                        name={`${prefix}_skill`}
                        type="text"
                        maxLength={50}
                        autoComplete="off"
                        value={skillInput}
                        onChange={(e) => {
                            setSkillInput(e.target.value.toUpperCase());
                            setSkillOpen(true);
                        }}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                                e.preventDefault();
                                addValue('skill', skillInput);
                            }
                        }}
                        placeholder="Ketik skill (mis: LARAVEL, FIGMA)…"
                        className="flex-1 min-w-0 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/20 focus:border-calo-purple px-4 py-2 text-xs font-bold uppercase focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    />
                    <button
                        type="button"
                        onClick={() => addValue('skill', skillInput)}
                        className="btn-calo-purple px-4 py-2 rounded-full text-xs font-extrabold flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                    >
                        + Tambah
                    </button>
                </div>
                {skillOpen && skillMatches.length > 0 && (
                    <div className="absolute z-20 left-0 right-24 bg-white border-2 border-calo-purple rounded-2xl shadow-lg max-h-40 overflow-y-auto">
                        {skillMatches.map((m) => (
                            <button
                                key={m}
                                type="button"
                                onClick={() => addValue('skill', m)}
                                className="w-full text-left px-3.5 py-2 text-xs font-extrabold text-calo-purple hover:bg-calo-purpleSoft"
                            >
                                {m}
                            </button>
                        ))}
                    </div>
                )}
                <div className="flex flex-wrap gap-1.5 pt-1">
                    {skills.map((s, idx) => (
                        <span
                            key={`${s}-${idx}`}
                            className="bg-calo-purpleSoft border border-calo-purple/25 text-calo-purple font-extrabold text-[11px] px-3 py-1 rounded-full inline-flex items-center gap-1.5"
                        >
                            <span>{s}</span>
                            <button
                                type="button"
                                onClick={() => setSkills((prev) => prev.filter((_, i) => i !== idx))}
                                aria-label={`Hapus skill ${s}`}
                                className="hover:text-[#1E1038] rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            >
                                <X className="w-3 h-3" aria-hidden="true" />
                            </button>
                        </span>
                    ))}
                </div>
            </div>
        </div>
    );
}
