import React, { useState } from 'react';
import { Head, router } from '@inertiajs/react';
import AdminLayout from '@/Layouts/AdminLayout';
import UserFormDrawer from './UserFormDrawer';
import { Plus, Pencil, Search, UserCheck, UserX } from 'lucide-react';

export default function Index({ pengguna, filter }) {
    const [cari, setCari] = useState(filter?.cari || '');
    const [drawerTerbuka, setDrawerTerbuka] = useState(false);
    const [penggunaTerpilih, setPenggunaTerpilih] = useState(null);

    const tabsPeran = [
        { kunci: 'semua', label: 'Semua' },
        { kunci: 'mahasiswa', label: 'Mahasiswa' },
        { kunci: 'vendor', label: 'Vendor' },
        { kunci: 'admin', label: 'Admin' },
    ];

    const terapkanFilter = (paramsBaru) => {
        router.get(
            '/admin/users',
            {
                peran: filter?.peran || 'semua',
                cari,
                per_halaman: filter?.per_halaman || 20,
                ...paramsBaru,
            },
            { preserveState: true, replace: true }
        );
    };

    const bukaTambah = () => {
        setPenggunaTerpilih(null);
        setDrawerTerbuka(true);
    };

    const bukaEdit = (item) => {
        setPenggunaTerpilih(item);
        setDrawerTerbuka(true);
    };

    const toggleAktif = (item) => {
        router.patch(`/admin/users/${item.id}/toggle-active`, {}, { preserveScroll: true });
    };

    const labelPeran = {
        mahasiswa: 'Mahasiswa',
        vendor: 'Vendor',
        admin: 'Admin',
    };

    return (
        <AdminLayout
            judul="Kelola Akun"
            subjudul="Manajemen akun Mahasiswa, Vendor, dan Admin (tanpa role Dosen)."
            aksiAtas={
                <button
                    type="button"
                    onClick={bukaTambah}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#6D28D0] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#521BA6]"
                >
                    <Plus className="h-4 w-4" />
                    <span>Tambah Akun</span>
                </button>
            }
        >
            <Head title="Kelola Akun - Admin CaLo" />

            <div className="rounded-2xl border border-[#E2E8F0] bg-white">
                {/* Baris 1: Filter Chip */}
                <div className="flex flex-wrap items-center gap-2 border-b border-[#E2E8F0] px-5 py-3.5">
                    {tabsPeran.map((tab) => {
                        const aktif = (filter?.peran || 'semua') === tab.kunci;
                        return (
                            <button
                                key={tab.kunci}
                                type="button"
                                onClick={() => terapkanFilter({ peran: tab.kunci, page: 1 })}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                                    aktif
                                        ? 'bg-[#6D28D0] text-white'
                                        : 'bg-[#F1F5F9] text-[#475569] hover:bg-slate-200'
                                }`}
                            >
                                {tab.label}
                            </button>
                        );
                    })}
                </div>

                {/* Baris 2: Kontrol Tabel */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] px-5 py-3">
                    <div className="flex items-center gap-2 text-xs text-[#475569]">
                        <span>Tampilkan</span>
                        <select
                            value={filter?.per_halaman || 20}
                            onChange={(e) => terapkanFilter({ per_halaman: Number(e.target.value), page: 1 })}
                            aria-label="Jumlah baris per halaman"
                            className="rounded-lg border border-[#E2E8F0] bg-white px-2.5 py-1.5 text-xs font-semibold text-[#0F172A]"
                        >
                            {[5, 10, 20, 25, 50].map((n) => (
                                <option key={n} value={n}>
                                    {n}
                                </option>
                            ))}
                        </select>
                        <span>baris</span>
                    </div>

                    <form
                        onSubmit={(e) => {
                            e.preventDefault();
                            terapkanFilter({ cari, page: 1 });
                        }}
                        className="relative w-full sm:w-72"
                    >
                        <Search className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#64748B]" />
                        <input
                            type="text"
                            value={cari}
                            onChange={(e) => setCari(e.target.value)}
                            placeholder="Cari nama, email, NIM, organisasi..."
                            className="w-full rounded-xl border border-[#E2E8F0] py-1.5 pr-3 pl-8 text-xs text-[#0F172A] placeholder:text-[#64748B] focus:border-[#6D28D0] focus:outline-none"
                        />
                    </form>
                </div>

                {/* Tabel */}
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-xs font-semibold text-[#475569]">
                            <tr>
                                <th className="px-5 py-3">Nama</th>
                                <th className="px-5 py-3">Peran</th>
                                <th className="px-5 py-3">Identitas / Organisasi</th>
                                <th className="px-5 py-3">Status</th>
                                <th className="px-5 py-3 text-right">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E2E8F0]">
                            {pengguna.data.length === 0 ? (
                                <tr>
                                    <td colSpan={5} className="px-5 py-10 text-center text-xs text-[#64748B]">
                                        Tidak ada akun yang cocok dengan filter saat ini.
                                    </td>
                                </tr>
                            ) : (
                                pengguna.data.map((item) => (
                                    <tr key={item.id} className="hover:bg-slate-50/70">
                                        <td className="px-5 py-3.5">
                                            <div className="font-semibold text-[#0F172A]">{item.nama}</div>
                                            <div className="text-xs text-[#64748B]">{item.email}</div>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span className="inline-flex rounded-full bg-[#F5F3FF] px-2.5 py-0.5 text-xs font-semibold text-[#6D28D0]">
                                                {labelPeran[item.peran] || item.peran}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5 text-xs text-[#475569]">
                                            {item.peran === 'mahasiswa' ? (
                                                <div>
                                                    <span className="font-semibold text-[#0F172A]">{item.nim || '-'}</span>
                                                    {item.prodi && <span> · {item.prodi}</span>}
                                                </div>
                                            ) : item.peran === 'vendor' ? (
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <span>{item.nama_organisasi || '-'}</span>
                                                    <span
                                                        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                                                            item.otp_terverifikasi
                                                                ? 'bg-emerald-50 text-emerald-700'
                                                                : 'bg-amber-50 text-amber-700'
                                                        }`}
                                                    >
                                                        {item.otp_terverifikasi ? 'OTP Terverifikasi' : 'Belum OTP'}
                                                    </span>
                                                </div>
                                            ) : (
                                                <span>Administrator Sistem</span>
                                            )}
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <span
                                                className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                                                    item.status_aktif
                                                        ? 'bg-emerald-50 text-emerald-700'
                                                        : 'bg-rose-50 text-rose-700'
                                                }`}
                                            >
                                                {item.status_aktif ? 'Aktif' : 'Nonaktif'}
                                            </span>
                                        </td>
                                        <td className="px-5 py-3.5">
                                            <div className="flex items-center justify-end gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => bukaEdit(item)}
                                                    aria-label={`Edit akun ${item.nama}`}
                                                    title="Edit Akun"
                                                    className="rounded-lg border border-[#E2E8F0] p-1.5 text-[#475569] hover:border-[#6D28D0] hover:text-[#6D28D0]"
                                                >
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => toggleAktif(item)}
                                                    aria-label={item.status_aktif ? `Nonaktifkan ${item.nama}` : `Aktifkan ${item.nama}`}
                                                    title={item.status_aktif ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                                                    className={`rounded-lg border border-[#E2E8F0] p-1.5 ${
                                                        item.status_aktif
                                                            ? 'text-rose-600 hover:border-rose-300 hover:bg-rose-50'
                                                            : 'text-emerald-600 hover:border-emerald-300 hover:bg-emerald-50'
                                                    }`}
                                                >
                                                    {item.status_aktif ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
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
                {pengguna.links && pengguna.links.length > 3 && (
                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E2E8F0] px-5 py-3 text-xs text-[#64748B]">
                        <span>
                            Menampilkan {pengguna.from || 0}–{pengguna.to || 0} dari {pengguna.total} akun
                        </span>
                        <div className="flex flex-wrap gap-1">
                            {pengguna.links.map((link, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={!link.url}
                                    onClick={() => link.url && router.get(link.url, {}, { preserveState: true })}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                                        link.active
                                            ? 'border-[#6D28D0] bg-[#6D28D0] text-white'
                                            : 'border-[#E2E8F0] bg-white text-[#475569] hover:bg-slate-50 disabled:opacity-40'
                                    }`}
                                />
                            ))}
                        </div>
                    </div>
                )}
            </div>

            <UserFormDrawer
                terbuka={drawerTerbuka}
                onTutup={() => setDrawerTerbuka(false)}
                pengguna={penggunaTerpilih}
            />
        </AdminLayout>
    );
}
