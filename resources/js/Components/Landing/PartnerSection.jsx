import { usePage } from '@inertiajs/react';
import { motion } from 'motion/react';
import { SPRING_BOUNCE, SPRING_SNAPPY, VIEWPORT_ONCE } from '../../lib/motionPresets';

export default function PartnerSection() {
    const { auth } = usePage().props;
    const role = auth?.user?.role;
    const partnerHref = role === 'admin' ? '/admin/dashboard' : role === 'vendor' ? '/vendor/competitions' : '/vendor/register';

    return (
        <section id="partner" className="w-full bg-calo-purpleDark py-12 sm:py-24 lg:py-32 px-4 sm:px-8 lg:px-14 xl:px-20 border-t-4 border-calo-lime">
            <motion.div
                initial={{ opacity: 0, y: 48 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={VIEWPORT_ONCE}
                transition={SPRING_BOUNCE}
                className="max-w-[1440px] mx-auto text-center"
            >
                <div className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.22em] text-white mb-2.5 sm:mb-4">PARTNER WITH US</div>
                <h2 className="font-display text-4xl sm:text-6xl lg:text-7xl xl:text-8xl uppercase leading-[0.94] text-calo-lime">
                    PUNYA LOMBA?
                    <br />
                    TAYANGKAN DI CALO.
                </h2>

                <motion.div
                    whileHover={{ y: -3, scale: 1.03 }}
                    whileTap={{ scale: 0.96 }}
                    transition={SPRING_SNAPPY}
                    className="mt-6 sm:mt-10 inline-block"
                >
                    <a
                        href={partnerHref}
                        className="btn-chamfer inline-flex items-center justify-center px-9 py-3 sm:px-12 sm:py-4 xl:px-14 xl:py-5 bg-calo-lime text-calo-purple font-condensed font-extrabold text-base sm:text-lg xl:text-xl uppercase tracking-[0.16em] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-calo-purpleDark"
                    >
                        DAFTAR PARTNER
                    </a>
                </motion.div>
            </motion.div>
        </section>
    );
}
