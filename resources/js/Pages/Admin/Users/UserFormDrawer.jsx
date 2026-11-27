import React, { useEffect, useState } from 'react';
import { useForm, router } from '@inertiajs/react';
import SlideOverDrawer from '@/Components/Admin/SlideOverDrawer';

export default function UserFormDrawer({ terbuka, onTutup, pengguna }) {
    const modeEdit = Boolean(pengguna);
    const [kataSandiBaru, setKataSandiBaru] = useState('');
    const [pesanReset, setPesanReset] = useState('');

    const { data, setData, post, put, processing, errors, reset, clearErrors } = useForm({
        nama: '',
        email: '',
        peran: 'mahasiswa',
        no_hp: '',
        kata_sandi: '',
        nama_organisasi: '',
        nim: '',
        prodi: '',
        fakultas: '',
        angkatan: new Date().getFullYear(),
    });

    useEffect(() => {
        clearErrors();
        setKataSandiBaru('');
        setPesanReset('');
        if (pengguna) {
            setData({
                nama: pengguna.nama || '',
                email: pengguna.email || '',
                peran: pengguna.peran || 'mahasiswa',
                no_hp: pengguna.no_hp || '',
                kata_sandi: '',
                nama_organisasi: pengguna.nama_organisasi || '',
                nim: pengguna.nim || '',
                prodi: pengguna.prodi || '',
                fakultas: pengguna.fakultas || '',
                angkatan: pengguna.angkatan || new Date().getFullYear(),
            });
        } else {
            reset();
        }
    }, [pengguna, terbuka]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (modeEdit) {
            put(`/admin/users/${pengguna.id}`, {
                preserveScroll: true,
                onSuccess: () => onTutup(),
            });
        } else {
            post('/admin/users', {
                preserveScroll: true,
                onSuccess: () => onTutup(),
            });
        }
    };

    const handleResetPassword = (e) => {
        e.preventDefault();
        if (!pengguna || kataSandiBaru.length < 8) return;
        router.patch(
            `/admin/users/${pengguna.id}/reset-password`,
            { kata_sandi: kataSandiBaru },
            {
                preserveScroll: true,
                onSuccess: () => {
                    setKataSandiBaru('');
                    setPesanReset('Kata sandi berhasil direset.');
                },
            }
        );
    };

    return (
        <SlideOverDrawer
            terbuka={terbuka}
            onTutup={onTutup}
            judul={modeEdit ? 'Edit Akun Pengguna' : 'Tambah Akun Baru'}
            subjudul={modeEdit ? `Memperbarui data ${pengguna?.nama}` : 'Buat akun Mahasiswa, Vendor, atau Admin.'}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Nama Lengkap</label>
                    <input
                        type="text"
                        value={data.nama}
                        onChange={(e) => setData('nama', e.target.value)}
                        className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                        required
                    />
                    {errors.nama && <p className="mt-1 text-xs text-rose-600">{errors.nama}</p>}
                </div>

                <div>
                    <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Email</label>
                    <input
                        type="email"
                        value={data.email}
                        onChange={(e) => setData('email', e.target.value)}
                        className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                        required
                    />
                    {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Peran</label>
                        <select
                            value={data.peran}
                            onChange={(e) => setData('peran', e.target.value)}
                            className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                        >
                            <option value="mahasiswa">Mahasiswa</option>
                            <option value="vendor">Vendor</option>
                            <option value="admin">Admin</option>
                        </select>
                        {errors.peran && <p className="mt-1 text-xs text-rose-600">{errors.peran}</p>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#0F172A]">No. HP (+62)</label>
                        <input
                            type="text"
                            value={data.no_hp}
                            onChange={(e) => setData('no_hp', e.target.value)}
                            placeholder="+6281234567890"
                            className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                        />
                        {errors.no_hp && <p className="mt-1 text-xs text-rose-600">{errors.no_hp}</p>}
                    </div>
                </div>

                {!modeEdit && (
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Kata Sandi</label>
                        <input
                            type="password"
                            value={data.kata_sandi}
                            onChange={(e) => setData('kata_sandi', e.target.value)}
                            minLength={8}
                            required
                            className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                        />
                        {errors.kata_sandi && <p className="mt-1 text-xs text-rose-600">{errors.kata_sandi}</p>}
                    </div>
                )}

                {data.peran === 'vendor' && (
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#0F172A]">Nama Organisasi</label>
                        <input
                            type="text"
                            value={data.nama_organisasi}
                            onChange={(e) => setData('nama_organisasi', e.target.value)}
                            className="w-full rounded-xl border border-[#E2E8F0] px-3 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                        />
                    </div>
                )}

                {data.peran === 'mahasiswa' && (
                    <div className="space-y-3 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5">
                        <div className="text-xs font-bold text-[#0F172A]">Profil Akademik Mahasiswa</div>
                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#475569]">NIM</label>
                                <input
                                    type="text"
                                    value={data.nim}
                                    onChange={(e) => setData('nim', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm focus:border-[#6D28D0] focus:outline-none"
                                />
                                {errors.nim && <p className="mt-1 text-xs text-rose-600">{errors.nim}</p>}
                            </div>
                            <div>
                                <label className="mb-1 block text-xs font-semibold text-[#475569]">Angkatan</label>
                                <input
                                    type="number"
                                    value={data.angkatan}
                                    onChange={(e) => setData('angkatan', e.target.value)}
                                    required
                                    className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm focus:border-[#6D28D0] focus:outline-none"
                                />
                                {errors.angkatan && <p className="mt-1 text-xs text-rose-600">{errors.angkatan}</p>}
                            </div>
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#475569]">Program Studi</label>
                            <input
                                type="text"
                                value={data.prodi}
                                onChange={(e) => setData('prodi', e.target.value)}
                                required
                                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm focus:border-[#6D28D0] focus:outline-none"
                            />
                            {errors.prodi && <p className="mt-1 text-xs text-rose-600">{errors.prodi}</p>}
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#475569]">Fakultas</label>
                            <input
                                type="text"
                                value={data.fakultas}
                                onChange={(e) => setData('fakultas', e.target.value)}
                                required
                                className="w-full rounded-xl border border-[#E2E8F0] bg-white px-3 py-1.5 text-sm focus:border-[#6D28D0] focus:outline-none"
                            />
                            {errors.fakultas && <p className="mt-1 text-xs text-rose-600">{errors.fakultas}</p>}
                        </div>
                    </div>
                )}

                <div className="flex justify-end gap-2 pt-2">
                    <button
                        type="button"
                        onClick={onTutup}
                        className="rounded-xl border border-[#E2E8F0] px-4 py-2 text-xs font-semibold text-[#475569] hover:bg-slate-50"
                    >
                        Batal
                    </button>
                    <button
                        type="submit"
                        disabled={processing}
                        className="rounded-xl bg-[#6D28D0] px-4 py-2 text-xs font-semibold text-white hover:bg-[#521BA6] disabled:opacity-50"
                    >
                        {processing ? 'Menyimpan...' : modeEdit ? 'Simpan Perubahan' : 'Buat Akun'}
                    </button>
                </div>
            </form>

            {modeEdit && (
                <form onSubmit={handleResetPassword} className="mt-6 space-y-3 border-t border-[#E2E8F0] pt-5">
                    <div className="text-xs font-bold text-[#0F172A]">Reset Kata Sandi</div>
                    <div className="flex gap-2">
                        <input
                            type="password"
                            value={kataSandiBaru}
                            onChange={(e) => setKataSandiBaru(e.target.value)}
                            placeholder="Kata sandi baru (min. 8 karakter)"
                            minLength={8}
                            className="flex-1 rounded-xl border border-[#E2E8F0] px-3 py-2 text-xs focus:border-[#6D28D0] focus:outline-none"
                        />
                        <button
                            type="submit"
                            className="rounded-xl border border-[#6D28D0] px-3.5 py-2 text-xs font-semibold text-[#6D28D0] hover:bg-[#F5F3FF]"
                        >
                            Reset
                        </button>
                    </div>
                    {pesanReset && <p className="text-xs font-medium text-emerald-700">{pesanReset}</p>}
                </form>
            )}
        </SlideOverDrawer>
    );
}
