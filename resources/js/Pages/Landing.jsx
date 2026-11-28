import { Head } from '@inertiajs/react';
import HeroSection from '../Components/Landing/HeroSection';
import FlowSection from '../Components/Landing/FlowSection';
import CompetitionCatalogSection from '../Components/Landing/CompetitionCatalogSection';
import PartnerSection from '../Components/Landing/PartnerSection';
import Footer from '../Components/Landing/Footer';
import SectionDivider from '../Components/Landing/SectionDivider';

export default function Landing() {
    return (
        <>
            <Head title="CaLo: Cari Lomba & Partner Tim Mahasiswa" />

            <HeroSection />

            <section id="tentang" className="w-full bg-calo-purple py-10 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-14 xl:px-20 2xl:px-24">
                <div className="w-full mx-auto">
                    <FlowSection />
                </div>
            </section>

            <SectionDivider variant="pulse-diamond" />

            <section id="lombaPilihan" className="w-full bg-calo-purple py-10 sm:py-20 lg:py-24 px-4 sm:px-8 lg:px-14 xl:px-20 2xl:px-24">
                <div className="w-full mx-auto">
                    <CompetitionCatalogSection />
                </div>
            </section>

            <SectionDivider variant="wave-lime" />

            <PartnerSection />

            <SectionDivider variant="hairline-diamond" />

            <Footer />
        </>
    );
}
