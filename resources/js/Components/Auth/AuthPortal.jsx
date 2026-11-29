import { useEffect, useRef, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { AnimatePresence, motion } from 'motion/react';
import AntigravityGrid from '../AntigravityGrid';
import CaloLogo from '../CaloLogo';
import AuthToast from './AuthToast';

const SMOOTH_ENTER = { duration: 0.28, ease: [0.22, 1, 0.36, 1] };
const VIEW_TRANSITION = { duration: 0.22, ease: [0.22, 1, 0.36, 1] };

const ROLE_CONFIG = {
    student: {
        label: 'MAHASISWA',
        desc: 'Masuk atau daftar akun mahasiswa baru',
        placeholder: 'nama@mahasiswa.ac.id',
        route: '/student/dashboard',
        canSignUp: true,
        registerView: 'registerStudent',
        signUpLabel: 'Daftar Mahasiswa',
        promptText: 'Belum punya akun Mahasiswa?',
    },
    vendor: {
        label: 'VENDOR / PENYELENGGARA',
        desc: 'Masuk atau daftar baru dengan OTP Email',
        placeholder: 'panitia@event.id',
        route: '/vendor/dashboard',
        canSignUp: true,
        registerView: 'registerVendor',
        signUpLabel: 'Daftar Vendor',
        promptText: 'Belum punya akun Vendor?',
    },
    admin: {
        label: 'ADMIN KAMPUS',
        desc: 'Kelola akun, kuota dosen & moderasi lomba',
        placeholder: 'admin@kampus.ac.id',
        route: '/admin/dashboard',
        canSignUp: false,
    },
};

const ROLE_ORDER = ['student', 'vendor', 'admin'];
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_REGEX = /^\+62\d{9,13}$/;

function RoleIcon({ role }) {
    if (role === 'student') {
        return (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0v6m-5-3.5V19a5 5 0 0010 0v-2.5" />
            </svg>
        );
    }
    if (role === 'vendor') {
        return (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 21h8m-4-4v4m-5-9V4h10v8a5 5 0 01-10 0zm10-6h3v2a3 3 0 01-3 3m-10-5H4v2a3 3 0 003 3" />
            </svg>
        );
    }
    return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l7 4v5c0 4.5-3 7.8-7 9-4-1.2-7-4.5-7-9V7l7-4z" />
        </svg>
    );
}

function BackButton({ onClick }) {
    return (
        <button
            type="button"
            onClick={onClick}
            aria-label="Kembali"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-calo-lime text-calo-purple text-xs font-extrabold uppercase tracking-wider hover:bg-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
        >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.8" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            <span>Kembali</span>
        </button>
    );
}

