import React from 'react';
import SlideOverDrawer from '@/Components/Admin/SlideOverDrawer';

export default function RegistrationDetailDrawer({ terbuka, onTutup, registrasi }) {
    if (!registrasi) return null;

    const anggota = Array.isArray(registrasi.anggota_tim) ? registrasi.anggota_tim : [];

    return (
        <SlideOverDrawer
            terbuka={terbuka}
            onTutup={onTutup}
            judul={`Detail Tim: ${registrasi.nama_tim}`}
            subjudul={`Kode Tim: ${registrasi.kode_tim} · ${registrasi.judul_lomba}`}
        >
            <div className="space-y-4">
                <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-3.5 text-xs text-[#475569]">
                    <div>
                        Status: <strong className="text-[#0F172A]">{registrasi.status === 'registered' ? 'Terdaftar' : 'Dibatalkan'}</strong>
                    </div>
                    <div className="mt-1">
                        Waktu Daftar: <strong className="text-[#0F172A]">{registrasi.waktu_daftar}</strong>
                    </div>
                </div>

                <div>
                    <h3 className="mb-2 text-xs font-bold text-[#0F172A]">Daftar Anggota Tim (Snapshot)</h3>
                    {anggota.length === 0 ? (
                        <p className="text-xs text-[#64748B]">Tidak ada data anggota tim.</p>
                    ) : (
                        <ul className="space-y-2">
                            {anggota.map((m, idx) => (
                                <li
                                    key={idx}
                                    className="rounded-xl border border-[#E2E8F0] bg-white p-3 text-xs"
                                >
                                    <div className="font-semibold text-[#0F172A]">{m.nama || m.name || '-'}</div>
                                    <div className="mt-0.5 text-[#64748B]">
                                        NIM: {m.nim || '-'} {m.prodi ? `· ${m.prodi}` : ''}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            </div>
        </SlideOverDrawer>
    );
}
