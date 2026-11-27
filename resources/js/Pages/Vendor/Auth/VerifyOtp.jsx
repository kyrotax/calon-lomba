import React, { useEffect, useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';

export default function VerifyOtp({ email, sisaCooldown = 0 }) {
    const { flash } = usePage().props;
    const [cooldown, setCooldown] = useState(sisaCooldown);
    const [pesanResend, setPesanResend] = useState('');

    const { data, setData, post, processing, errors } = useForm({
        kode_otp: '',
    });

    useEffect(() => {
        if (cooldown <= 0) return;
        const timer = setInterval(() => {
            setCooldown((prev) => Math.max(0, prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [cooldown]);

    const handleSubmit = (e) => {
        e.preventDefault();
        post('/vendor/verify-otp');
    };

    const handleResend = () => {
        if (cooldown > 0) return;
        setPesanResend('');
        router.post(
            '/vendor/resend-otp',
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setCooldown(60);
                    setPesanResend('Kode OTP baru telah dikirim.');
                },
            }
        );
    };

    return (
        <div className="flex min-h-screen items-center justify-center bg-[#F8FAFC] px-4 py-10">
            <Head title="Verifikasi OTP Email - Vendor CaLo" />

            <div className="w-full max-w-md rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-sm">
                <h1 className="text-lg font-extrabold text-[#0F172A]">Verifikasi Email Vendor</h1>
                <p className="mt-1 text-xs text-[#64748B]">
                    Masukkan 6 digit kode OTP yang telah dikirim ke <span className="font-semibold text-[#0F172A]">{email}</span>.
                </p>

                {flash?.success && (
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                        {flash.success}
                    </div>
                )}

                {pesanResend && (
                    <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-800">
                        {pesanResend}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="mt-5 space-y-4">
                    <div>
                        <label className="mb-1 block text-xs font-semibold text-[#334155]">Kode OTP (6 Digit)</label>
                        <input
                            type="text"
                            inputMode="numeric"
                            maxLength={6}
                            value={data.kode_otp}
                            onChange={(e) => setData('kode_otp', e.target.value.replace(/\D/g, ''))}
                            placeholder="000000"
                            className="w-full rounded-xl border border-[#E2E8F0] px-4 py-3 text-center text-xl font-extrabold tracking-[0.4em] text-[#521BA6] focus:border-[#6D28D0] focus:outline-none"
                            required
                        />
                        {errors.kode_otp && <p className="mt-1 text-xs text-rose-600">{errors.kode_otp}</p>}
                    </div>

                    <button
                        type="submit"
                        disabled={processing || data.kode_otp.length !== 6}
                        className="w-full rounded-xl bg-[#6D28D0] px-4 py-2.5 text-sm font-bold text-white transition hover:bg-[#521BA6] disabled:opacity-50"
                    >
                        {processing ? 'Memverifikasi...' : 'Verifikasi OTP'}
                    </button>
                </form>

                <div className="mt-5 flex items-center justify-between text-xs text-[#64748B]">
                    <span>Tidak menerima kode?</span>
                    <button
                        type="button"
                        onClick={handleResend}
                        disabled={cooldown > 0}
                        className="font-bold text-[#6D28D0] hover:underline disabled:cursor-not-allowed disabled:text-slate-400"
                    >
                        {cooldown > 0 ? `Kirim ulang (${cooldown}s)` : 'Kirim Ulang OTP'}
                    </button>
                </div>
            </div>
        </div>
    );
}
