import { Head } from '@inertiajs/react';
import AuthPortal from '../../Components/Auth/AuthPortal';

export default function Login() {
    return (
        <>
            <Head title="Masuk" />
            <AuthPortal initialView="rolePicker" />
        </>
    );
}
