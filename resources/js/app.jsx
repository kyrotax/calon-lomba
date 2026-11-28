import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';

const appName = import.meta.env.VITE_APP_NAME || 'CaLo';

createInertiaApp({
    title: (title) => (title ? `${title} — ${appName}` : `${appName} — Calon Lomba`),
    resolve: async (name) => {
        const pages = import.meta.glob('./Pages/**/*.jsx');
        const loader = pages[`./Pages/${name}.jsx`];
        if (!loader) {
            throw new Error(`Page not found: ${name}`);
        }
        const mod = await loader();
        return mod.default;
    },
    setup({ el, App, props }) {
        const root = createRoot(el);
        root.render(<App {...props} />);
    },
    progress: {
        color: '#B8F818',
    },
});
