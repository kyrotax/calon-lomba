import { Head } from '@inertiajs/react';
import HeroSection from '../Components/Landing/HeroSection';
import FlowSection from '../Components/Landing/FlowSection';
import CompetitionCatalogSection from '../Components/Landing/CompetitionCatalogSection';
import PartnerSection from '../Components/Landing/PartnerSection';
import Footer from '../Components/Landing/Footer';

export default function Landing() {
    return (
        <>
            <Head title="Calon Lomba — Wadah Lomba, Tim & Bimbingan Kampus" />

            <HeroSection />

            <section id="tentang" className="w-full bg-calo-purple py-16 sm:py-20 lg:py-24 px-5 sm:px-8 lg:px-14 xl:px-20 2xl:px-24">
                <div className="w-full mx-auto">
                    <FlowSection />
                </div>
            </section>

            <section id="lombaPilihan" className="w-full bg-calo-purple py-16 sm:py-20 lg:py-24 px-5 sm:px-8 lg:px-14 xl:px-20 2xl:px-24 border-t-4 border-calo-lime/35">
                <div className="w-full mx-auto">
                    <CompetitionCatalogSection />
                </div>
            </section>

            <PartnerSection />

            <Footer />
        </>
    );
}
