import { useState } from 'react';
import { ArrowLeft, Plus, X } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import BidangSkillEditor from '../Shared/BidangSkillEditor';

export default function OnboardingWizard() {
    const { currentUser, dispatch, showToast } = useStudentPortal();
    const [step, setStep] = useState(1);

    const [name, setName] = useState(currentUser.name);
    const [nim, setNim] = useState(currentUser.nim);
    const [prodi, setProdi] = useState(currentUser.prodi);
    const [faculty, setFaculty] = useState(currentUser.faculty);
    const [bio, setBio] = useState(currentUser.bio);
    const [bidangs, setBidangs] = useState([...currentUser.bidangs]);
    const [roles, setRoles] = useState([...currentUser.roles]);
    const [skills, setSkills] = useState([...currentUser.skills]);
    const [links, setLinks] = useState(
        currentUser.links?.length ? currentUser.links.map((l) => l.url) : [''],
    );

    const validateAcademic = () => {
        if (!name.trim() || !nim.trim() || !prodi.trim() || !faculty.trim()) {
            showToast('Mohon lengkapi Nama, NIM, Program Studi, dan Fakultas!');
            return false;
        }
        return true;
    };

    const handleNextStep = () => {
        if (!validateAcademic()) return;
        setStep(2);
    };

    const handleSaveAll = () => {
        if (!validateAcademic()) {
            setStep(1);
            return;
        }
        dispatch({
            type: 'SAVE_PROFILE',
            payload: {
                name,
                nim,
                prodi,
                faculty,
                bio,
                bidangs,
                roles,
                skills,
                links,
                completeOnboarding: true,
            },
        });
    };

    const handleSkipStep2 = () => {
        if (!validateAcademic()) {
            setStep(1);
            return;
        }
        dispatch({
            type: 'SAVE_PROFILE',
            payload: {
                name,
                nim,
                prodi,
                faculty,
                bio: currentUser.bio,
                bidangs: currentUser.bidangs,
                roles: currentUser.roles,
                skills: currentUser.skills,
                links: currentUser.links,
                completeOnboarding: true,
            },
        });
    };

    return (
        <div className="max-w-[740px] mx-auto rounded-3xl bg-white border-2 border-calo-purple/15 p-5 sm:p-8 space-y-6">
            {/* Stepper */}
            <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                    <span className="w-8 h-8 rounded-full bg-calo-purple text-calo-lime font-extrabold text-xs flex items-center justify-center">
                        1
                    </span>
                    <span className="text-xs font-extrabold text-[#1E1038]">Data Akademik</span>
                </div>
                <div className="flex-1 h-1 rounded-full bg-calo-purpleSoft overflow-hidden mx-2">
                    <div
                        className={`h-full bg-calo-purple transition-[width] duration-200 ${
                            step === 2 ? 'w-full' : 'w-1/2'
                        }`}
                    />
                </div>
                <div className="flex items-center gap-2.5">
                    <span
                        className={`w-8 h-8 rounded-full font-extrabold text-xs flex items-center justify-center ${
                            step === 2 ? 'bg-calo-purple text-calo-lime' : 'bg-calo-purpleSoft text-calo-purple'
                        }`}
                    >
                        2
                    </span>
                    <span className={`text-xs font-bold ${step === 2 ? 'text-[#1E1038]' : 'text-[#1E1038]/60'}`}>
                        Bidang, Role &amp; Portofolio
                    </span>
                </div>
            </div>

            {step === 1 ? (
                <div className="space-y-4">
                    <h2 className="font-display text-3xl uppercase text-calo-purple">STUDENT ONBOARDING — TAHAP 1</h2>
                    <p className="text-xs font-semibold text-[#1E1038]/65">
                        Lengkapi data akademik dasar untuk verifikasi tim dan lomba.
                    </p>
                    <div>
                        <label htmlFor="ob-name" className="block text-xs font-extrabold uppercase text-calo-purple mb-1.5">
                            Nama Lengkap
                        </label>
                        <input
                            id="ob-name"
                            name="name"
                            type="text"
                            autoComplete="name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full rounded-full bg-calo-purpleSoft border-2 border-calo-purple/20 focus:border-calo-purple px-4 py-2.5 text-xs font-bold text-[#1E1038] focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        />
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label htmlFor="ob-nim" className="block text-xs font-extrabold uppercase text-calo-purple mb-1.5">
                                NIM
                            </label>
                            <input
                                id="ob-nim"
                                name="nim"
                                type="text"
                                spellCheck={false}
                                autoComplete="off"
                                value={nim}
                                onChange={(e) => setNim(e.target.value)}
                                className="w-full rounded-full bg-calo-purpleSoft border-2 border-calo-purple/20 focus:border-calo-purple px-4 py-2.5 text-xs font-bold text-[#1E1038] focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            />
                        </div>
                        <div>
                            <label htmlFor="ob-prodi" className="block text-xs font-extrabold uppercase text-calo-purple mb-1.5">
                                Program Studi
                            </label>
                            <input
                                id="ob-prodi"
                                name="prodi"
                                type="text"
                                autoComplete="off"
                                value={prodi}
                                onChange={(e) => setProdi(e.target.value)}
                                className="w-full rounded-full bg-calo-purpleSoft border-2 border-calo-purple/20 focus:border-calo-purple px-4 py-2.5 text-xs font-bold text-[#1E1038] focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                            />
                        </div>
                    </div>
                    <div>
                        <label htmlFor="ob-faculty" className="block text-xs font-extrabold uppercase text-calo-purple mb-1.5">
                            Fakultas
                        </label>
                        <input
                            id="ob-faculty"
                            name="faculty"
                            type="text"
                            autoComplete="off"
                            value={faculty}
                            onChange={(e) => setFaculty(e.target.value)}
                            className="w-full rounded-full bg-calo-purpleSoft border-2 border-calo-purple/20 focus:border-calo-purple px-4 py-2.5 text-xs font-bold text-[#1E1038] focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        />
                    </div>
                    <button
                        type="button"
                        onClick={handleNextStep}
                        className="btn-calo-lime w-full py-3 rounded-full text-xs font-extrabold uppercase tracking-wider mt-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    >
                        Simpan &amp; Lanjut ke Tahap 2 →
                    </button>
                </div>
            ) : (
                <div className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="font-display text-3xl uppercase text-calo-purple">STUDENT ONBOARDING — TAHAP 2</h2>
                        <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="inline-flex items-center gap-1 text-xs font-extrabold text-calo-purple hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded px-2 py-1"
                        >
                            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Kembali ke Tahap 1</span>
                        </button>
                    </div>

                    <BidangSkillEditor
                        prefix="ob"
                        bidangs={bidangs}
                        setBidangs={setBidangs}
                        roles={roles}
                        setRoles={setRoles}
                        skills={skills}
                        setSkills={setSkills}
                        bidangLabel="1. Bidang Utama (Pilih satu atau lebih)"
                        roleLabel="2. Peran Spesialis (Role)"
                        skillLabel="3. Keahlian (Skill)"
                        suggestTitle="Saran Cepat Berdasarkan Bidang Pilihan"
                    />

                    <div>
                        <label htmlFor="ob-bio" className="block text-xs font-extrabold uppercase text-calo-purple mb-1.5">
                            Bio / Tentang Saya
                        </label>
                        <textarea
                            id="ob-bio"
                            name="bio"
                            rows={3}
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full rounded-2xl bg-calo-purpleSoft border-2 border-calo-purple/20 focus:border-calo-purple px-4 py-2.5 text-xs font-semibold text-[#1E1038] focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        />
                    </div>

                    <div className="space-y-2">
                        <div className="block text-xs font-extrabold uppercase text-calo-purple">
                            Tautan Sosial &amp; Portofolio
                        </div>
                        <div className="space-y-2">
                            {links.map((url, idx) => (
                                <div key={`ob-link-${idx}`} className="flex items-center gap-2">
                                    <label htmlFor={`ob-link-${idx}`} className="sr-only">
                                        Tautan portofolio {idx + 1}
                                    </label>
                                    <input
                                        id={`ob-link-${idx}`}
                                        name={`ob_link_${idx}`}
                                        type="url"
                                        spellCheck={false}
                                        autoComplete="url"
                                        value={url}
                                        onChange={(e) =>
                                            setLinks((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                                        }
                                        placeholder="https://github.com/username…"
                                        className="flex-1 min-w-0 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/20 focus:border-calo-purple px-4 py-2 text-xs font-bold text-[#1E1038] focus:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                    />
                                    {idx > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => setLinks((prev) => prev.filter((_, i) => i !== idx))}
                                            aria-label={`Hapus tautan ${idx + 1}`}
                                            className="w-8 h-8 rounded-full bg-calo-purpleSoft text-calo-purple hover:bg-calo-lime font-extrabold flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                        >
                                            <X className="w-4 h-4" aria-hidden="true" />
                                        </button>
                                    )}
                                </div>
                            ))}
                        </div>
                        <button
                            type="button"
                            onClick={() => setLinks((prev) => [...prev, ''])}
                            className="text-xs font-extrabold text-calo-purple hover:underline inline-flex items-center gap-1 pt-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded"
                        >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Tambah Tautan Lain</span>
                        </button>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={handleSaveAll}
                            className="flex-1 btn-calo-lime py-3 rounded-full text-xs font-extrabold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            Simpan &amp; Selesai
                        </button>
                        <button
                            type="button"
                            onClick={handleSkipStep2}
                            className="px-5 py-3 rounded-full border-2 border-calo-purple/25 text-calo-purple font-extrabold text-xs hover:bg-calo-purpleSoft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                        >
                            Lewati Tahap 2
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}
