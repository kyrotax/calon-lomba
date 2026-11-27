import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        nama: '',
        nama_organisasi: '',
        email: '',
        telepon: '+62',
        password: '',
        password_confirmation: '',
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/vendor/register');
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
            <Head title="Daftar Akun Vendor - CaLo" />

            <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-sm">
                <div className="mb-6 flex items-center gap-3">
                    <span
                        className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-black text-[#B8F818]"
                        style={{ background: 'linear-gradient(135deg, #6D28D0 0%, #521BA6 100%)' }}
                    >
                        CL
                    </span>
                    <div>
                        <h1 className="text-lg font-extrabold text-[#0F172A]">Daftar Portal Vendor</h1>
                        <p className="text-xs text-[#64748B]">Publikasikan lomba & jangkau mahasiswa</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                            Nama Penanggung Jawab
                        </label>
                        <input
                            type="text"
                            value={data.nama}
                            onChange={(e) => setData('nama', e.target.value)}
                            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            required
                        />
                        {errors.nama && <p className="mt-1 text-xs text-rose-600">{errors.nama}</p>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                            Nama Organisasi / Penyelenggara
                        </label>
                        <input
                            type="text"
                            value={data.nama_organisasi}
                            onChange={(e) => setData('nama_organisasi', e.target.value)}
                            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            required
                        />
                        {errors.nama_organisasi && (
                            <p className="mt-1 text-xs text-rose-600">{errors.nama_organisasi}</p>
                        )}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">Email Resmi</label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            required
                        />
                        {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email}</p>}
                    </div>

                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">
                            Nomor Telepon / WhatsApp (+62)
                        </label>
                        <input
                            type="text"
                            value={data.telepon}
                            onChange={(e) => setData('telepon', e.target.value)}
                            placeholder="+6281234567890"
                            className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                            required
                        />
                        {errors.telepon && <p className="mt-1 text-xs text-rose-600">{errors.telepon}</p>}
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">Kata Sandi</label>
                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                required
                            />
                        </div>
                        <div>
                            <label className="mb-1 block text-xs font-semibold text-[#334155]">Konfirmasi Sandi</label>
                            <input
                                type="password"
                                value={data.password_confirmation}
                                onChange={(e) => setData('password_confirmation', e.target.value)}
                                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2 text-sm focus:border-[#6D28D0] focus:outline-none"
                                required
                            />
                        </div>
                    </div>
                    {errors.password && <p className="text-xs text-rose-600">{errors.password}</p>}

                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full rounded-xl bg-[#6D28D0] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#521BA6] disabled:opacity-50"
                    >
                        {processing ? 'Mendaftarkan...' : 'Daftar & Kirim OTP'}
                    </button>
                </form>

                <p className="mt-5 text-center text-xs text-[#64748B]">
                    Sudah punya akun?{' '}
                    <Link href="/login" className="font-semibold text-[#6D28D0] hover:underline">
                        Masuk di sini
                    </Link>
                </p>
            </div>
        </div>
    );
}
