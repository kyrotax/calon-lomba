import { useRef } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { motion, useScroll, useSpring, useTransform } from 'motion/react';
import CaloLogo from '../CaloLogo';

export default function Footer() {
    const footerRef = useRef(null);
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const loginHref = role === 'admin' ? '/admin/dashboard' : role === 'vendor' ? '/vendor/competitions' : role === 'student' ? '/student' : '/login';
    const partnerHref = role === 'admin' ? '/admin/dashboard' : role === 'vendor' ? '/vendor/competitions' : '/vendor/register';

    const { scrollYProgress } = useScroll({
        target: footerRef,
        offset: ['start end', 'end end'],
    });
    const smoothScroll = useSpring(scrollYProgress, { stiffness: 150, damping: 28, restDelta: 0.001 });
    const watermarkY = useTransform(smoothScroll, [0, 1], [52, 0]);
    const watermarkScale = useTransform(smoothScroll, [0, 1], [0.94, 1]);
    const watermarkOpacity = useTransform(smoothScroll, [0, 1], [0.3, 1]);

    return (
        <footer ref={footerRef} className="w-full bg-[#3E1282] pt-9 sm:pt-14 pb-20 md:pb-0 px-4 sm:px-8 lg:px-14 overflow-hidden">
            <div className="max-w-[1280px] mx-auto grid grid-cols-2 lg:grid-cols-12 gap-6 sm:gap-8 pb-7 sm:pb-10 border-b border-calo-lime/25">
                {/* Brand */}
                <div className="col-span-2 lg:col-span-5">
                    <a href="#beranda" className="inline-flex items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-calo-lime rounded-xl">
                        <CaloLogo className="h-9 sm:h-12 w-auto transition-transform duration-200 group-hover:scale-105" />
                    </a>
                    <p className="text-xs sm:text-sm text-white/80 font-medium mt-3 max-w-sm leading-relaxed">
                        Platform untuk mahasiswa mencari lomba resmi, menyusun tim lintas jurusan, dan mendaftar langsung ke penyelenggara.
                    </p>
                </div>

                {/* Navigasi */}
                <div className="col-span-1 lg:col-span-3">
                    <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-calo-lime mb-3">
                        Navigasi
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm font-bold text-white/85">
                        <li>
                            <a href="#beranda" className="hover:text-calo-lime transition-colors">Beranda</a>
                        </li>
                        <li>
                            <a href="#tentang" className="hover:text-calo-lime transition-colors">Tentang Kami</a>
                        </li>
                        <li>
                            <a href="#lombaPilihan" className="hover:text-calo-lime transition-colors">Lomba Pilihan</a>
                        </li>
                        <li>
                            <a href="#partner" className="hover:text-calo-lime transition-colors">Mitra Lomba</a>
                        </li>
                    </ul>
                </div>

                {/* Portal & Penyelenggara */}
                <div className="col-span-1 lg:col-span-4">
                    <div className="text-[11px] font-extrabold uppercase tracking-[0.2em] text-calo-lime mb-3">
                        Portal &amp; Penyelenggara
                    </div>
                    <ul className="space-y-2 text-xs sm:text-sm font-bold text-white/85">
                        <li>
                            <Link href={loginHref} className="hover:text-calo-lime transition-colors">Masuk Akun CaLo →</Link>
                        </li>
                        <li>
                            <Link href={partnerHref} className="hover:text-calo-lime transition-colors">Daftar Partner Vendor →</Link>
                        </li>
                    </ul>
                    <div className="mt-4 text-[11px] sm:text-xs text-white/65 font-semibold">
                        © 2026 CaLo · Calon Lomba. Seluruh hak cipta dilindungi.
                    </div>
                </div>
            </div>

            {/* Giant Watermark Horizon Reveal */}
            <div className="max-w-[1280px] mx-auto pt-4 select-none pointer-events-none text-center overflow-hidden" aria-hidden="true">
                <motion.div
                    style={{ y: watermarkY, scale: watermarkScale, opacity: watermarkOpacity }}
                    className="font-display uppercase tracking-[0.04em] leading-[0.82] outline-wordmark will-change-transform origin-bottom"
                >
                    <span style={{ fontSize: 'clamp(2.5rem, 12.8vw, 12.5rem)' }}>CALON LOMBA</span>
                </motion.div>
            </div>
        </footer>
    );
}
