import { Head } from '@inertiajs/react';
import { useState } from 'react';

export default function Welcome({ laravelVersion, phpVersion }) {
    const [count, setCount] = useState(0);

    return (
        <>
            <Head title="Welcome" />
            <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 text-white flex flex-col justify-center items-center px-4 py-12 selection:bg-indigo-500 selection:text-white">
                <div className="w-full max-w-2xl bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-8 shadow-2xl">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="h-10 w-10 rounded-xl bg-indigo-500 flex items-center justify-center font-bold text-xl shadow-lg shadow-indigo-500/50">
                            ⚛
                        </div>
                        <div>
                            <h1 className="text-2xl font-bold tracking-tight">Laravel + React (Inertia.js)</h1>
                            <p className="text-sm text-slate-300">Modern Full-stack Frontend Setup</p>
                        </div>
                    </div>

                    <p className="text-slate-300 mb-6 leading-relaxed">
                        Frontend aplikasi ini sekarang telah menggunakan <span className="font-semibold text-white">React</span> dengan <span className="font-semibold text-white">Inertia.js</span> dan <span className="font-semibold text-white">Tailwind CSS</span>.
                    </p>

                    <div className="bg-slate-900/60 border border-slate-700/60 rounded-xl p-5 mb-6 flex flex-col sm:flex-row items-center justify-between gap-4">
                        <div>
                            <span className="text-xs uppercase tracking-wider text-slate-400 font-semibold block">React Hydration & State Test</span>
                            <span className="text-lg font-medium text-slate-200">Current counter: <span className="text-indigo-400 font-bold">{count}</span></span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setCount((prev) => prev + 1)}
                                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 active:scale-95 transition rounded-lg font-medium text-sm shadow-md cursor-pointer"
                            >
                                Increment +
                            </button>
                            <button
                                type="button"
                                onClick={() => setCount(0)}
                                className="px-3 py-2 bg-slate-700 hover:bg-slate-600 active:scale-95 transition rounded-lg font-medium text-sm text-slate-300 cursor-pointer"
                            >
                                Reset
                            </button>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs text-slate-400 border-t border-white/10 pt-4">
                        <div>
                            Laravel: <span className="text-slate-200 font-medium">{laravelVersion}</span>
                        </div>
                        <div className="text-right">
                            PHP: <span className="text-slate-200 font-medium">{phpVersion}</span>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
