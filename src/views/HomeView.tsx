import React, { useState } from 'react';
import {
  ArrowRight,
  Calendar,
  CalendarCheck,
  CheckCircle2,
  Clock,
  ExternalLink,
  FolderOpen,
  Image as ImageIcon,
  Mail,
  MapPin,
  Network,
  Users,
  X,
} from 'lucide-react';
import type { AgendaItem, DocItem, MemberDivision, NavTab } from '../types/app';
import { DRIVE_MAIN_URL, PRUMEDIA_LOGO_URL, SIX_PILLARS } from '../data/initialData';

interface HomeViewProps {
  memberCount: number;
  agendas: AgendaItem[];
  docs: DocItem[];
  onNavigate: (tab: NavTab) => void;
  onSelectDivision: (division: MemberDivision | 'BPH') => void;
  onToggleRsvp: (agendaId: string) => void;
}

export const HomeView: React.FC<HomeViewProps> = ({
  memberCount,
  agendas,
  docs,
  onNavigate,
  onSelectDivision,
  onToggleRsvp,
}) => {
  const [selectedEvent, setSelectedEvent] = useState<AgendaItem | null>(null);
  const [selectedDoc, setSelectedDoc] = useState<DocItem | null>(null);

  const completedCount = agendas.filter((a) => a.status === 'Selesai').length + docs.length;
  const upcomingAgenda =
    agendas.find((a) => a.status === 'Akan Datang' || a.status === 'Sedang Berlangsung') ||
    agendas[0];

  const latestDocs = docs.slice(0, 3);

  const activeEventModal = selectedEvent
    ? agendas.find((a) => a.id === selectedEvent.id) || selectedEvent
    : null;

  return (
    <div className="flex flex-col gap-6">
      {/* Interactive Hero Card */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e1c2f] via-[#142640] to-[#001f26] text-white p-6 md:p-8 shadow-xl">
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#fe6500]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-44 h-44 bg-[#4cd7f6]/15 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-5">
          <p className="text-xs font-bold uppercase tracking-wider text-[#ffdbcd]">
            Komunitas Kreatif & Kolaboratif KG-PCC_10
          </p>

          <div className="flex items-center justify-between gap-4">
            <div className="flex flex-col">
              <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-white">
                PRUDENT KREASI 10
              </h1>
              <span className="text-sm font-semibold text-[#acedff] mt-1">
                PruMedia / KG-PCC_10
              </span>
            </div>

            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-white p-2.5 shadow-md flex items-center justify-center shrink-0">
              <img
                src={PRUMEDIA_LOGO_URL}
                alt="Logo Resmi PruMedia"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
          </div>

          <p className="text-sm sm:text-base text-[#d3e4fe]/90 max-w-2xl leading-relaxed">
            Membangun kebersamaan, kreativitas, dan kolaborasi melalui berbagai kegiatan inovatif
            serta karya berdampak nyata.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => onNavigate('anggota')}
              className="flex-1 sm:flex-initial min-w-[160px] flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#fe6500] hover:bg-[#a33e00] text-white text-sm font-bold shadow-md active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <span>Jelajahi Anggota</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('dokumentasi')}
              className="flex-1 sm:flex-initial min-w-[150px] flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-white/15 hover:bg-white/25 backdrop-blur-md text-white text-sm font-semibold active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <ImageIcon className="w-4 h-4" />
              <span>Dokumentasi</span>
            </button>
          </div>
        </div>
      </section>

      {/* Quick Statistics (3 Cards) */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl bg-white shadow-sm text-center border border-[#c5c6cd]/30">
          <div className="w-9 h-9 rounded-full bg-[#ffdbcd]/60 flex items-center justify-center text-[#a33e00] mb-2">
            <Users className="w-5 h-5" />
          </div>
          <span className="text-xl sm:text-2xl font-extrabold text-[#0b1c30] tabular-nums">
            {memberCount}
          </span>
          <span className="text-[11px] font-bold text-[#44474c] uppercase mt-0.5 tracking-wide">
            Anggota Aktif
          </span>
        </div>

        <div className="flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl bg-white shadow-sm text-center border border-[#c5c6cd]/30">
          <div className="w-9 h-9 rounded-full bg-[#acedff]/60 flex items-center justify-center text-[#0090a9] mb-2">
            <CheckCircle2 className="w-5 h-5" />
          </div>
          <span className="text-xl sm:text-2xl font-extrabold text-[#0b1c30] tabular-nums">
            {completedCount}+
          </span>
          <span className="text-[11px] font-bold text-[#44474c] uppercase mt-0.5 tracking-wide">
            Kegiatan & Arsip
          </span>
        </div>

        <div className="flex flex-col items-center justify-center p-4 sm:p-5 rounded-2xl bg-white shadow-sm text-center border border-[#c5c6cd]/30">
          <div className="w-9 h-9 rounded-full bg-[#d3e4fe] flex items-center justify-center text-[#0e1c2f] mb-2">
            <Network className="w-5 h-5" />
          </div>
          <span className="text-xl sm:text-2xl font-extrabold text-[#0b1c30] tabular-nums">6</span>
          <span className="text-[11px] font-bold text-[#44474c] uppercase mt-0.5 tracking-wide">
            Divisi Kerja
          </span>
        </div>
      </section>

      {/* Menu Utama (Portal Kilat) */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center justify-between px-0.5">
          <h2 className="text-base sm:text-lg font-bold text-[#0b1c30]">Menu Utama</h2>
          <span className="text-[11px] font-bold uppercase text-[#a33e00] tracking-wider">
            Portal Kilat
          </span>
        </div>

        <div className="grid grid-cols-3 lg:grid-cols-6 gap-3">
          <button
            type="button"
            onClick={() => onNavigate('struktur-organisasi')}
            className="group flex flex-col items-center text-center p-4 rounded-2xl bg-white shadow-sm border border-[#c5c6cd]/30 hover:shadow-md active:scale-[0.98] transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#fe6500] group-hover:bg-[#fe6500] group-hover:text-white transition-colors mb-2.5">
              <Network className="w-6 h-6" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-[#0b1c30]">Struktur</span>
            <span className="text-[11px] text-[#44474c] mt-0.5">Bagan Tim</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('dokumentasi')}
            className="group flex flex-col items-center text-center p-4 rounded-2xl bg-white shadow-sm border border-[#c5c6cd]/30 hover:shadow-md active:scale-[0.98] transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#0090a9] group-hover:bg-[#001f26] group-hover:text-white transition-colors mb-2.5">
              <ImageIcon className="w-6 h-6" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-[#0b1c30]">Dokumentasi</span>
            <span className="text-[11px] text-[#44474c] mt-0.5">Galeri Foto</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('agenda')}
            className="group flex flex-col items-center text-center p-4 rounded-2xl bg-white shadow-sm border border-[#c5c6cd]/30 hover:shadow-md active:scale-[0.98] transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#a33e00] group-hover:bg-[#a33e00] group-hover:text-white transition-colors mb-2.5">
              <Calendar className="w-6 h-6" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-[#0b1c30]">Agenda</span>
            <span className="text-[11px] text-[#44474c] mt-0.5">Jadwal Acara</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('anggota')}
            className="group flex flex-col items-center text-center p-4 rounded-2xl bg-white shadow-sm border border-[#c5c6cd]/30 hover:shadow-md active:scale-[0.98] transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#0e1c2f] group-hover:bg-[#0e1c2f] group-hover:text-white transition-colors mb-2.5">
              <Users className="w-6 h-6" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-[#0b1c30]">Anggota</span>
            <span className="text-[11px] text-[#44474c] mt-0.5">Direktori</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('google-drive')}
            className="group relative flex flex-col items-center text-center p-4 rounded-2xl bg-white shadow-sm border border-[#c5c6cd]/30 hover:shadow-md active:scale-[0.98] transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#0090a9] group-hover:bg-[#0090a9] group-hover:text-white transition-colors mb-2.5">
              <FolderOpen className="w-6 h-6" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-[#0b1c30] flex items-center gap-1">
              <span>Drive</span>
              <ExternalLink className="w-3 h-3 text-[#75777d]" />
            </span>
            <span className="text-[11px] text-[#44474c] mt-0.5">Arsip Berkas</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate('kontak')}
            className="group flex flex-col items-center text-center p-4 rounded-2xl bg-white shadow-sm border border-[#c5c6cd]/30 hover:shadow-md active:scale-[0.98] transition-all"
          >
            <div className="w-12 h-12 rounded-xl bg-[#eff4ff] flex items-center justify-center text-[#44474c] group-hover:bg-[#0b1c30] group-hover:text-white transition-colors mb-2.5">
              <Mail className="w-6 h-6" />
            </div>
            <span className="text-xs sm:text-sm font-bold text-[#0b1c30]">Kontak</span>
            <span className="text-[11px] text-[#44474c] mt-0.5">Hubungi Kami</span>
          </button>
        </div>
      </section>

      {/* Main 2-column split on desktop: Agenda Terdekat & Dokumentasi Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Agenda Terdekat */}
        {upcomingAgenda && (
          <section className="lg:col-span-5 flex flex-col gap-3">
            <div className="flex items-center justify-between px-0.5">
              <div className="flex items-center gap-2">
                <CalendarCheck className="w-5 h-5 text-[#fe6500]" />
                <h2 className="text-base sm:text-lg font-bold text-[#0b1c30]">Agenda Terdekat</h2>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('agenda')}
                className="text-xs font-bold text-[#a33e00] hover:underline whitespace-nowrap"
              >
                Lihat Semua
              </button>
            </div>

            <div className="rounded-2xl bg-white p-5 shadow-sm border border-[#c5c6cd]/30 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 text-xs text-[#44474c]">
                <span className="font-bold text-[#a33e00] uppercase tracking-wide">
                  {upcomingAgenda.status} · {upcomingAgenda.division}
                </span>
                <span className="font-medium tabular-nums">{upcomingAgenda.date}</span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-[#0b1c30] leading-snug">
                {upcomingAgenda.title}
              </h3>

              <p className="text-sm text-[#44474c] leading-relaxed line-clamp-2">
                {upcomingAgenda.desc}
              </p>

              <div className="flex flex-col gap-2 bg-[#eff4ff] p-3.5 rounded-xl">
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#0b1c30] font-medium">
                  <Clock className="w-4 h-4 text-[#a33e00] shrink-0" />
                  <span className="tabular-nums">{upcomingAgenda.time}</span>
                </div>
                <div className="flex items-center gap-2 text-xs sm:text-sm text-[#0b1c30] font-medium">
                  <MapPin className="w-4 h-4 text-[#a33e00] shrink-0" />
                  <span>{upcomingAgenda.location}</span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedEvent(upcomingAgenda)}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-[#0e1c2f] hover:bg-[#213145] text-white text-sm font-bold active:scale-[0.98] transition-all"
              >
                <span>Rincian Agenda & Presensi</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </section>
        )}

        {/* Dokumentasi Terbaru */}
        <section className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between px-0.5">
            <div className="flex items-center gap-2">
              <ImageIcon className="w-5 h-5 text-[#0090a9]" />
              <h2 className="text-base sm:text-lg font-bold text-[#0b1c30]">
                Dokumentasi Terbaru
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('dokumentasi')}
              className="text-xs font-bold text-[#a33e00] hover:underline whitespace-nowrap"
            >
              Galeri Penuh
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {latestDocs.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => setSelectedDoc(doc)}
                className="group text-left rounded-2xl bg-white p-3 shadow-sm border border-[#c5c6cd]/30 flex items-center gap-4 hover:shadow-md active:scale-[0.99] transition-all"
              >
                <div className="relative w-24 h-24 rounded-xl overflow-hidden shrink-0 bg-[#e5eeff]">
                  <img
                    src={doc.imageUrl}
                    alt={doc.imageAlt}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="flex flex-col min-w-0 flex-1 pr-1">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold text-[#75777d]">
                    <span className="text-[#a33e00]">{doc.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{doc.date}</span>
                  </div>
                  <h3 className="text-sm sm:text-base font-bold text-[#0b1c30] truncate group-hover:text-[#a33e00] transition-colors mt-0.5">
                    {doc.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#44474c] line-clamp-2 mt-1">
                    {doc.desc}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>
      </div>

      {/* 6 Pilar Divisi Showcase */}
      <section className="rounded-2xl bg-[#eff4ff] p-5 border border-[#c5c6cd]/30 flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#0b1c30]">6 Pilar Divisi</h2>
          <span className="text-xs font-bold text-[#a33e00]">KG-PCC_10</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {SIX_PILLARS.map((pillar) => (
            <button
              key={pillar.label}
              type="button"
              onClick={() => {
                onSelectDivision(pillar.divisionFilter);
                onNavigate('anggota');
              }}
              className="px-3.5 py-2 rounded-xl bg-white shadow-sm text-[#0b1c30] text-xs sm:text-sm font-semibold hover:bg-[#0e1c2f] hover:text-white transition-colors whitespace-nowrap"
            >
              {pillar.label}
            </button>
          ))}
        </div>
      </section>

      {/* Modal: Event Rincian & Presensi */}
      {activeEventModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setSelectedEvent(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-2xl sm:rounded-2xl p-6 flex flex-col gap-4 shadow-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-[#a33e00]">
                Agenda Terdekat · {activeEventModal.division}
              </span>
              <button
                type="button"
                aria-label="Tutup rincian"
                onClick={() => setSelectedEvent(null)}
                className="w-9 h-9 rounded-full bg-[#e5eeff] flex items-center justify-center text-[#44474c] hover:text-[#0b1c30]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <h3 className="text-xl font-bold text-[#0b1c30]">{activeEventModal.title}</h3>
              <p className="text-sm font-semibold text-[#a33e00] mt-1 tabular-nums">
                {activeEventModal.date} · {activeEventModal.time}
              </p>
            </div>

            <div className="p-3.5 rounded-xl bg-[#eff4ff] flex flex-col gap-2">
              <div className="flex items-center gap-2 text-sm text-[#0b1c30]">
                <MapPin className="w-4 h-4 text-[#a33e00] shrink-0" />
                <span>{activeEventModal.location}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-[#0b1c30]">
                <Users className="w-4 h-4 text-[#a33e00] shrink-0" />
                <span className="tabular-nums">
                  {activeEventModal.rsvpCount ?? 15} anggota telah konfirmasi hadir
                </span>
              </div>
            </div>

            <p className="text-sm text-[#44474c] leading-relaxed">{activeEventModal.desc}</p>

            <div className="flex items-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => onToggleRsvp(activeEventModal.id)}
                className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-bold transition-all ${
                  activeEventModal.rsvped
                    ? 'bg-[#acedff] text-[#001f26]'
                    : 'bg-[#fe6500] text-white hover:bg-[#a33e00]'
                }`}
              >
                {activeEventModal.rsvped ? 'Presensi Tercatat ✓' : 'Konfirmasi Hadir'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedEvent(null);
                  onNavigate('agenda');
                }}
                className="flex-1 py-2.5 px-4 rounded-xl bg-[#0e1c2f] text-white text-sm font-bold hover:bg-[#213145] transition-colors"
              >
                Buka Jadwal Lengkap
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Documentation Preview */}
      {selectedDoc && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setSelectedDoc(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-2xl sm:rounded-2xl overflow-hidden flex flex-col shadow-2xl max-h-[85vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative aspect-[16/10] bg-[#0e1c2f]">
              <img
                src={selectedDoc.imageUrl}
                alt={selectedDoc.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <button
                type="button"
                aria-label="Tutup pratinjau"
                onClick={() => setSelectedDoc(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#213145]/80 text-white flex items-center justify-center hover:bg-[#0e1c2f]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 flex flex-col gap-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#75777d]">
                <span className="text-[#a33e00]">{selectedDoc.category}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{selectedDoc.date}</span>
                <span aria-hidden="true">·</span>
                <span>{selectedDoc.author}</span>
              </div>
              <h3 className="text-xl font-bold text-[#0b1c30]">{selectedDoc.title}</h3>
              <p className="text-sm text-[#44474c] leading-relaxed">{selectedDoc.desc}</p>
              <div className="p-3 rounded-xl bg-[#eff4ff] flex items-center justify-between text-xs font-semibold text-[#0b1c30]">
                <span>Status Arsip: Tersinkronisasi Google Drive</span>
                <a
                  href={DRIVE_MAIN_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#a33e00] hover:underline flex items-center gap-1"
                >
                  <span>Drive</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedDoc(null)}
                  className="flex-1 py-2.5 rounded-xl bg-[#dce9ff] text-[#0b1c30] text-sm font-semibold"
                >
                  Tutup
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedDoc(null);
                    onNavigate('dokumentasi');
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#fe6500] text-white text-sm font-bold shadow-md hover:bg-[#a33e00]"
                >
                  Lihat di Galeri
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
