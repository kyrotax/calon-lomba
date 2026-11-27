import { Head } from '@inertiajs/react';
import AuthPortal from '../../../Components/Auth/AuthPortal';

export default function Register() {
    return (
        <>
            <Head title="Daftar Partner Vendor" />
            <AuthPortal initialView="registerVendor" />
        </>
    );
}
