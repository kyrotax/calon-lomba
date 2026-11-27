import CaloLogo from '../CaloLogo';

export default function Footer() {
    return (
        <footer className="w-full bg-calo-purple py-6 sm:py-8 lg:py-10 px-4 sm:px-8 lg:px-14 xl:px-20 2xl:px-24 border-t-4 border-calo-lime">
            <div className="w-full mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
                <CaloLogo className="h-9 sm:h-10 lg:h-12 xl:h-14 w-auto" />

                <div className="flex flex-wrap items-center justify-center gap-4 sm:gap-6 lg:gap-12 text-xs lg:text-sm xl:text-base font-extrabold uppercase tracking-[0.14em] sm:tracking-[0.16em] text-calo-lime">
                    <a href="#beranda" className="hover:underline">
                        Beranda
                    </a>
                    <a href="#tentang" className="hover:underline">
                        Tentang Kami
                    </a>
                    <a href="#lombaPilihan" className="hover:underline">
                        Lomba Pilihan
                    </a>
                    <a href="#partner" className="hover:underline">
                        Partner With Us
                    </a>
                </div>

                <div className="text-xs lg:text-sm font-bold text-white">© 2026 CaLo</div>
            </div>
        </footer>
    );
}
