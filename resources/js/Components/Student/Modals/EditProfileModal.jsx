import { useEffect, useRef, useState } from 'react';
import { router, usePage } from '@inertiajs/react';
import { Plus, X } from 'lucide-react';
import { useStudentPortal } from '../../../hooks/useStudentPortal';
import BidangSkillEditor from '../Shared/BidangSkillEditor';
import PortalModal from '../Shared/PortalModal';

const MAX_FILE_BYTES = 5 * 1024 * 1024;
const ALLOWED_MIME_PREFIXES = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];

export default function EditProfileModal({ isOpen, zIndexClass, isTopMost }) {
    const { currentUser, dispatch, showToast, registerObjectUrl, revokeObjectUrl } = useStudentPortal();
    const { auth, studentProfile } = usePage().props;
    const isStudentAuth = auth?.user?.role === 'student' && Boolean(studentProfile);
    const fileInputRef = useRef(null);

    const [name, setName] = useState('');
    const [nim, setNim] = useState('');
    const [prodi, setProdi] = useState('');
    const [faculty, setFaculty] = useState('');
    const [bio, setBio] = useState('');
    const [bidangs, setBidangs] = useState([]);
    const [roles, setRoles] = useState([]);
    const [skills, setSkills] = useState([]);
    const [links, setLinks] = useState([]);
    const [pastComps, setPastComps] = useState([]);

    const [editingPcIndex, setEditingPcIndex] = useState(-1);
    const [pcTitle, setPcTitle] = useState('');
    const [pcYear, setPcYear] = useState('');
    const [pcBadge, setPcBadge] = useState('');
    const [pcMeta, setPcMeta] = useState('');
    const [pendingDoc, setPendingDoc] = useState({ docName: '', docType: '', docUrl: '', cleared: false });

    const resetPastCompForm = () => {
        setEditingPcIndex(-1);
        setPcTitle('');
        setPcYear('');
        setPcBadge('');
        setPcMeta('');
        setPendingDoc({ docName: '', docType: '', docUrl: '', cleared: false });
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    useEffect(() => {
        if (!isOpen) return;
        if (isStudentAuth) {
            setName(studentProfile.name || currentUser.name);
            setNim(studentProfile.nim || currentUser.nim);
            setProdi(studentProfile.prodi || currentUser.prodi);
            setFaculty(studentProfile.fakultas || currentUser.faculty);
            setBio(studentProfile.bio ?? '');
            setSkills(Array.isArray(studentProfile.skills) ? [...studentProfile.skills] : []);
            setLinks(Array.isArray(studentProfile.portfolio_links) ? [...studentProfile.portfolio_links] : []);
        } else {
            setName(currentUser.name);
            setNim(currentUser.nim);
            setProdi(currentUser.prodi);
            setFaculty(currentUser.faculty);
            setBio(currentUser.bio);
            setSkills([...currentUser.skills]);
            setLinks((currentUser.links || []).map((l) => l.url));
        }
        setBidangs([...currentUser.bidangs]);
        setRoles([...currentUser.roles]);
        setPastComps((currentUser.pastComps || []).map((pc) => ({ ...pc })));
        resetPastCompForm();
    }, [isOpen]);

    const close = () => dispatch({ type: 'CLOSE_MODAL', modalType: 'editProfile' });

    const handleFileChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;

        if (file.size > MAX_FILE_BYTES) {
            showToast('Ukuran file maksimal 5 MB.');
            e.target.value = '';
            return;
        }
        const lower = file.name.toLowerCase();
        const validExt = /\.(pdf|png|jpe?g|webp)$/.test(lower);
        const validMime = !file.type || ALLOWED_MIME_PREFIXES.includes(file.type);
        if (!validExt || !validMime) {
            showToast('Format file harus PDF, PNG, JPG, atau WEBP.');
            e.target.value = '';
            return;
        }

        if (pendingDoc.docUrl?.startsWith('blob:')) {
            revokeObjectUrl(pendingDoc.docUrl);
        }

        const docUrl = URL.createObjectURL(file);
        registerObjectUrl(docUrl);
        setPendingDoc({
            docName: file.name,
            docType: file.type || (lower.endsWith('.pdf') ? 'application/pdf' : 'image/png'),
            docUrl,
            cleared: false,
        });
        showToast(`Dokumen "${file.name}" siap dilampirkan.`);
    };

    const handleClearFile = () => {
        if (pendingDoc.docUrl?.startsWith('blob:')) {
            revokeObjectUrl(pendingDoc.docUrl);
        }
        setPendingDoc({ docName: '', docType: '', docUrl: '', cleared: true });
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const commitPastCompItem = () => {
        const cleanTitle = pcTitle.trim();
        if (!cleanTitle) return null;

        const existing = editingPcIndex >= 0 ? pastComps[editingPcIndex] : null;
        const item = {
            id: existing ? existing.id : `pc-${Date.now()}`,
            year: pcYear.trim() || '2026',
            badge: pcBadge.trim() || 'Peserta',
            title: cleanTitle,
            meta: pcMeta.trim() || 'Tim Lomba',
            docName: pendingDoc.docName || (existing && !pendingDoc.cleared ? existing.docName : ''),
            docType: pendingDoc.docType || (existing && !pendingDoc.cleared ? existing.docType : ''),
            docUrl: pendingDoc.docUrl || (existing && !pendingDoc.cleared ? existing.docUrl : ''),
            docNote: existing ? existing.docNote || '' : '',
            verificationStatus: 'self_reported',
        };

        let nextList;
        if (editingPcIndex >= 0) {
            nextList = pastComps.map((pc, i) => (i === editingPcIndex ? item : pc));
            showToast(`Riwayat "${cleanTitle}" diperbarui.`);
        } else {
            nextList = [item, ...pastComps];
            showToast(`Riwayat "${cleanTitle}" ditambahkan.`);
        }
        setPastComps(nextList);
        resetPastCompForm();
        return nextList;
    };

    const handleEditPc = (idx) => {
        const pc = pastComps[idx];
        if (!pc) return;
        setEditingPcIndex(idx);
        setPcTitle(pc.title || '');
        setPcYear(pc.year || '');
        setPcBadge(pc.badge || '');
        setPcMeta(pc.meta || '');
        setPendingDoc({
            docName: pc.docName || '',
            docType: pc.docType || '',
            docUrl: pc.docUrl || '',
            cleared: false,
        });
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleRemovePc = (idx) => {
        const removed = pastComps[idx];
        if (removed?.docUrl?.startsWith('blob:')) {
            revokeObjectUrl(removed.docUrl);
        }
        setPastComps((prev) => prev.filter((_, i) => i !== idx));
        if (editingPcIndex === idx) resetPastCompForm();
        else if (editingPcIndex > idx) setEditingPcIndex((prev) => prev - 1);
        showToast(`Riwayat "${removed?.title || ''}" dihapus.`);
    };

    const handleSubmit = (e) => {
        e.preventDefault();
        const committed = pcTitle.trim() ? commitPastCompItem() : null;
        const payload = {
            name,
            nim,
            prodi,
            faculty,
            bio,
            bidangs,
            roles,
            skills,
            links,
            pastComps: committed || pastComps,
        };

        if (isStudentAuth) {
            const cleanedLinks = links.map((u) => u.trim()).filter(Boolean);
            router.patch(
                '/student/profil',
                {
                    bio,
                    skills,
                    portfolio_links: cleanedLinks,
                },
                {
                    preserveScroll: true,
                    onSuccess: () => {
                        dispatch({ type: 'SAVE_PROFILE', payload });
                        showToast('Profil berhasil diperbarui.');
                    },
                    onError: (errors) => {
                        const firstErr = Object.values(errors)[0];
                        showToast(firstErr || 'Gagal memperbarui profil.');
                    },
                }
            );
            return;
        }

        dispatch({
            type: 'SAVE_PROFILE',
            payload,
        });
    };

    return (
        <PortalModal
            open={isOpen}
            onClose={close}
            title="Edit Profile Saya"
            zIndexClass={zIndexClass}
            isTopMost={isTopMost}
            maxWidthClass="max-w-2xl"
            shadowClass="shadow-[6px_6px_0_#6D28D0]"
        >
            <div>
                <h2 className="font-display text-3xl uppercase text-calo-purple mb-1 pr-10">EDIT PROFILE SAYA</h2>
                <p className="text-xs font-semibold text-[#1E1038]/65 mb-5">
                    Perbarui data akademik, bidang, role spesialis, keahlian, dan tautan portofolio.
                </p>

                <form onSubmit={handleSubmit} className="space-y-5">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        <div>
                            <label htmlFor="ep-name" className="block text-xs font-extrabold uppercase text-calo-purple mb-1">
                                Nama Lengkap
                            </label>
                            <input
                                id="ep-name"
                                name="name"
                                type="text"
                                required
                                autoComplete="name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/25 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                            />
                        </div>
                        <div>
                            <label htmlFor="ep-nim" className="block text-xs font-extrabold uppercase text-calo-purple mb-1">
                                NIM
                            </label>
                            <input
                                id="ep-nim"
                                name="nim"
                                type="text"
                                required
                                spellCheck={false}
                                autoComplete="off"
                                value={nim}
                                onChange={(e) => setNim(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/25 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                            />
                        </div>
                        <div>
                            <label htmlFor="ep-prodi" className="block text-xs font-extrabold uppercase text-calo-purple mb-1">
                                Program Studi
                            </label>
                            <input
                                id="ep-prodi"
                                name="prodi"
                                type="text"
                                required
                                autoComplete="off"
                                value={prodi}
                                onChange={(e) => setProdi(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/25 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                            />
                        </div>
                        <div>
                            <label htmlFor="ep-faculty" className="block text-xs font-extrabold uppercase text-calo-purple mb-1">
                                Fakultas
                            </label>
                            <input
                                id="ep-faculty"
                                name="faculty"
                                type="text"
                                required
                                autoComplete="off"
                                value={faculty}
                                onChange={(e) => setFaculty(e.target.value)}
                                className="w-full px-4 py-2.5 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/25 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                            />
                        </div>
                    </div>

                    <BidangSkillEditor
                        prefix="ep"
                        bidangs={bidangs}
                        setBidangs={setBidangs}
                        roles={roles}
                        setRoles={setRoles}
                        skills={skills}
                        setSkills={setSkills}
                    />

                    <div>
                        <label htmlFor="ep-bio" className="block text-xs font-extrabold uppercase text-calo-purple mb-1">
                            Tentang Saya
                        </label>
                        <textarea
                            id="ep-bio"
                            name="bio"
                            rows={3}
                            value={bio}
                            onChange={(e) => setBio(e.target.value)}
                            className="w-full px-4 py-2.5 rounded-2xl bg-calo-purpleSoft border-2 border-calo-purple/25 text-xs font-semibold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                        />
                    </div>

                    {/* Links */}
                    <div className="space-y-2">
                        <div className="block text-xs font-extrabold uppercase text-calo-purple">Sosial &amp; Portofolio</div>
                        <div className="space-y-2">
                            {links.map((url, idx) => (
                                <div key={`ep-link-${idx}`} className="flex items-center gap-2">
                                    <label htmlFor={`ep-link-${idx}`} className="sr-only">
                                        Tautan portofolio {idx + 1}
                                    </label>
                                    <input
                                        id={`ep-link-${idx}`}
                                        name={`ep_link_${idx}`}
                                        type="url"
                                        spellCheck={false}
                                        autoComplete="url"
                                        value={url}
                                        onChange={(e) =>
                                            setLinks((prev) => prev.map((v, i) => (i === idx ? e.target.value : v)))
                                        }
                                        placeholder="https://linkedin.com/in/username…"
                                        className="flex-1 min-w-0 px-4 py-2 rounded-full bg-calo-purpleSoft border-2 border-calo-purple/25 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setLinks((prev) => prev.filter((_, i) => i !== idx))}
                                        aria-label={`Hapus tautan ${idx + 1}`}
                                        className="w-8 h-8 rounded-full bg-calo-purpleSoft text-calo-purple hover:bg-calo-lime font-extrabold flex items-center justify-center flex-shrink-0 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                    >
                                        <X className="w-4 h-4" aria-hidden="true" />
                                    </button>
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

                    {/* Riwayat Kompetisi CRUD */}
                    <div className="space-y-3 pt-3 border-t border-calo-purple/15">
                        <div className="flex items-center justify-between gap-2">
                            <span className="block text-xs font-extrabold uppercase text-calo-purple">
                                Riwayat Kompetisi &amp; Lampiran Dokumen
                            </span>
                            <span className="text-[11px] font-extrabold text-calo-purple tabular-nums">
                                {pastComps.length} Riwayat
                            </span>
                        </div>

                        <div className="space-y-2">
                            {pastComps.length === 0 ? (
                                <div className="p-3 rounded-2xl bg-calo-purpleSoft/60 text-xs font-semibold text-[#1E1038]/55 text-center">
                                    Belum ada riwayat kompetisi. Tambahkan lewat form di bawah.
                                </div>
                            ) : (
                                pastComps.map((pc, idx) => (
                                    <div
                                        key={pc.id}
                                        className="p-3 rounded-2xl bg-calo-purpleSoft border border-calo-purple/20 flex flex-wrap items-center justify-between gap-2"
                                    >
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center gap-1.5 flex-wrap">
                                                <span className="px-2 py-0.5 rounded-full bg-white text-calo-purple text-[10px] font-extrabold">
                                                    {pc.year}
                                                </span>
                                                <span className="px-2 py-0.5 rounded-full bg-calo-lime text-calo-purple text-[10px] font-extrabold">
                                                    {pc.badge}
                                                </span>
                                                <span className="text-xs font-extrabold text-[#1E1038] truncate">
                                                    {pc.title}
                                                </span>
                                            </div>
                                            <div className="text-[11px] font-semibold text-[#1E1038]/65 truncate mt-0.5">
                                                {pc.meta} · File: {pc.docName || 'Tanpa dokumen'}
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-1.5 flex-shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => handleEditPc(idx)}
                                                className="px-3 py-1 rounded-full bg-white border border-calo-purple/25 text-calo-purple text-[11px] font-extrabold hover:bg-calo-lime transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                            >
                                                Edit
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleRemovePc(idx)}
                                                className="px-3 py-1 rounded-full bg-calo-purple text-calo-lime text-[11px] font-extrabold hover:bg-calo-purpleDark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                            >
                                                Hapus
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        <div className="p-4 rounded-2xl bg-calo-purpleSoft border border-calo-purple/20 space-y-3">
                            <div className="text-[11px] font-extrabold uppercase tracking-wider text-calo-purple">
                                {editingPcIndex >= 0
                                    ? `Edit Riwayat: ${pcTitle || 'Kompetisi'}`
                                    : 'Tambah Riwayat Kompetisi Baru'}
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                <div>
                                    <label htmlFor="ep-pc-title" className="sr-only">
                                        Nama Kompetisi
                                    </label>
                                    <input
                                        id="ep-pc-title"
                                        name="pc_title"
                                        type="text"
                                        autoComplete="off"
                                        value={pcTitle}
                                        onChange={(e) => setPcTitle(e.target.value)}
                                        placeholder="Nama Kompetisi (mis: GEMASTIK XIX)…"
                                        className="w-full px-3.5 py-2 rounded-full bg-white border border-calo-purple/20 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                                    />
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <label htmlFor="ep-pc-year" className="sr-only">
                                            Tahun
                                        </label>
                                        <input
                                            id="ep-pc-year"
                                            name="pc_year"
                                            type="text"
                                            maxLength={4}
                                            autoComplete="off"
                                            value={pcYear}
                                            onChange={(e) => setPcYear(e.target.value)}
                                            placeholder="Tahun (2026)…"
                                            className="w-full px-3.5 py-2 rounded-full bg-white border border-calo-purple/20 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                                        />
                                    </div>
                                    <div>
                                        <label htmlFor="ep-pc-badge" className="sr-only">
                                            Pencapaian
                                        </label>
                                        <input
                                            id="ep-pc-badge"
                                            name="pc_badge"
                                            type="text"
                                            autoComplete="off"
                                            value={pcBadge}
                                            onChange={(e) => setPcBadge(e.target.value)}
                                            placeholder="Juara / Finalis…"
                                            className="w-full px-3.5 py-2 rounded-full bg-white border border-calo-purple/20 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="ep-pc-meta" className="sr-only">
                                    Tim dan Peran
                                </label>
                                <input
                                    id="ep-pc-meta"
                                    name="pc_meta"
                                    type="text"
                                    autoComplete="off"
                                    value={pcMeta}
                                    onChange={(e) => setPcMeta(e.target.value)}
                                    placeholder="Tim & Peran (mis: Tim: Garuda Tech · Full Stack)…"
                                    className="w-full px-3.5 py-2 rounded-full bg-white border border-calo-purple/20 text-xs font-bold text-[#1E1038] focus:outline-none focus:border-calo-purple focus-visible:ring-2 focus-visible:ring-calo-purple"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label htmlFor="ep-pc-file" className="block text-[11px] font-extrabold text-calo-purple">
                                    Lampiran Sertifikat / Dokumen (PDF, PNG, JPG · maks 5 MB)
                                </label>
                                <input
                                    ref={fileInputRef}
                                    id="ep-pc-file"
                                    name="pc_file"
                                    type="file"
                                    accept=".pdf,.png,.jpg,.jpeg,.webp"
                                    onChange={handleFileChange}
                                    className="w-full text-xs font-semibold text-[#1E1038] file:mr-3 file:py-1.5 file:px-3.5 file:rounded-full file:border-0 file:text-xs file:font-extrabold file:bg-calo-purple file:text-calo-lime hover:file:bg-calo-purpleDark cursor-pointer"
                                />
                                {pendingDoc.docName && (
                                    <div className="flex items-center justify-between gap-2 px-3 py-1.5 rounded-xl bg-white border border-calo-purple/20 text-[11px] font-bold text-calo-purple">
                                        <span className="truncate">Lampiran: {pendingDoc.docName}</span>
                                        <button
                                            type="button"
                                            onClick={handleClearFile}
                                            className="text-calo-purple hover:text-[#1E1038] font-extrabold flex-shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple rounded"
                                        >
                                            Hapus File ×
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        if (!commitPastCompItem()) {
                                            showToast('Isi nama kompetisi terlebih dahulu.');
                                        }
                                    }}
                                    className="btn-calo-purple px-4 py-2 rounded-full text-xs font-extrabold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                                >
                                    {editingPcIndex >= 0 ? 'Update Riwayat' : '+ Tambah Riwayat'}
                                </button>
                                {editingPcIndex >= 0 && (
                                    <button
                                        type="button"
                                        onClick={resetPastCompForm}
                                        className="px-4 py-2 rounded-full border border-calo-purple/30 bg-white text-calo-purple text-xs font-extrabold hover:bg-calo-purpleSoft transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                                    >
                                        Batal Edit
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>

                    <button
                        type="submit"
                        className="btn-calo-lime w-full py-3 rounded-full text-xs font-extrabold uppercase tracking-wider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-purple"
                    >
                        Simpan Perubahan
                    </button>
                </form>
            </div>
        </PortalModal>
    );
}