export default function AuthPortal({
    initialView = 'rolePicker',
    initialOtpEmail = '',
    initialResendCooldown = 60,
}) {
    const [view, setView] = useState(initialView);
    const [selectedRole, setSelectedRole] = useState('student');

    // Login state (UC-01, BR-AUTH-04: 5 attempts / 15 min)
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [showLoginPass, setShowLoginPass] = useState(false);
    const [loginErrors, setLoginErrors] = useState({});
    const [failedAttempts, setFailedAttempts] = useState(0);
    const [lockedUntil, setLockedUntil] = useState(0);

    // Student Register state (matching masuk_calo_calon_lomba.html viewRegisterStudent)
    const [stuName, setStuName] = useState('');
    const [stuNim, setStuNim] = useState('');
    const [stuMajor, setStuMajor] = useState('');
    const [stuEmail, setStuEmail] = useState('');
    const [stuPassword, setStuPassword] = useState('');
    const [stuConfirmPassword, setStuConfirmPassword] = useState('');
    const [stuErrors, setStuErrors] = useState({});

    // Vendor Register state (UC-05)
    const [vendorName, setVendorName] = useState('');
    const [vendorOrg, setVendorOrg] = useState('');
    const [vendorJobTitle, setVendorJobTitle] = useState('');
    const [vendorEmail, setVendorEmail] = useState('');
    const [vendorPhone, setVendorPhone] = useState('');
    const [vendorPassword, setVendorPassword] = useState('');
    const [vendorConfirmPassword, setVendorConfirmPassword] = useState('');
    const [showVendorPass, setShowVendorPass] = useState(false);
    const [vendorErrors, setVendorErrors] = useState({});

    // OTP state (BR-OTP-01..03)
    const [otpTargetEmail, setOtpTargetEmail] = useState(initialOtpEmail);
    const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
    const [otpSecondsLeft, setOtpSecondsLeft] = useState(600);
    const [resendCooldown, setResendCooldown] = useState(initialResendCooldown);
    const [otpError, setOtpError] = useState('');
    const otpInputRefs = useRef([]);

    // Toast notification
    const { flash } = usePage().props;
    const [toast, setToast] = useState(null);
    const toastTimerRef = useRef(null);

    const showToast = (message, variant = 'error') => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast({ message, variant });
        toastTimerRef.current = setTimeout(() => setToast(null), 4200);
    };

    useEffect(() => {
        if (flash?.success) {
            showToast(flash.success, 'success');
        } else if (flash?.error) {
            showToast(flash.error, 'error');
        }
    }, [flash?.success, flash?.error]);

    const clearToast = () => {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        setToast(null);
    };

    useEffect(() => {
        return () => {
            if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
        };
    }, []);

    useEffect(() => {
        if (view !== 'otp') return undefined;
        const interval = setInterval(() => {
            setOtpSecondsLeft((s) => (s > 0 ? s - 1 : 0));
            setResendCooldown((c) => (c > 0 ? c - 1 : 0));
        }, 1000);
        return () => clearInterval(interval);
    }, [view]);

    const openLoginForRole = (roleKey) => {
        setSelectedRole(roleKey);
        setLoginErrors({});
        clearToast();
        setView('login');
    };

    const handleLoginSubmit = (e) => {
        e.preventDefault();
        const now = Date.now();
        if (now < lockedUntil) {
            showToast('Terlalu banyak percobaan gagal (HTTP 429). Coba lagi dalam 15 menit.', 'error');
            return;
        }

        const nextErrors = {};
        const trimmedEmail = loginEmail.trim();
        if (!trimmedEmail || !EMAIL_REGEX.test(trimmedEmail) || trimmedEmail.length > 191) {
            nextErrors.email = 'Masukkan format email yang valid (maks. 191 karakter).';
        }
        if (loginPassword.length < 8) {
            nextErrors.password = 'Password minimal 8 karakter.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setLoginErrors(nextErrors);
            const nextAttempts = failedAttempts + 1;
            setFailedAttempts(nextAttempts);
            if (nextAttempts >= 5) {
                setLockedUntil(now + 15 * 60 * 1000);
                showToast('Diblokir sementara 15 menit setelah 5x percobaan gagal (HTTP 429).', 'error');
            } else {
                showToast('Email valid dan password (minimal 8 karakter) wajib diisi.', 'error');
            }
            return;
        }

        setLoginErrors({});
        router.post(
            '/login',
            {
                email: trimmedEmail,
                kata_sandi: loginPassword,
                ingat_saya: false,
            },
            {
                onError: (errors) => {
                    const mapped = {
                        email: errors.email,
                        password: errors.kata_sandi || errors.password,
                    };
                    setLoginErrors(mapped);
                    const firstErr = Object.values(mapped).find(Boolean) || 'Gagal masuk. Periksa email dan kata sandi.';
                    showToast(firstErr, 'error');
                },
            }
        );
    };

    const handleStudentRegisterSubmit = (e) => {
        e.preventDefault();
        const nextErrors = {};
        const name = stuName.trim();
        const nim = stuNim.trim();
        const major = stuMajor.trim();
        const email = stuEmail.trim();

        if (name.length < 2) nextErrors.name = 'Nama lengkap minimal 2 karakter.';
        if (nim.length < 5) nextErrors.nim = 'NIM minimal 5 karakter.';
        if (major.length < 2) nextErrors.major = 'Program Studi wajib diisi.';
        if (!EMAIL_REGEX.test(email) || email.length > 191) nextErrors.email = 'Format email kampus tidak valid.';
        if (stuPassword.length < 8) nextErrors.password = 'Password minimal 8 karakter.';
        if (stuConfirmPassword !== stuPassword) {
            nextErrors.confirmPassword = 'Konfirmasi password tidak cocok dengan password.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setStuErrors(nextErrors);
            const firstErr = Object.values(nextErrors)[0];
            showToast(firstErr, 'error');
            return;
        }

        setStuErrors({});
        router.post(
            '/register',
            {
                nama: name,
                nim,
                prodi: major,
                email: email.toLowerCase(),
                password: stuPassword,
                password_confirmation: stuConfirmPassword,
            },
            {
                preserveScroll: true,
                onError: (errors) => {
                    const mapped = {};
                    if (errors.nama) mapped.name = errors.nama;
                    if (errors.nim) mapped.nim = errors.nim;
                    if (errors.prodi) mapped.major = errors.prodi;
                    if (errors.email) mapped.email = errors.email;
                    if (errors.password) mapped.password = errors.password;
                    if (errors.password_confirmation) mapped.confirmPassword = errors.password_confirmation;
                    setStuErrors(mapped);
                    const firstErr = Object.values(errors)[0];
                    if (firstErr) showToast(firstErr, 'error');
                },
            }
        );
    };

    const handleVendorRegisterSubmit = (e) => {
        e.preventDefault();
        const nextErrors = {};
        const name = vendorName.trim();
        const org = vendorOrg.trim();
        const jobTitle = vendorJobTitle.trim();
        const email = vendorEmail.trim().toLowerCase();
        const phone = vendorPhone.trim();

        if (name.length < 2 || name.length > 100) {
            nextErrors.name = 'Nama PIC / Penyelenggara minimal 2 karakter.';
        }
        if (org.length < 2 || org.length > 120) {
            nextErrors.org = 'Nama organisasi / perusahaan minimal 2 karakter.';
        }
        if (jobTitle.length < 2 || jobTitle.length > 80) {
            nextErrors.jobTitle = 'Job title minimal 2 karakter.';
        }
        if (!EMAIL_REGEX.test(email) || email.length > 191) {
            nextErrors.email = 'Format email tidak valid.';
        }
        if (!PHONE_REGEX.test(phone)) {
            nextErrors.phone = 'Nomor HP PIC wajib diawali +62 diikuti 9–13 digit angka.';
        }
        if (vendorPassword.length < 8) {
            nextErrors.password = 'Password minimal 8 karakter.';
        }
        if (vendorConfirmPassword !== vendorPassword) {
            nextErrors.confirmPassword = 'Konfirmasi password tidak cocok dengan password.';
        }

        if (Object.keys(nextErrors).length > 0) {
            setVendorErrors(nextErrors);
            const firstErr = Object.values(nextErrors)[0];
            showToast(firstErr, 'error');
            return;
        }

        setVendorErrors({});
        router.post(
            '/vendor/register',
            {
                nama: name,
                nama_organisasi: org,
                email,
                telepon: phone,
                password: vendorPassword,
                password_confirmation: vendorConfirmPassword,
            },
            {
                onError: (errors) => {
                    const mapped = {
                        name: errors.nama,
                        org: errors.nama_organisasi,
                        email: errors.email,
                        phone: errors.telepon,
                        password: errors.password,
                        confirmPassword: errors.password_confirmation,
                    };
                    setVendorErrors(mapped);
                    const firstErr = Object.values(mapped).find(Boolean) || 'Registrasi gagal. Periksa kembali data Anda.';
                    showToast(firstErr, 'error');
                },
            }
        );
    };

    const handleOtpChange = (idx, rawValue) => {
        const digit = rawValue.replace(/\D/g, '').slice(-1);
        setOtpError('');
        setOtpDigits((prev) => {
            const next = [...prev];
            next[idx] = digit;
            return next;
        });
        if (digit && idx < 5) {
            otpInputRefs.current[idx + 1]?.focus();
        }
    };

    const handleOtpKeyDown = (idx, e) => {
        if (e.key === 'Backspace' && !otpDigits[idx] && idx > 0) {
            otpInputRefs.current[idx - 1]?.focus();
        }
    };

    const handleOtpPaste = (e) => {
        const pasted = (e.clipboardData || window.clipboardData).getData('text').replace(/\D/g, '').slice(0, 6);
        if (!pasted) return;
        e.preventDefault();
        const next = ['', '', '', '', '', ''];
        pasted.split('').forEach((ch, i) => {
            next[i] = ch;
        });
        setOtpDigits(next);
        setOtpError('');
        otpInputRefs.current[Math.min(pasted.length, 5)]?.focus();
    };

    const handleResendOtp = () => {
        if (resendCooldown > 0) return;
        setOtpError('');
        router.post(
            '/vendor/resend-otp',
            {},
            {
                preserveScroll: true,
                onSuccess: () => {
                    setOtpSecondsLeft(600);
                    setResendCooldown(60);
                    showToast('Kode OTP baru telah dikirim ke email. Kode sebelumnya otomatis dibatalkan.', 'success');
                },
                onError: (errors) => {
                    const msg = errors.kode_otp || 'Gagal mengirim ulang OTP. Silakan tunggu sebentar.';
                    setOtpError(msg);
                    showToast(msg, 'error');
                },
            }
        );
    };

    const handleOtpSubmit = (e) => {
        e.preventDefault();
        if (otpSecondsLeft <= 0) {
            setOtpError('Kode OTP kedaluwarsa (> 10 menit). Silakan kirim ulang.');
            showToast('Kode OTP kedaluwarsa (> 10 menit). Silakan kirim ulang.', 'error');
            return;
        }
        const code = otpDigits.join('');
        if (!/^\d{6}$/.test(code)) {
            setOtpError('Masukkan lengkap 6 digit kode OTP.');
            showToast('Masukkan lengkap 6 digit kode OTP.', 'error');
            return;
        }
        setOtpError('');
        router.post(
            '/vendor/verify-otp',
            { kode_otp: code },
            {
                onError: (errors) => {
                    const msg = errors.kode_otp || 'Kode OTP tidak valid atau sudah kedaluwarsa.';
                    setOtpError(msg);
                    showToast(msg, 'error');
                },
            }
        );
    };

    const activeRoleCfg = ROLE_CONFIG[selectedRole];
    const otpMinutes = String(Math.floor(otpSecondsLeft / 60)).padStart(2, '0');
    const otpSecs = String(otpSecondsLeft % 60).padStart(2, '0');

    return (
        <div className="bg-calo-purple text-calo-lime antialiased min-h-[100svh] relative selection:bg-calo-lime selection:text-calo-purple">
            <AntigravityGrid fixed />

            <div className="fixed inset-0 z-0 pointer-events-none select-none overflow-hidden" aria-hidden="true">
                <div className="hidden lg:block absolute top-[12%] -left-10 w-24 h-24 rounded-3xl border-[6px] border-calo-purpleDark rotate-12 kinetic-shape" />
                <div className="hidden md:block absolute bottom-[12%] left-[8%] w-7 h-7 rounded-full bg-calo-lime kinetic-shape" style={{ animationDelay: '1.2s' }} />
            </div>

            <AuthToast toast={toast} onClose={clearToast} />

            <main className="relative z-10 min-h-[100svh] md:h-[100svh] md:overflow-hidden w-full max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 xl:px-16 2xl:px-20 pt-5 md:pt-8 pb-0 grid grid-cols-1 md:grid-cols-12 gap-6 md:gap-8 lg:gap-10 xl:gap-12 items-stretch">
                {/* LEFT COLUMN: Clean Brand Welcome */}
                <motion.section
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={SMOOTH_ENTER}
                    className="md:col-span-6 flex flex-col justify-center pb-4 md:pb-10 lg:pb-12"
                >
                    <Link
                        href="/"
                        className="inline-flex items-center w-fit group mb-5 lg:mb-7 2xl:mb-9 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime"
                        aria-label="Kembali ke Beranda CaLo"
                    >
                        <CaloLogo className="h-11 sm:h-12 lg:h-14 xl:h-16 2xl:h-20 w-auto transition-transform duration-200 group-hover:scale-105" />
                    </Link>

                    <h1
                        className="font-display uppercase leading-[0.9] text-calo-lime drop-shadow-[6px_6px_0_#521BA6]"
                        style={{ fontSize: 'clamp(3.25rem, min(7.2vw, 12.5svh), 8.25rem)' }}
                    >
                        HEY, HELLO!
                    </h1>

                    <p
                        className="font-condensed font-extrabold uppercase tracking-wide text-calo-lime mt-3 lg:mt-4 leading-[1.08]"
                        style={{ fontSize: 'clamp(1.25rem, min(2.3vw, 4svh), 2.75rem)' }}
                    >
                        SATU WADAH LOMBA, TIM &amp; BIMBINGAN KAMPUS.
                    </p>

                    <p className="text-sm sm:text-base lg:text-lg xl:text-xl 2xl:text-2xl font-bold text-white mt-3 lg:mt-5 max-w-2xl leading-relaxed">
                        Pilih peranmu di sebelah kanan untuk masuk ke dashboard, atau daftar sebagai Partner Vendor penyelenggara lomba.
                    </p>
                </motion.section>

                {/* RIGHT COLUMN: Bottom-Docked Sheet */}
                <section className="md:col-span-6 flex justify-center md:justify-end items-end">
                    <motion.div
                        initial={{ opacity: 0, y: 16 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={SMOOTH_ENTER}
                        className="w-full max-w-[440px] lg:max-w-[490px] xl:max-w-[530px] 2xl:max-w-[580px] md:h-[84svh] lg:h-[86svh] 2xl:h-[88svh] rounded-t-[32px] 2xl:rounded-t-[40px] rounded-b-none bg-calo-purpleDark border-2 border-b-0 border-calo-lime docked-sheet overflow-hidden flex flex-col"
                    >
                        <div className="flex-1 overflow-y-auto overflow-x-hidden [scrollbar-gutter:stable] px-5 sm:px-7 lg:px-8 xl:px-9 2xl:px-11 py-5 sm:py-6 lg:py-7 2xl:py-9 flex flex-col">
                            <div className="my-auto w-full">
                                <AnimatePresence mode="wait">
                            {/* VIEW 0: MASUK SEBAGAI (ROLE PICKER) */}
                            {view === 'rolePicker' && (
                                <motion.div
                                    key="rolePicker"
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -8, transition: { duration: 0.14 } }}
                                    transition={VIEW_TRANSITION}
                                >
                                    <div className="text-center mb-4 lg:mb-5 2xl:mb-6">
                                        <h2 className="font-display text-3xl sm:text-[2.35rem] xl:text-[2.65rem] 2xl:text-5xl uppercase tracking-wide text-calo-lime leading-none">
                                            MASUK SEBAGAI
                                        </h2>
                                        <p className="text-xs sm:text-sm font-bold text-white mt-1.5 2xl:mt-2">
                                            Pilih peran akun kamu untuk melanjutkan.
                                        </p>
                                    </div>

                                    <div className="space-y-2 sm:space-y-2.5 2xl:space-y-3">
                                        {ROLE_ORDER.map((roleKey, idx) => {
                                            const cfg = ROLE_CONFIG[roleKey];
                                            return (
                                                <motion.button
                                                    key={roleKey}
                                                    type="button"
                                                    whileHover={{ x: -2, y: -2 }}
                                                    whileTap={{ scale: 0.98 }}
                                                    onClick={() => openLoginForRole(roleKey)}
                                                    className="role-option w-full p-2.5 sm:p-3 xl:p-3.5 2xl:p-4 rounded-2xl bg-calo-purple border-2 border-calo-lime/75 hover:border-calo-lime flex items-center justify-between gap-3 text-left group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                                >
                                                    <div className="flex items-center gap-3 min-w-0">
                                                        <span className="w-9 h-9 xl:w-10 xl:h-10 2xl:w-11 2xl:h-11 rounded-xl bg-calo-lime text-calo-purple flex items-center justify-center flex-shrink-0">
                                                            <RoleIcon role={roleKey} />
                                                        </span>
                                                        <div className="min-w-0">
                                                            <div className="font-condensed font-extrabold text-lg sm:text-xl 2xl:text-2xl uppercase leading-none text-calo-lime">
                                                                {cfg.label}
                                                            </div>
                                                            <div className="text-[11px] sm:text-xs 2xl:text-sm font-bold text-white mt-0.5 leading-snug">{cfg.desc}</div>
                                                        </div>
                                                    </div>
                                                    <span className="text-calo-lime font-extrabold text-base sm:text-lg group-hover:translate-x-1 transition-transform flex-shrink-0" aria-hidden="true">
                                                        →
                                                    </span>
                                                </motion.button>
                                            );
                                        })}
                                    </div>

                                    {/* Direct Sign-Up Action Row (Matches Reference 2-Pill Bottom Rhythm) */}
                                    <div className="mt-4 lg:mt-5 2xl:mt-6">
                                        <div className="flex items-center gap-3 mb-2.5 sm:mb-3">
                                            <div className="h-[2px] flex-1 bg-calo-lime/30" />
                                            <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.16em] text-white">
                                                BELUM PUNYA AKUN?
                                            </span>
                                            <div className="h-[2px] flex-1 bg-calo-lime/30" />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setStuErrors({});
                                                    clearToast();
                                                    setView('registerStudent');
                                                }}
                                                className="btn-pill-motion py-2 sm:py-2.5 2xl:py-3 px-4 rounded-full bg-calo-lime text-calo-purple border-2 border-calo-lime inline-flex items-center justify-center gap-2 text-xs 2xl:text-sm font-extrabold uppercase tracking-wider hover:bg-white hover:border-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                            >
                                                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5zm0 0v6" />
                                                </svg>
                                                <span>Mahasiswa</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setVendorErrors({});
                                                    clearToast();
                                                    setView('registerVendor');
                                                }}
                                                className="btn-pill-motion py-2 sm:py-2.5 2xl:py-3 px-4 rounded-full bg-calo-purple text-calo-lime border-2 border-calo-lime inline-flex items-center justify-center gap-2 text-xs 2xl:text-sm font-extrabold uppercase tracking-wider hover:bg-calo-lime hover:text-calo-purple cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                            >
                                                <svg className="w-4 h-4 flex-shrink-0" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24" aria-hidden="true">
                                                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 21h8m-4-4v4m-5-9V4h10v8a5 5 0 01-10 0z" />
                                                </svg>
                                                <span>Vendor</span>
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}

                            {/* VIEW 1: LOGIN FORM */}
                            {view === 'login' && (
                                <motion.div
                                    key="login"
                                    initial={{ opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10, transition: { duration: 0.14 } }}
                                    transition={VIEW_TRANSITION}
                                >
                                    <div className="flex items-center mb-5">
                                        <BackButton onClick={() => setView('rolePicker')} />
                                    </div>

                                    <div className="text-center mb-6 2xl:mb-8">
                                        <h2 className="font-display text-4xl sm:text-5xl 2xl:text-[3.75rem] uppercase tracking-wide text-calo-lime leading-none">
                                            WELCOME BACK
                                        </h2>
                                        <p className="text-xs sm:text-sm 2xl:text-base font-bold text-white mt-2 2xl:mt-3">
                                            Masuk ke akun {activeRoleCfg.label.toLowerCase()} kamu.
                                        </p>
                                    </div>

                                    <form onSubmit={handleLoginSubmit} className="space-y-3.5 2xl:space-y-4" noValidate>
                                        <div>
                                            <label htmlFor="loginEmail" className="sr-only">
                                                Email
                                            </label>
                                            <div className="relative">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-calo-lime" aria-hidden="true">
                                                    <svg className="w-4 h-4 2xl:w-5 2xl:h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                                    </svg>
                                                </span>
                                                <input
                                                    id="loginEmail"
                                                    name="email"
                                                    type="email"
                                                    required
                                                    spellCheck={false}
                                                    autoComplete="email"
                                                    value={loginEmail}
                                                    onChange={(e) => {
                                                        setLoginEmail(e.target.value);
                                                        setLoginErrors((p) => ({ ...p, email: undefined }));
                                                    }}
                                                    placeholder={activeRoleCfg.placeholder}
                                                    aria-invalid={Boolean(loginErrors.email)}
                                                    className={`w-full pl-11 2xl:pl-12 pr-5 py-3 2xl:py-3.5 rounded-full bg-calo-purple border-2 text-sm 2xl:text-base font-bold text-white placeholder-white/75 focus-visible:outline-none transition-colors ${
                                                        loginErrors.email
                                                            ? 'border-[#FF6B8B]'
                                                            : 'border-calo-lime/75 focus:border-calo-lime'
                                                    }`}
                                                />
                                            </div>
                                            {loginErrors.email && (
                                                <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{loginErrors.email}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="loginPassword" className="sr-only">
                                                Password
                                            </label>
                                            <div className="relative">
                                                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-calo-lime" aria-hidden="true">
                                                    <svg className="w-4 h-4 2xl:w-5 2xl:h-5" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                                                    </svg>
                                                </span>
                                                <input
                                                    id="loginPassword"
                                                    name="password"
                                                    type={showLoginPass ? 'text' : 'password'}
                                                    required
                                                    minLength={8}
                                                    autoComplete="current-password"
                                                    value={loginPassword}
                                                    onChange={(e) => {
                                                        setLoginPassword(e.target.value);
                                                        setLoginErrors((p) => ({ ...p, password: undefined }));
                                                    }}
                                                    placeholder="Password"
                                                    aria-invalid={Boolean(loginErrors.password)}
                                                    className={`w-full pl-11 2xl:pl-12 pr-12 py-3 2xl:py-3.5 rounded-full bg-calo-purple border-2 text-sm 2xl:text-base font-bold text-white placeholder-white/75 focus-visible:outline-none transition-colors ${
                                                        loginErrors.password
                                                            ? 'border-[#FF6B8B]'
                                                            : 'border-calo-lime/75 focus:border-calo-lime'
                                                    }`}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => setShowLoginPass((v) => !v)}
                                                    aria-label="Tampilkan atau sembunyikan password"
                                                    className="absolute right-4 top-1/2 -translate-y-1/2 text-calo-lime hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime rounded"
                                                >
                                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                    </svg>
                                                </button>
                                            </div>
                                            {loginErrors.password && (
                                                <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{loginErrors.password}</p>
                                            )}
                                        </div>

                                        <div className="text-center pt-0.5">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    showToast('Reset password dilakukan langsung oleh Admin Kemahasiswaan sesuai PRD (FR-USR-02).', 'error')
                                                }
                                                className="text-xs font-extrabold text-calo-lime hover:underline cursor-pointer"
                                            >
                                                Lupa Password?
                                            </button>
                                        </div>

                                        <button
                                            type="submit"
                                            className="btn-pill-motion w-full py-3.5 rounded-full bg-calo-lime text-calo-purple font-condensed font-extrabold text-lg uppercase tracking-[0.16em] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                        >
                                            MASUK
                                        </button>
                                    </form>

                                    {activeRoleCfg.canSignUp ? (
                                        <div className="text-center mt-6 pt-5 border-t-2 border-calo-lime/25 text-sm lg:text-[15px] 2xl:text-base font-bold text-white">
                                            <span>{activeRoleCfg.promptText}</span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setStuErrors({});
                                                    setVendorErrors({});
                                                    clearToast();
                                                    setView(activeRoleCfg.registerView);
                                                }}
                                                className="text-calo-lime font-extrabold underline underline-offset-4 ml-1.5 hover:text-white transition-colors cursor-pointer"
                                            >
                                                {activeRoleCfg.signUpLabel}
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="text-center mt-6 pt-5 border-t-2 border-calo-lime/25 text-sm lg:text-[15px] 2xl:text-base font-bold text-white">
                                            Akun Dosen &amp; Admin dikelola langsung oleh Admin Kemahasiswaan.
                                        </div>
                                    )}
                                </motion.div>
                            )}

                            {/* VIEW 2: DAFTAR VENDOR (UC-05) */}
                            {view === 'registerVendor' && (
                                <motion.div
                                    key="registerVendor"
                                    initial={{ opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10, transition: { duration: 0.14 } }}
                                    transition={VIEW_TRANSITION}
                                >
                                    <div className="flex items-center mb-5">
                                        <BackButton onClick={() => setView('rolePicker')} />
                                    </div>

                                    <div className="text-center mb-5 2xl:mb-7">
                                        <h2 className="font-display text-4xl sm:text-5xl 2xl:text-[3.5rem] uppercase tracking-wide text-calo-lime leading-none">
                                            DAFTAR VENDOR
                                        </h2>
                                        <p className="text-xs sm:text-sm 2xl:text-base font-bold text-white mt-2">
                                            Registrasi penyelenggara lomba dengan verifikasi OTP Email.
                                        </p>
                                    </div>

                                    <form onSubmit={handleVendorRegisterSubmit} className="space-y-3" noValidate>
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label htmlFor="regName" className="sr-only">Nama PIC / Penyelenggara</label>
                                                <input
                                                    id="regName"
                                                    name="name"
                                                    type="text"
                                                    required
                                                    autoComplete="name"
                                                    value={vendorName}
                                                    onChange={(e) => {
                                                        setVendorName(e.target.value);
                                                        setVendorErrors((p) => ({ ...p, name: undefined }));
                                                    }}
                                                    placeholder="Nama PIC / Penyelenggara"
                                                    aria-invalid={Boolean(vendorErrors.name)}
                                                    className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                        vendorErrors.name ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                    }`}
                                                />
                                                {vendorErrors.name && (
                                                    <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{vendorErrors.name}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label htmlFor="regJobTitle" className="sr-only">Job Title</label>
                                                <input
                                                    id="regJobTitle"
                                                    name="job_title"
                                                    type="text"
                                                    required
                                                    autoComplete="organization-title"
                                                    value={vendorJobTitle}
                                                    onChange={(e) => {
                                                        setVendorJobTitle(e.target.value);
                                                        setVendorErrors((p) => ({ ...p, jobTitle: undefined }));
                                                    }}
                                                    placeholder="Job Title (cth: Ketua Panitia)"
                                                    aria-invalid={Boolean(vendorErrors.jobTitle)}
                                                    className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                        vendorErrors.jobTitle ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                    }`}
                                                />
                                                {vendorErrors.jobTitle && (
                                                    <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{vendorErrors.jobTitle}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="regOrg" className="sr-only">Organisasi / Perusahaan</label>
                                            <input
                                                id="regOrg"
                                                name="organization"
                                                type="text"
                                                required
                                                autoComplete="organization"
                                                value={vendorOrg}
                                                onChange={(e) => {
                                                    setVendorOrg(e.target.value);
                                                    setVendorErrors((p) => ({ ...p, org: undefined }));
                                                }}
                                                placeholder="Organisasi / Perusahaan (cth: HMIF / PT Sevima)"
                                                aria-invalid={Boolean(vendorErrors.org)}
                                                className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                    vendorErrors.org ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                }`}
                                            />
                                            {vendorErrors.org && (
                                                <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{vendorErrors.org}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="regEmail" className="sr-only">Email resmi</label>
                                            <input
                                                id="regEmail"
                                                name="email"
                                                type="email"
                                                required
                                                spellCheck={false}
                                                autoComplete="email"
                                                value={vendorEmail}
                                                onChange={(e) => {
                                                    setVendorEmail(e.target.value);
                                                    setVendorErrors((p) => ({ ...p, email: undefined }));
                                                }}
                                                placeholder="Email resmi (untuk OTP 6 digit)"
                                                aria-invalid={Boolean(vendorErrors.email)}
                                                className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                    vendorErrors.email ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                }`}
                                            />
                                            {vendorErrors.email && (
                                                <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{vendorErrors.email}</p>
                                            )}
                                        </div>

                                        <div>
                                            <label htmlFor="regPhone" className="sr-only">No. HP/WA PIC</label>
                                            <input
                                                id="regPhone"
                                                name="phone"
                                                type="tel"
                                                required
                                                spellCheck={false}
                                                autoComplete="tel"
                                                value={vendorPhone}
                                                onChange={(e) => {
                                                    setVendorPhone(e.target.value);
                                                    setVendorErrors((p) => ({ ...p, phone: undefined }));
                                                }}
                                                placeholder="No. HP/WA PIC (+6281234567890)"
                                                aria-invalid={Boolean(vendorErrors.phone)}
                                                className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                    vendorErrors.phone ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                }`}
                                            />
                                            {vendorErrors.phone && (
                                                <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{vendorErrors.phone}</p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label htmlFor="regPassword" className="sr-only">Password</label>
                                                <div className="relative">
                                                    <input
                                                        id="regPassword"
                                                        name="password"
                                                        type={showVendorPass ? 'text' : 'password'}
                                                        required
                                                        minLength={8}
                                                        autoComplete="new-password"
                                                        value={vendorPassword}
                                                        onChange={(e) => {
                                                            setVendorPassword(e.target.value);
                                                            setVendorErrors((p) => ({ ...p, password: undefined, confirmPassword: undefined }));
                                                        }}
                                                        placeholder="Password (min. 8 karakter)"
                                                        aria-invalid={Boolean(vendorErrors.password)}
                                                        className={`w-full px-5 pr-11 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                            vendorErrors.password ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                        }`}
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => setShowVendorPass((v) => !v)}
                                                        aria-label="Tampilkan atau sembunyikan password"
                                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-calo-lime hover:text-white transition-colors cursor-pointer"
                                                    >
                                                        <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24" aria-hidden="true">
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                                                            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                                                        </svg>
                                                    </button>
                                                </div>
                                                {vendorErrors.password && (
                                                    <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{vendorErrors.password}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label htmlFor="regConfirmPassword" className="sr-only">Ulangi Password</label>
                                                <input
                                                    id="regConfirmPassword"
                                                    name="password_confirmation"
                                                    type={showVendorPass ? 'text' : 'password'}
                                                    required
                                                    minLength={8}
                                                    autoComplete="new-password"
                                                    value={vendorConfirmPassword}
                                                    onChange={(e) => {
                                                        setVendorConfirmPassword(e.target.value);
                                                        setVendorErrors((p) => ({ ...p, confirmPassword: undefined }));
                                                    }}
                                                    placeholder="Ulangi password"
                                                    aria-invalid={Boolean(vendorErrors.confirmPassword)}
                                                    className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                        vendorErrors.confirmPassword ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                    }`}
                                                />
                                                {vendorErrors.confirmPassword && (
                                                    <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{vendorErrors.confirmPassword}</p>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            className="btn-pill-motion w-full py-3.5 rounded-full bg-calo-lime text-calo-purple font-condensed font-extrabold text-lg uppercase tracking-[0.16em] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                        >
                                            KIRIM OTP EMAIL
                                        </button>
                                    </form>

                                    <div className="text-center mt-5 pt-4 border-t-2 border-calo-lime/25 text-sm lg:text-[15px] 2xl:text-base font-bold text-white">
                                        Sudah punya akun Vendor?{' '}
                                        <button
                                            type="button"
                                            onClick={() => openLoginForRole('vendor')}
                                            className="text-calo-lime font-extrabold underline underline-offset-4 ml-1.5 hover:text-white transition-colors cursor-pointer"
                                        >
                                            Masuk
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {/* VIEW 2B: DAFTAR MAHASISWA */}
                            {view === 'registerStudent' && (
                                <motion.div
                                    key="registerStudent"
                                    initial={{ opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10, transition: { duration: 0.14 } }}
                                    transition={VIEW_TRANSITION}
                                >
                                    <div className="flex items-center mb-5">
                                        <BackButton onClick={() => setView('rolePicker')} />
                                    </div>

                                    <div className="text-center mb-5 2xl:mb-7">
                                        <h2 className="font-display text-4xl sm:text-5xl 2xl:text-[3.5rem] uppercase tracking-wide text-calo-lime leading-none">
                                            DAFTAR MAHASISWA
                                        </h2>
                                        <p className="text-xs sm:text-sm 2xl:text-base font-bold text-white mt-2">
                                            Buat akun mahasiswa untuk ikut lomba &amp; membentuk tim.
                                        </p>
                                    </div>

                                    <form onSubmit={handleStudentRegisterSubmit} className="space-y-3" noValidate>
                                        <div>
                                            <label htmlFor="stuName" className="sr-only">Nama lengkap</label>
                                            <input
                                                id="stuName"
                                                name="name"
                                                type="text"
                                                required
                                                autoComplete="name"
                                                value={stuName}
                                                onChange={(e) => {
                                                    setStuName(e.target.value);
                                                    setStuErrors((p) => ({ ...p, name: undefined }));
                                                }}
                                                placeholder="Nama lengkap"
                                                aria-invalid={Boolean(stuErrors.name)}
                                                className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                    stuErrors.name ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                }`}
                                            />
                                            {stuErrors.name && (
                                                <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{stuErrors.name}</p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label htmlFor="stuNim" className="sr-only">NIM</label>
                                                <input
                                                    id="stuNim"
                                                    name="nim"
                                                    type="text"
                                                    required
                                                    spellCheck={false}
                                                    value={stuNim}
                                                    onChange={(e) => {
                                                        setStuNim(e.target.value);
                                                        setStuErrors((p) => ({ ...p, nim: undefined }));
                                                    }}
                                                    placeholder="NIM"
                                                    aria-invalid={Boolean(stuErrors.nim)}
                                                    className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                        stuErrors.nim ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                    }`}
                                                />
                                                {stuErrors.nim && (
                                                    <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{stuErrors.nim}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label htmlFor="stuMajor" className="sr-only">Program Studi</label>
                                                <input
                                                    id="stuMajor"
                                                    name="major"
                                                    type="text"
                                                    required
                                                    value={stuMajor}
                                                    onChange={(e) => {
                                                        setStuMajor(e.target.value);
                                                        setStuErrors((p) => ({ ...p, major: undefined }));
                                                    }}
                                                    placeholder="Program Studi"
                                                    aria-invalid={Boolean(stuErrors.major)}
                                                    className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                        stuErrors.major ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                    }`}
                                                />
                                                {stuErrors.major && (
                                                    <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{stuErrors.major}</p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <label htmlFor="stuEmail" className="sr-only">Email kampus</label>
                                            <input
                                                id="stuEmail"
                                                name="email"
                                                type="email"
                                                required
                                                spellCheck={false}
                                                autoComplete="email"
                                                value={stuEmail}
                                                onChange={(e) => {
                                                    setStuEmail(e.target.value);
                                                    setStuErrors((p) => ({ ...p, email: undefined }));
                                                }}
                                                placeholder="Email kampus"
                                                aria-invalid={Boolean(stuErrors.email)}
                                                className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                    stuErrors.email ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                }`}
                                            />
                                            {stuErrors.email && (
                                                <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{stuErrors.email}</p>
                                            )}
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                            <div>
                                                <label htmlFor="stuPassword" className="sr-only">Password</label>
                                                <input
                                                    id="stuPassword"
                                                    name="password"
                                                    type="password"
                                                    required
                                                    minLength={8}
                                                    autoComplete="new-password"
                                                    value={stuPassword}
                                                    onChange={(e) => {
                                                        setStuPassword(e.target.value);
                                                        setStuErrors((p) => ({ ...p, password: undefined, confirmPassword: undefined }));
                                                    }}
                                                    placeholder="Password (min. 8 karakter)"
                                                    aria-invalid={Boolean(stuErrors.password)}
                                                    className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                        stuErrors.password ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                    }`}
                                                />
                                                {stuErrors.password && (
                                                    <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{stuErrors.password}</p>
                                                )}
                                            </div>
                                            <div>
                                                <label htmlFor="stuConfirmPassword" className="sr-only">Ulangi Password</label>
                                                <input
                                                    id="stuConfirmPassword"
                                                    name="password_confirmation"
                                                    type="password"
                                                    required
                                                    minLength={8}
                                                    autoComplete="new-password"
                                                    value={stuConfirmPassword}
                                                    onChange={(e) => {
                                                        setStuConfirmPassword(e.target.value);
                                                        setStuErrors((p) => ({ ...p, confirmPassword: undefined }));
                                                    }}
                                                    placeholder="Ulangi password"
                                                    aria-invalid={Boolean(stuErrors.confirmPassword)}
                                                    className={`w-full px-5 py-3 rounded-full bg-calo-purple border-2 text-sm font-bold text-white placeholder-white/75 focus-visible:outline-none ${
                                                        stuErrors.confirmPassword ? 'border-[#FF6B8B]' : 'border-calo-lime/75 focus:border-calo-lime'
                                                    }`}
                                                />
                                                {stuErrors.confirmPassword && (
                                                    <p className="text-[11px] font-bold text-[#FF9EB3] mt-1 pl-4">{stuErrors.confirmPassword}</p>
                                                )}
                                            </div>
                                        </div>

                                        <button
                                            type="submit"
                                            className="btn-pill-motion w-full py-3.5 rounded-full bg-calo-lime text-calo-purple font-condensed font-extrabold text-lg uppercase tracking-[0.16em] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                        >
                                            DAFTAR MAHASISWA
                                        </button>
                                    </form>

                                    <div className="text-center mt-5 pt-4 border-t-2 border-calo-lime/25 text-sm lg:text-[15px] 2xl:text-base font-bold text-white">
                                        Sudah punya akun Mahasiswa?{' '}
                                        <button
                                            type="button"
                                            onClick={() => openLoginForRole('student')}
                                            className="text-calo-lime font-extrabold underline underline-offset-4 ml-1.5 hover:text-white transition-colors cursor-pointer"
                                        >
                                            Masuk
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {/* VIEW 3: VERIFIKASI OTP EMAIL 6 DIGIT (UC-05) */}
                            {view === 'otp' && (
                                <motion.div
                                    key="otp"
                                    initial={{ opacity: 0, y: 14 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, y: -10, transition: { duration: 0.14 } }}
                                    transition={VIEW_TRANSITION}
                                >
                                    <div className="flex items-center mb-5">
                                        <BackButton onClick={() => setView('registerVendor')} />
                                    </div>

                                    <div className="text-center mb-6 2xl:mb-8">
                                        <h2 className="font-display text-4xl 2xl:text-5xl uppercase tracking-wide text-calo-lime leading-none">
                                            VERIFIKASI OTP
                                        </h2>
                                        <p className="text-xs sm:text-sm 2xl:text-base font-bold text-white mt-2">
                                            Masukkan 6 digit kode yang dikirim ke{' '}
                                            <span className="text-calo-lime">{otpTargetEmail || 'panitia@event.id'}</span>
                                        </p>
                                    </div>

                                    <form onSubmit={handleOtpSubmit} className="space-y-5" noValidate>
                                        <div>
                                            <div className="grid grid-cols-6 gap-2" onPaste={handleOtpPaste}>
                                                {otpDigits.map((digit, idx) => (
                                                    <input
                                                        key={idx}
                                                        ref={(el) => {
                                                            otpInputRefs.current[idx] = el;
                                                        }}
                                                        type="text"
                                                        inputMode="numeric"
                                                        spellCheck={false}
                                                        maxLength={1}
                                                        value={digit}
                                                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                                                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                                                        aria-label={`Digit OTP ${idx + 1}`}
                                                        className={`h-12 sm:h-14 rounded-2xl bg-calo-purple border-2 text-center font-display text-2xl text-calo-lime focus-visible:outline-none focus:bg-calo-lime focus:text-calo-purple transition-colors ${
                                                            otpError ? 'border-[#FF6B8B]' : 'border-calo-lime'
                                                        }`}
                                                    />
                                                ))}
                                            </div>
                                            {otpError && <p className="text-[11px] font-bold text-[#FF9EB3] mt-2 text-center">{otpError}</p>}
                                        </div>

                                        <div className="flex items-center justify-between text-xs font-bold px-1">
                                            <span className="text-white">
                                                Berlaku:{' '}
                                                <span className="text-calo-lime font-mono tabular-nums">
                                                    {otpMinutes}:{otpSecs}
                                                </span>
                                            </span>
                                            <button
                                                type="button"
                                                disabled={resendCooldown > 0}
                                                onClick={handleResendOtp}
                                                className={
                                                    resendCooldown > 0
                                                        ? 'text-calo-lime/60 disabled:cursor-not-allowed'
                                                        : 'text-calo-lime font-extrabold underline cursor-pointer'
                                                }
                                            >
                                                {resendCooldown > 0 ? `Kirim Ulang (${resendCooldown}d)` : 'Kirim Ulang OTP'}
                                            </button>
                                        </div>

                                        <button
                                            type="submit"
                                            className="btn-pill-motion w-full py-3.5 rounded-full bg-calo-lime text-calo-purple font-condensed font-extrabold text-lg uppercase tracking-[0.16em] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                                        >
                                            VERIFIKASI KODE
                                        </button>
                                    </form>

                                    <div className="text-center mt-6 pt-5 border-t-2 border-calo-lime/25 text-sm lg:text-[15px] 2xl:text-base font-bold text-white">
                                        <button
                                            type="button"
                                            onClick={() => openLoginForRole('vendor')}
                                            className="text-calo-lime font-extrabold underline underline-offset-4 hover:text-white transition-colors cursor-pointer"
                                        >
                                            ← Kembali ke Halaman Masuk
                                        </button>
                                    </div>
                                </motion.div>
                            )}
                                </AnimatePresence>
                            </div>
                        </div>
                    </motion.div>
                </section>
            </main>
        </div>
    );
}
