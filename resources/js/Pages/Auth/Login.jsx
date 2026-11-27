import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import { LogIn, ArrowLeft } from 'lucide-react';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        kata_sandi: '',
        ingat_saya: false,
    });

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10 text-[#0F172A]">
            <Head title="Masuk - CaLo" />

            <div className="w-full max-w-md">
                <div className="mb-6 flex items-center justify-center gap-3">
                    <div
                        className="grid h-11 w-11 place-items-center rounded-xl bg-[#B8F818] text-base font-extrabold tracking-tight text-[#521BA6]"
                        style={{ boxShadow: '0 3px 0 #3E1282' }}
                    >
                        CL
                    </div>
                    <div>
                        <div className="text-xl font-extrabold text-[#0F172A]">CaLo</div>
                        <div className="text-xs font-medium text-[#64748B]">Platform Informasi & Registrasi Lomba</div>
                    </div>
                </div>

                <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 shadow-sm sm:p-8">
                    <h1 className="text-lg font-bold text-[#0F172A]">Masuk ke Akun Anda</h1>
                    <p className="mt-1 text-xs text-[#64748B]">
                        Gunakan email dan kata sandi yang terdaftar untuk melanjutkan.
                    </p>

                    <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                        <div>
                            <label htmlFor="email" className="mb-1 block text-xs font-semibold text-[#0F172A]">
                                Email
                            </label>
                            <input
                                id="email"
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@kampus.ac.id"
                                required
                                autoFocus
                                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#6D28D0] focus:outline-none"
                            />
                            {errors.email && <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.email}</p>}
                        </div>

                        <div>
                            <label htmlFor="kata_sandi" className="mb-1 block text-xs font-semibold text-[#0F172A]">
                                Kata Sandi
                            </label>
                            <input
                                id="kata_sandi"
                                type="password"
                                value={data.kata_sandi}
                                onChange={(e) => setData('kata_sandi', e.target.value)}
                                placeholder="••••••••"
                                required
                                className="w-full rounded-xl border border-[#E2E8F0] px-3.5 py-2.5 text-sm text-[#0F172A] placeholder:text-[#64748B] focus:border-[#6D28D0] focus:outline-none"
                            />
                            {errors.kata_sandi && (
                                <p className="mt-1.5 text-xs font-medium text-rose-600">{errors.kata_sandi}</p>
                            )}
                        </div>

                        <label className="flex items-center gap-2 text-xs text-[#475569]">
                            <input
                                type="checkbox"
                                checked={data.ingat_saya}
                                onChange={(e) => setData('ingat_saya', e.target.checked)}
                                className="h-4 w-4 rounded border-[#CBD5E1] text-[#6D28D0] focus:ring-[#6D28D0]"
                            />
                            <span>Ingat saya</span>
                        </label>

                        <button
                            type="submit"
                            disabled={processing}
                            className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#6D28D0] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#521BA6] disabled:opacity-50"
                        >
                            <LogIn className="h-4 w-4" />
                            <span>{processing ? 'Memproses...' : 'Masuk'}</span>
                        </button>
                    </form>

                    <div className="mt-6 border-t border-[#E2E8F0] pt-4 text-center">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] hover:text-[#6D28D0]"
                        >
                            <ArrowLeft className="h-3.5 w-3.5" />
                            <span>Kembali ke Beranda</span>
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );
}
