import React, { useState } from 'react';
import { ExternalLink, Mail, MapPin, MessageCircle, Send } from 'lucide-react';
import { DRIVE_MAIN_URL, PRUMEDIA_LOGO_URL } from '../data/initialData';

interface ContactViewProps {
  onShowToast: (message: string, isError?: boolean) => void;
}

export const ContactView: React.FC<ContactViewProps> = ({ onShowToast }) => {
  const [senderName, setSenderName] = useState('');
  const [subject, setSubject] = useState('Kolaborasi Media Partner');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!senderName.trim() || !message.trim()) return;
    onShowToast(`Pesan dari ${senderName.trim()} telah diteruskan ke Humas PruMedia!`);
    setSenderName('');
    setMessage('');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Header */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e1c2f] to-[#001f26] p-6 text-white shadow-md">
        <div className="flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffdbcd]">
              Pusat Komunikasi & Kemitraan
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
              Kontak PRUDENT KREASI 10
            </h1>
            <p className="text-xs sm:text-sm text-[#d3e4fe] mt-1 max-w-xl">
              Hubungi Divisi Humas atau Pengurus Inti PruMedia KG-PCC_10 untuk kerja sama, liputan
              acara, maupun informasi keanggotaan.
            </p>
          </div>
          <div className="w-14 h-14 rounded-2xl bg-white p-2 hidden sm:flex items-center justify-center shrink-0">
            <img
              src={PRUMEDIA_LOGO_URL}
              alt="Logo PruMedia"
              className="w-full h-full object-contain"
            />
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Direct Channels */}
        <section className="lg:col-span-5 flex flex-col gap-3">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-[#c5c6cd]/30 flex flex-col gap-4">
            <h2 className="text-base font-bold text-[#0b1c30]">Saluran Resmi</h2>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#a33e00] flex items-center justify-center shrink-0">
                <Mail className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#75777d] uppercase">Email Resmi</span>
                <p className="text-sm font-semibold text-[#0b1c30] truncate">
                  humas@prumedia.id
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#eff4ff] text-[#0090a9] flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <span className="text-xs font-bold text-[#75777d] uppercase">Sekretariat</span>
                <p className="text-sm font-semibold text-[#0b1c30]">
                  Gedung KG-PCC_10, Ruang Multimedia PruMedia
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-2 pt-2">
              <a
                href={`https://wa.me/6281290001015?text=${encodeURIComponent(
                  'Halo Manager Humas PRUDENT KREASI 10, saya ingin berdiskusi mengenai kolaborasi.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-[#fe6500] hover:bg-[#a33e00] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Humas (Mely)</span>
              </a>
              <a
                href={DRIVE_MAIN_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-2.5 px-4 rounded-xl bg-[#e5eeff] hover:bg-[#dce9ff] text-[#0b1c30] text-sm font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Media Kit di Google Drive</span>
              </a>
            </div>
          </div>
        </section>

        {/* Quick Message Form */}
        <section className="lg:col-span-7 bg-white rounded-2xl p-5 shadow-sm border border-[#c5c6cd]/30">
          <h2 className="text-base font-bold text-[#0b1c30] mb-3">Kirim Pesan Cepat</h2>
          <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Nama Pengirim *
                </label>
                <input
                  type="text"
                  required
                  value={senderName}
                  onChange={(e) => setSenderName(e.target.value)}
                  placeholder="Nama atau Instansi"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Topik
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                >
                  <option value="Kolaborasi Media Partner">Kolaborasi Media Partner</option>
                  <option value="Permintaan Dokumentasi">Permintaan Dokumentasi</option>
                  <option value="Sponsorship & Kemitraan">Sponsorship & Kemitraan</option>
                  <option value="Informasi Anggota">Informasi Anggota</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                Pesan / Keperluan *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tuliskan detail rencana kolaborasi atau pesan Anda untuk tim PRUDENT KREASI 10..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500] resize-none"
              />
            </div>

            <button
              type="submit"
              className="w-full sm:w-fit px-6 py-2.5 rounded-xl bg-[#0e1c2f] hover:bg-[#213145] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Send className="w-4 h-4" />
              <span>Kirim Pesan</span>
            </button>
          </form>
        </section>
      </div>
    </div>
  );
};
