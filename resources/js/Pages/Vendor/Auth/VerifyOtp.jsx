import { Head } from '@inertiajs/react';
import AuthPortal from '../../../Components/Auth/AuthPortal';

export default function VerifyOtp({ email = '', sisaCooldown = 0 }) {
    return (
        <>
            <Head title="Verifikasi OTP Email - Vendor CaLo" />
            <AuthPortal
                initialView="otp"
                initialOtpEmail={email}
                initialResendCooldown={sisaCooldown}
            />
        </>
    );
}
