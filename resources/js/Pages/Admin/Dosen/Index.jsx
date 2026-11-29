import React, { useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import {
    Plus,
    Search,
    Eye,
    Pencil,
    Trash2,
    X,
    ExternalLink,
    BookOpen,
    Award,
    Mail,
    MapPin,
    GraduationCap,
    Upload,
} from 'lucide-react';

const OPSI_JABATAN = ['Asisten Ahli', 'Lektor', 'Lektor Kepala', 'Guru Besar'];
const OPSI_SINTA = ['SINTA 1', 'SINTA 2', 'SINTA 3', 'SINTA 4', 'SINTA 5', 'SINTA 6'];
const OPSI_KATEGORI_LOMBA = ['Tech', 'Science', 'Business', 'Design', 'Sosial'];

const buatPublikasiKosong = () => ({
    judul: '',
    indeks_akreditasi: '',
    nama_jurnal: '',
    tahun: new Date().getFullYear(),
    tautan_publikasi: '',
});

const dataAwalForm = {
    nip: '',
    nama: '',
    jabatan_akademik: '',
    program_studi: '',
    fakultas: '',
    lokasi_ruangan: '',
    pendidikan_terakhir: '',
    foto: null,
    email: '',
    tautan_scholar: '',
    tautan_sinta: '',
    tautan_linkedin: '',
    jumlah_publikasi: 0,
    jumlah_scopus: 0,
    peringkat_sinta: '',
    h_index: 0,
    fokus_riset: '',
    kategori_lomba: [],
    keahlian: '',
    publikasi_terpilih: [],
};

export default function Index({ daftar_dosen, filter, opsi_fakultas }) {
    const [kataKunci, setKataKunci] = useState(filter?.cari ?? '');
    const [filterFakultas, setFilterFakultas] = useState(filter?.fakultas ?? 'semua');
    const [filterJabatan, setFilterJabatan] = useState(filter?.jabatan_akademik ?? 'semua');
    const [perHalaman, setPerHalaman] = useState(filter?.per_halaman ?? 10);

    const [modalFormTerbuka, setModalFormTerbuka] = useState(false);
    const [dosenDiedit, setDosenDiedit] = useState(null);
    const [pratinjauFoto, setPratinjauFoto] = useState(null);

    const [dosenDetail, setDosenDetail] = useState(null);
    const [dosenDihapus, setDosenDihapus] = useState(null);

    const form = useForm({ ...dataAwalForm });

    const terapkanFilter = (tambahan = {}) => {
        router.get(
            '/admin/dosen',
            {
                cari: tambahan.cari !== undefined ? tambahan.cari : kataKunci,
                fakultas: tambahan.fakultas !== undefined ? tambahan.fakultas : filterFakultas,
                jabatan_akademik:
                    tambahan.jabatan_akademik !== undefined ? tambahan.jabatan_akademik : filterJabatan,
                per_halaman: tambahan.per_halaman !== undefined ? tambahan.per_halaman : perHalaman,
            },
            { preserveState: true, replace: true }
        );
    };

    const bukaModalTambah = () => {
        setDosenDiedit(null);
        setPratinjauFoto(null);
        form.setData({ ...dataAwalForm });
        form.clearErrors();
        setModalFormTerbuka(true);
    };

    const bukaModalEdit = (dosen) => {
        setDosenDiedit(dosen);
        setPratinjauFoto(dosen.foto_url ?? null);
        form.setData({
            nip: dosen.nip ?? '',
            nama: dosen.nama ?? '',
            jabatan_akademik: dosen.jabatan_akademik ?? '',
            program_studi: dosen.program_studi ?? '',
            fakultas: dosen.fakultas ?? '',
            lokasi_ruangan: dosen.lokasi_ruangan ?? '',
            pendidikan_terakhir: dosen.pendidikan_terakhir ?? '',
            foto: null,
            email: dosen.email ?? '',
            tautan_scholar: dosen.tautan_scholar ?? '',
            tautan_sinta: dosen.tautan_sinta ?? '',
            tautan_linkedin: dosen.tautan_linkedin ?? '',
            jumlah_publikasi: dosen.jumlah_publikasi ?? 0,
            jumlah_scopus: dosen.jumlah_scopus ?? 0,
            peringkat_sinta: dosen.peringkat_sinta ?? '',
            h_index: dosen.h_index ?? 0,
            fokus_riset: dosen.fokus_riset ?? '',
            kategori_lomba: Array.isArray(dosen.kategori_lomba) ? dosen.kategori_lomba : [],
            keahlian: dosen.keahlian ?? '',
            publikasi_terpilih: Array.isArray(dosen.publikasi_terpilih) ? dosen.publikasi_terpilih : [],
        });
        form.clearErrors();
        setModalFormTerbuka(true);
    };

    const tutupModalForm = () => {
        setModalFormTerbuka(false);
        setDosenDiedit(null);
        setPratinjauFoto(null);
    };

    const toggleKategoriLomba = (kategori) => {
        const daftarSekarang = form.data.kategori_lomba ?? [];
        if (daftarSekarang.includes(kategori)) {
            form.setData(
                'kategori_lomba',
                daftarSekarang.filter((item) => item !== kategori)
            );
        } else {
            form.setData('kategori_lomba', [...daftarSekarang, kategori]);
        }
    };

    const tambahPublikasi = () => {
        form.setData('publikasi_terpilih', [
            ...(form.data.publikasi_terpilih ?? []),
            buatPublikasiKosong(),
        ]);
    };

    const ubahPublikasi = (indeks, kolom, nilai) => {
        const salinan = [...(form.data.publikasi_terpilih ?? [])];
        salinan[indeks] = { ...salinan[indeks], [kolom]: nilai };
        form.setData('publikasi_terpilih', salinan);
    };

    const hapusPublikasi = (indeks) => {
        const salinan = (form.data.publikasi_terpilih ?? []).filter((_, idx) => idx !== indeks);
        form.setData('publikasi_terpilih', salinan);
    };

    const tanganiPilihFoto = (e) => {
        const berkas = e.target.files?.[0] ?? null;
        form.setData('foto', berkas);
        if (berkas) {
            setPratinjauFoto(URL.createObjectURL(berkas));
        }
    };

    const kirimForm = (e) => {
        e.preventDefault();
        if (dosenDiedit) {
            form.transform((data) => ({ ...data, _method: 'put' }));
            form.post(`/admin/dosen/${dosenDiedit.id}`, {
                forceFormData: true,
                onSuccess: () => tutupModalForm(),
            });
        } else {
            form.transform((data) => data);
            form.post('/admin/dosen', {
                forceFormData: true,
                onSuccess: () => tutupModalForm(),
            });
        }
    };

    const konfirmasiHapus = () => {
        if (!dosenDihapus) return;
        router.delete(`/admin/dosen/${dosenDihapus.id}`, {
            onSuccess: () => setDosenDihapus(null),
        });
    };

    const daftarItem = daftar_dosen?.data ?? [];

    return (
        <AdminLayout
            judul="Informasi Dosen"
            subjudul="Kelola data profil, kepakaran, dan publikasi terpilih dosen pembimbing lomba."
            aksiAtas={
                <button
                    type="button"
                    onClick={bukaModalTambah}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#6D28D0] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#521BA6]"
                >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Dosen</span>
                </button>
            }
        >
            <Head title="Informasi Dosen - CaLo Admin" />

            {/* Bilah Pencarian & Filter */}
            <div className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
                <div className="grid gap-3 md:grid-cols-[1fr_200px_200px_130px]">
                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            terapkanFilter({ cari: kataKunci });
                        }}
                        className="relative"
                    >
                        <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            value={kataKunci}
                            onChange={(e) => setKataKunci(e.target.value)}
                            placeholder="Cari nama, NIP, prodi, fokus riset, atau keahlian..."
                            className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pr-20 pl-10 text-sm text-slate-800 focus:border-[#6D28D0] focus:bg-white focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="absolute top-1/2 right-1.5 -translate-y-1/2 rounded-lg bg-[#6D28D0] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#521BA6]"
                        >
                            Cari
                        </button>
                    </form>

                    <select
                        value={filterFakultas}
                        onChange={(e) => {
                            setFilterFakultas(e.target.value);
                            terapkanFilter({ fakultas: e.target.value });
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-[#6D28D0] focus:bg-white focus:outline-none"
                    >
                        <option value="semua">Semua Fakultas</option>
                        {(opsi_fakultas ?? []).map((fak) => (
                            <option key={fak} value={fak}>
                                {fak}
                            </option>
                        ))}
                    </select>

                    <select
                        value={filterJabatan}
                        onChange={(e) => {
                            setFilterJabatan(e.target.value);
                            terapkanFilter({ jabatan_akademik: e.target.value });
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-[#6D28D0] focus:bg-white focus:outline-none"
                    >
                        <option value="semua">Semua Jabatan</option>
                        {OPSI_JABATAN.map((jab) => (
                            <option key={jab} value={jab}>
                                {jab}
                            </option>
                        ))}
                    </select>

                    <select
                        value={perHalaman}
                        onChange={(e) => {
                            const nilai = Number(e.target.value);
                            setPerHalaman(nilai);
                            terapkanFilter({ per_halaman: nilai });
                        }}
                        className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 focus:border-[#6D28D0] focus:bg-white focus:outline-none"
                    >
                        {[5, 10, 20, 25, 50].map((jumlah) => (
                            <option key={jumlah} value={jumlah}>
                                {jumlah} / hal
                            </option>
                        ))}
                    </select>
                </div>
            </div>

            {/* Tabel Data Dosen */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-600 uppercase">
                            <tr>
                                <th className="px-4 py-3.5">Dosen</th>
                                <th className="px-4 py-3.5">Prodi &amp; Fakultas</th>
                                <th className="px-4 py-3.5">Kategori Lomba</th>
                                <th className="px-4 py-3.5">Metrik</th>
                                <th className="px-4 py-3.5 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {daftarItem.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-4 py-12 text-center text-slate-500">
                                        Belum ada data informasi dosen yang sesuai.
                                    </td>
                                </tr>
                            ) : (
                                daftarItem.map((dosen) => (
                                    <tr key={dosen.id} className="hover:bg-slate-50/80">
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center gap-3">
                                                {dosen.foto_url ? (
                                                    <img
                                                        src={dosen.foto_url}
                                                        alt={dosen.nama}
                                                        className="h-10 w-10 rounded-full object-cover ring-2 ring-[#6D28D0]/20"
                                                    />
                                                ) : (
                                                    <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#6D28D0]/10 text-xs font-bold text-[#6D28D0]">
                                                        {dosen.nama?.slice(0, 2).toUpperCase()}
                                                    </div>
                                                )}
                                                <div>
                                                    <div className="font-semibold text-slate-900">{dosen.nama}</div>
                                                    <div className="text-xs text-slate-500">
                                                        NIP: {dosen.nip}
                                                        {dosen.jabatan_akademik ? ` · ${dosen.jabatan_akademik}` : ''}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="font-medium text-slate-800">{dosen.program_studi}</div>
                                            <div className="text-xs text-slate-500">{dosen.fakultas}</div>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="flex flex-wrap gap-1">
                                                {(dosen.kategori_lomba ?? []).length > 0 ? (
                                                    dosen.kategori_lomba.map((kat) => (
                                                        <span
                                                            key={kat}
                                                            className="rounded-full bg-[#6D28D0]/10 px-2.5 py-0.5 text-xs font-medium text-[#521BA6]"
                                                        >
                                                            {kat}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <span className="text-xs text-slate-400">-</span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5 text-xs text-slate-600">
                                            <div>Publikasi: {dosen.jumlah_publikasi}</div>
                                            <div>
                                                H-Index: {dosen.h_index}
                                                {dosen.peringkat_sinta ? ` · ${dosen.peringkat_sinta}` : ''}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3.5">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => setDosenDetail(dosen)}
                                                    title="Lihat Detail"
                                                    className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                                                >
                                                    <Eye className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => bukaModalEdit(dosen)}
                                                    title="Edit Dosen"
                                                    className="rounded-lg border border-slate-200 p-2 text-[#6D28D0] hover:bg-[#6D28D0]/10"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => setDosenDihapus(dosen)}
                                                    title="Hapus Dosen"
                                                    className="rounded-lg border border-rose-200 p-2 text-rose-600 hover:bg-rose-50"
                                                >
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Paginasi */}
                {daftar_dosen?.links && daftar_dosen.links.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 px-4 py-3 text-xs text-slate-600">
                        <div>
                            Menampilkan {daftar_dosen.from ?? 0}–{daftar_dosen.to ?? 0} dari {daftar_dosen.total ?? 0}{' '}
                            dosen
                        </div>
                        <div className="flex flex-wrap gap-1">
                            {daftar_dosen.links.map((tautan, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={!tautan.url}
                                    onClick={() => tautan.url && router.get(tautan.url, {}, { preserveState: true })}
                                    dangerouslySetInnerHTML={{ __html: tautan.label }}
                                    className={`rounded-lg px-2.5 py-1.5 font-medium ${
                                        tautan.active
                                            ? 'bg-[#6D28D0] text-white'
                                            : tautan.url
                                            ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                                            : 'cursor-not-allowed text-slate-400'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            {/* Modal Tambah / Edit Dosen */}
            {modalFormTerbuka && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/55 p-4 backdrop-blur-xs">
                    <div className="my-8 w-full max-w-4xl rounded-2xl bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    {dosenDiedit ? 'Edit Informasi Dosen' : 'Tambah Informasi Dosen'}
                                </h2>
                                <p className="text-xs text-slate-500">
                                    Lengkapi profil akademik, tautan, metrik, dan publikasi terpilih dosen.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={tutupModalForm}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <form onSubmit={kirimForm} className="space-y-6 p-6">
                            {/* Kategori 1: Identitas & Akademik */}
                            <section className="space-y-4">
                                <h3 className="border-b border-slate-100 pb-2 text-sm font-bold text-[#521BA6]">
                                    1. Identitas &amp; Akademik
                                </h3>

                                <div className="flex flex-wrap items-center gap-4">
                                    {pratinjauFoto ? (
                                        <img
                                            src={pratinjauFoto}
                                            alt="Pratinjau foto"
                                            className="h-16 w-16 rounded-full object-cover ring-2 ring-[#6D28D0]/25"
                                        />
                                    ) : (
                                        <div className="grid h-16 w-16 place-items-center rounded-full bg-slate-100 text-slate-400">
                                            <GraduationCap className="h-7 w-7" />
                                        </div>
                                    )}
                                    <div>
                                        <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100">
                                            <Upload className="h-3.5 w-3.5" />
                                            <span>Unggah Foto Dosen</span>
                                            <input
                                                type="file"
                                                accept="image/*"
                                                onChange={tanganiPilihFoto}
                                                className="hidden"
                                            />
                                        </label>
                                        <p className="mt-1 text-[11px] text-slate-500">Format JPG/PNG, maksimal 2 MB.</p>
                                        {form.errors.foto && (
                                            <p className="mt-1 text-xs text-rose-600">{form.errors.foto}</p>
                                        )}
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            NIP <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.nip}
                                            onChange={(e) => form.setData('nip', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                            required
                                        />
                                        {form.errors.nip && (
                                            <p className="mt-1 text-xs text-rose-600">{form.errors.nip}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Nama Lengkap &amp; Gelar <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.nama}
                                            onChange={(e) => form.setData('nama', e.target.value)}
                                            placeholder="Dr. Budi Santoso, M.Kom."
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                            required
                                        />
                                        {form.errors.nama && (
                                            <p className="mt-1 text-xs text-rose-600">{form.errors.nama}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Jabatan Akademik
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.jabatan_akademik}
                                            onChange={(e) => form.setData('jabatan_akademik', e.target.value)}
                                            placeholder="Contoh: Lektor Kepala, Guru Besar, Kaprodi"
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Pendidikan Terakhir
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.pendidikan_terakhir}
                                            onChange={(e) => form.setData('pendidikan_terakhir', e.target.value)}
                                            placeholder="S3 Ilmu Komputer"
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Program Studi <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.program_studi}
                                            onChange={(e) => form.setData('program_studi', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                            required
                                        />
                                        {form.errors.program_studi && (
                                            <p className="mt-1 text-xs text-rose-600">{form.errors.program_studi}</p>
                                        )}
                                    </div>

                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Fakultas <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.fakultas}
                                            onChange={(e) => form.setData('fakultas', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                            required
                                        />
                                        {form.errors.fakultas && (
                                            <p className="mt-1 text-xs text-rose-600">{form.errors.fakultas}</p>
                                        )}
                                    </div>

                                    <div className="md:col-span-2">
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Lokasi Ruangan
                                        </label>
                                        <input
                                            type="text"
                                            value={form.data.lokasi_ruangan}
                                            onChange={(e) => form.setData('lokasi_ruangan', e.target.value)}
                                            placeholder="Gedung Fasilkom Lt. 2 · R.204"
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* Kategori 2: Kontak & Tautan Akademik */}
                            <section className="space-y-4">
                                <h3 className="border-b border-slate-100 pb-2 text-sm font-bold text-[#521BA6]">
                                    2. Kontak &amp; Tautan Akademik
                                </h3>
                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Email <span className="text-rose-500">*</span>
                                        </label>
                                        <input
                                            type="email"
                                            value={form.data.email}
                                            onChange={(e) => form.setData('email', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                            required
                                        />
                                        {form.errors.email && (
                                            <p className="mt-1 text-xs text-rose-600">{form.errors.email}</p>
                                        )}
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Tautan Google Scholar
                                        </label>
                                        <input
                                            type="url"
                                            value={form.data.tautan_scholar}
                                            onChange={(e) => form.setData('tautan_scholar', e.target.value)}
                                            placeholder="https://scholar.google.com/..."
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Tautan SINTA
                                        </label>
                                        <input
                                            type="url"
                                            value={form.data.tautan_sinta}
                                            onChange={(e) => form.setData('tautan_sinta', e.target.value)}
                                            placeholder="https://sinta.kemdikbud.go.id/..."
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Tautan LinkedIn
                                        </label>
                                        <input
                                            type="url"
                                            value={form.data.tautan_linkedin}
                                            onChange={(e) => form.setData('tautan_linkedin', e.target.value)}
                                            placeholder="https://linkedin.com/in/..."
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* Kategori 3: Metrik & Kepakaran */}
                            <section className="space-y-4">
                                <h3 className="border-b border-slate-100 pb-2 text-sm font-bold text-[#521BA6]">
                                    3. Metrik &amp; Kepakaran
                                </h3>
                                <div className="grid gap-4 md:grid-cols-4">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Jumlah Publikasi
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={form.data.jumlah_publikasi}
                                            onChange={(e) => form.setData('jumlah_publikasi', Number(e.target.value))}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Jumlah Scopus
                                        </label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={form.data.jumlah_scopus}
                                            onChange={(e) => form.setData('jumlah_scopus', Number(e.target.value))}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Peringkat SINTA
                                        </label>
                                        <select
                                            value={form.data.peringkat_sinta}
                                            onChange={(e) => form.setData('peringkat_sinta', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        >
                                            <option value="">-- Pilih --</option>
                                            {OPSI_SINTA.map((sinta) => (
                                                <option key={sinta} value={sinta}>
                                                    {sinta}
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">H-Index</label>
                                        <input
                                            type="number"
                                            min={0}
                                            value={form.data.h_index}
                                            onChange={(e) => form.setData('h_index', Number(e.target.value))}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>
                                </div>

                                <div>
                                    <label className="mb-1.5 block text-xs font-semibold text-slate-700">
                                        Kategori Lomba (Multi-tag)
                                    </label>
                                    <div className="flex flex-wrap gap-2">
                                        {OPSI_KATEGORI_LOMBA.map((kat) => {
                                            const aktif = (form.data.kategori_lomba ?? []).includes(kat);
                                            return (
                                                <button
                                                    key={kat}
                                                    type="button"
                                                    onClick={() => toggleKategoriLomba(kat)}
                                                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                                        aktif
                                                            ? 'bg-[#6D28D0] text-white'
                                                            : 'border border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                                                    }`}
                                                >
                                                    {kat}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                <div className="grid gap-4 md:grid-cols-2">
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Fokus Riset
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={form.data.fokus_riset}
                                            onChange={(e) => form.setData('fokus_riset', e.target.value)}
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="mb-1 block text-xs font-semibold text-slate-700">
                                            Keahlian
                                        </label>
                                        <textarea
                                            rows={3}
                                            value={form.data.keahlian}
                                            onChange={(e) => form.setData('keahlian', e.target.value)}
                                            placeholder="Machine Learning, UI/UX, IoT..."
                                            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </section>

                            {/* Kategori 4: Publikasi Terpilih (Repeater Dinamis) */}
                            <section className="space-y-3">
                                <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                                    <h3 className="text-sm font-bold text-[#521BA6]">4. Publikasi Terpilih</h3>
                                    <button
                                        type="button"
                                        onClick={tambahPublikasi}
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#B8F818] px-3 py-1.5 text-xs font-bold text-[#521BA6] hover:brightness-95"
                                    >
                                        <Plus className="h-3.5 w-3.5" />
                                        <span>Tambah Publikasi</span>
                                    </button>
                                </div>

                                {(form.data.publikasi_terpilih ?? []).length === 0 ? (
                                    <p className="rounded-xl border border-dashed border-slate-200 py-4 text-center text-xs text-slate-500">
                                        Belum ada publikasi terpilih. Klik &quot;+ Tambah Publikasi&quot; untuk menambahkan.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {form.data.publikasi_terpilih.map((pub, idx) => (
                                            <div
                                                key={idx}
                                                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5"
                                            >
                                                <div className="mb-2 flex items-center justify-between">
                                                    <span className="text-xs font-bold text-slate-700">
                                                        Publikasi #{idx + 1}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => hapusPublikasi(idx)}
                                                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                                                    >
                                                        <Trash2 className="h-3.5 w-3.5" />
                                                        <span>Hapus</span>
                                                    </button>
                                                </div>
                                                <div className="grid gap-3 md:grid-cols-2">
                                                    <div className="md:col-span-2">
                                                        <input
                                                            type="text"
                                                            value={pub.judul}
                                                            onChange={(e) => ubahPublikasi(idx, 'judul', e.target.value)}
                                                            placeholder="Judul Publikasi *"
                                                            className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-[#6D28D0] focus:outline-none"
                                                            required
                                                        />
                                                    </div>
                                                    <input
                                                        type="text"
                                                        value={pub.indeks_akreditasi}
                                                        onChange={(e) =>
                                                            ubahPublikasi(idx, 'indeks_akreditasi', e.target.value)
                                                        }
                                                        placeholder="Indeks Akreditasi (mis. Scopus Q1 / SINTA 2) *"
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-[#6D28D0] focus:outline-none"
                                                        required
                                                    />
                                                    <input
                                                        type="text"
                                                        value={pub.nama_jurnal}
                                                        onChange={(e) =>
                                                            ubahPublikasi(idx, 'nama_jurnal', e.target.value)
                                                        }
                                                        placeholder="Nama Jurnal / Konferensi *"
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-[#6D28D0] focus:outline-none"
                                                        required
                                                    />
                                                    <input
                                                        type="number"
                                                        min={1950}
                                                        max={2100}
                                                        value={pub.tahun}
                                                        onChange={(e) =>
                                                            ubahPublikasi(idx, 'tahun', Number(e.target.value))
                                                        }
                                                        placeholder="Tahun *"
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-[#6D28D0] focus:outline-none"
                                                        required
                                                    />
                                                    <input
                                                        type="url"
                                                        value={pub.tautan_publikasi ?? ''}
                                                        onChange={(e) =>
                                                            ubahPublikasi(idx, 'tautan_publikasi', e.target.value)
                                                        }
                                                        placeholder="Tautan Publikasi (opsional)"
                                                        className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-sm focus:border-[#6D28D0] focus:outline-none"
                                                    />
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </section>

                            <div className="flex items-center justify-end gap-3 border-t border-slate-200 pt-4">
                                <button
                                    type="button"
                                    onClick={tutupModalForm}
                                    className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={form.processing}
                                    className="rounded-xl bg-[#6D28D0] px-5 py-2 text-sm font-semibold text-white hover:bg-[#521BA6] disabled:opacity-60"
                                >
                                    {form.processing
                                        ? 'Menyimpan...'
                                        : dosenDiedit
                                        ? 'Simpan Perubahan'
                                        : 'Simpan Dosen'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Modal Detail Preview (Read-Only) */}
            {dosenDetail && (
                <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-slate-900/55 p-4 backdrop-blur-xs">
                    <div className="my-8 w-full max-w-3xl rounded-2xl bg-white shadow-xl">
                        <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
                            <h2 className="text-lg font-bold text-slate-900">Detail Informasi Dosen</h2>
                            <button
                                type="button"
                                onClick={() => setDosenDetail(null)}
                                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        <div className="space-y-5 p-6 text-sm">
                            <div className="flex flex-wrap items-center gap-4">
                                {dosenDetail.foto_url ? (
                                    <img
                                        src={dosenDetail.foto_url}
                                        alt={dosenDetail.nama}
                                        className="h-20 w-20 rounded-full object-cover ring-2 ring-[#6D28D0]/25"
                                    />
                                ) : (
                                    <div className="grid h-20 w-20 place-items-center rounded-full bg-[#6D28D0]/10 text-xl font-bold text-[#6D28D0]">
                                        {dosenDetail.nama?.slice(0, 2).toUpperCase()}
                                    </div>
                                )}
                                <div>
                                    <h3 className="text-xl font-bold text-slate-900">{dosenDetail.nama}</h3>
                                    <p className="text-slate-600">
                                        NIP: {dosenDetail.nip}
                                        {dosenDetail.jabatan_akademik ? ` · ${dosenDetail.jabatan_akademik}` : ''}
                                    </p>
                                    <p className="text-xs text-slate-500">
                                        {dosenDetail.program_studi} — {dosenDetail.fakultas}
                                    </p>
                                </div>
                            </div>

                            <div className="grid gap-3 rounded-xl bg-slate-50 p-4 md:grid-cols-2">
                                <div className="flex items-center gap-2 text-slate-700">
                                    <Mail className="h-4 w-4 text-[#6D28D0]" />
                                    <span>{dosenDetail.email}</span>
                                </div>
                                {dosenDetail.lokasi_ruangan && (
                                    <div className="flex items-center gap-2 text-slate-700">
                                        <MapPin className="h-4 w-4 text-[#6D28D0]" />
                                        <span>{dosenDetail.lokasi_ruangan}</span>
                                    </div>
                                )}
                                {dosenDetail.pendidikan_terakhir && (
                                    <div className="flex items-center gap-2 text-slate-700">
                                        <GraduationCap className="h-4 w-4 text-[#6D28D0]" />
                                        <span>Pendidikan: {dosenDetail.pendidikan_terakhir}</span>
                                    </div>
                                )}
                                <div className="flex items-center gap-2 text-slate-700">
                                    <Award className="h-4 w-4 text-[#6D28D0]" />
                                    <span>
                                        Publikasi: {dosenDetail.jumlah_publikasi} · Scopus: {dosenDetail.jumlah_scopus}{' '}
                                        · H-Index: {dosenDetail.h_index}
                                        {dosenDetail.peringkat_sinta ? ` · ${dosenDetail.peringkat_sinta}` : ''}
                                    </span>
                                </div>
                            </div>

                            {(dosenDetail.tautan_scholar ||
                                dosenDetail.tautan_sinta ||
                                dosenDetail.tautan_linkedin) && (
                                <div className="flex flex-wrap gap-2">
                                    {dosenDetail.tautan_scholar && (
                                        <a
                                            href={dosenDetail.tautan_scholar}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#521BA6] hover:bg-slate-50"
                                        >
                                            Google Scholar <ExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                    {dosenDetail.tautan_sinta && (
                                        <a
                                            href={dosenDetail.tautan_sinta}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#521BA6] hover:bg-slate-50"
                                        >
                                            SINTA <ExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                    {dosenDetail.tautan_linkedin && (
                                        <a
                                            href={dosenDetail.tautan_linkedin}
                                            target="_blank"
                                            rel="noreferrer"
                                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#521BA6] hover:bg-slate-50"
                                        >
                                            LinkedIn <ExternalLink className="h-3 w-3" />
                                        </a>
                                    )}
                                </div>
                            )}

                            {(dosenDetail.fokus_riset || dosenDetail.keahlian) && (
                                <div className="grid gap-4 md:grid-cols-2">
                                    {dosenDetail.fokus_riset && (
                                        <div>
                                            <h4 className="mb-1 text-xs font-bold text-slate-500 uppercase">
                                                Fokus Riset
                                            </h4>
                                            <p className="text-slate-700">{dosenDetail.fokus_riset}</p>
                                        </div>
                                    )}
                                    {dosenDetail.keahlian && (
                                        <div>
                                            <h4 className="mb-1 text-xs font-bold text-slate-500 uppercase">
                                                Keahlian
                                            </h4>
                                            <p className="text-slate-700">{dosenDetail.keahlian}</p>
                                        </div>
                                    )}
                                </div>
                            )}

                            {(dosenDetail.publikasi_terpilih ?? []).length > 0 && (
                                <div>
                                    <h4 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-500 uppercase">
                                        <BookOpen className="h-3.5 w-3.5" /> Publikasi Terpilih
                                    </h4>
                                    <div className="space-y-2">
                                        {dosenDetail.publikasi_terpilih.map((pub, idx) => (
                                            <div key={idx} className="rounded-xl border border-slate-200 p-3">
                                                <div className="font-semibold text-slate-900">{pub.judul}</div>
                                                <div className="mt-0.5 text-xs text-slate-600">
                                                    {pub.nama_jurnal} · {pub.tahun} · {pub.indeks_akreditasi}
                                                </div>
                                                {pub.tautan_publikasi && (
                                                    <a
                                                        href={pub.tautan_publikasi}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#6D28D0] hover:underline"
                                                    >
                                                        Buka Tautan <ExternalLink className="h-3 w-3" />
                                                    </a>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {/* Modal Konfirmasi Hapus */}
            {dosenDihapus && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/55 p-4 backdrop-blur-xs">
                    <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
                        <h3 className="text-base font-bold text-slate-900">Hapus Informasi Dosen?</h3>
                        <p className="mt-2 text-sm text-slate-600">
                            Data dosen <strong>{dosenDihapus.nama}</strong> akan dihapus permanen. Tindakan ini tidak
                            dapat dibatalkan.
                        </p>
                        <div className="mt-5 flex justify-end gap-2.5">
                            <button
                                type="button"
                                onClick={() => setDosenDihapus(null)}
                                className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                            >
                                Batal
                            </button>
                            <button
                                type="button"
                                onClick={konfirmasiHapus}
                                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                            >
                                Ya, Hapus
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
