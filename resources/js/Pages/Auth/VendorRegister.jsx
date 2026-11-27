import { Head } from '@inertiajs/react';
import AuthPortal from '../../Components/Auth/AuthPortal';

export default function VendorRegister() {
    return (
        <>
            <Head title="Daftar Partner Vendor" />
            <AuthPortal initialView="registerVendor" />
        </>
    );
}
