import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  BadgeCheck,
  Camera,
  ChevronRight,
  ClipboardCheck,
  Cloud,
  Copy,
  ExternalLink,
  FileCheck2,
  FileText,
  FolderOpen,
  Info,
  KeyRound,
  Lock,
  Palette,
  Send,
  X,
} from 'lucide-react';
import type { DriveCategory, DriveFolder } from '../types/app';
import { DRIVE_FOLDERS, DRIVE_MAIN_URL } from '../data/initialData';

interface DriveViewProps {
  onShowToast: (message: string, isError?: boolean) => void;
}

const FILTER_CATS: { id: 'all' | DriveCategory; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'administrasi', label: 'Administrasi' },
  { id: 'desain', label: 'Desain' },
  { id: 'dokumentasi', label: 'Dokumentasi' },
  { id: 'laporan', label: 'Laporan' },
];

function renderFolderIcon(icon: DriveFolder['icon']) {
  switch (icon) {
    case 'description':
      return <FileText className="w-6 h-6" />;
    case 'camera':
      return <Camera className="w-6 h-6" />;
    case 'badge':
      return <BadgeCheck className="w-6 h-6" />;
    case 'assignment':
      return <ClipboardCheck className="w-6 h-6" />;
    case 'fact_check':
      return <FileCheck2 className="w-6 h-6" />;
    case 'palette':
      return <Palette className="w-6 h-6" />;
  }
}

export const DriveView: React.FC<DriveViewProps> = ({ onShowToast }) => {
  const [selectedCat, setSelectedCat] = useState<'all' | DriveCategory>('all');
  const [accessModalOpen, setAccessModalOpen] = useState(false);

  const visibleFolders = useMemo(() => {
    if (selectedCat === 'all') return DRIVE_FOLDERS;
    return DRIVE_FOLDERS.filter((f) => f.category === selectedCat);
  }, [selectedCat]);

  const handleCopyDriveLink = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(DRIVE_MAIN_URL);
      } else {
        const ta = document.createElement('textarea');
        ta.value = DRIVE_MAIN_URL;
        ta.style.position = 'fixed';
        ta.style.left = '-99999px';
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        document.execCommand('copy');
        ta.remove();
      }
      onShowToast('Tautan Google Drive berhasil disalin!');
    } catch {
      onShowToast('Gagal menyalin tautan Drive.', true);
    }
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Hero Banner Card */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e1c2f] via-[#213145] to-[#0e1c2f] text-white p-5 sm:p-6 shadow-md">
        <div className="absolute -right-10 -bottom-10 w-44 h-44 bg-[#fe6500]/15 rounded-full blur-2xl pointer-events-none" />
        <Cloud className="absolute right-4 top-4 w-24 h-24 text-white/10 pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-4">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-[#acedff]">Google Drive Terhubung</span>
            <span className="text-[#bac7e1] uppercase tracking-wider">Workspace PCC_10</span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Google Drive & Arsip Berkas
            </h1>
            <p className="text-xs sm:text-sm text-[#bac7e1] mt-1 max-w-2xl">
              Pusat penyimpanan dokumen, media, proposal, dan aset resmi PRUDENT KREASI 10.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 bg-white/10 p-3 rounded-xl backdrop-blur-md text-center">
            <div className="flex flex-col items-center">
              <span className="text-sm sm:text-base font-bold text-white tabular-nums">
                128 GB
              </span>
              <span className="text-[11px] text-[#bac7e1]">Kapasitas Cloud</span>
            </div>
            <div className="flex flex-col items-center border-x border-white/10">
              <span className="text-sm sm:text-base font-bold text-[#ffdbcd] tabular-nums">
                6 Folder
              </span>
              <span className="text-[11px] text-[#bac7e1]">Kategori Arsip</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-sm sm:text-base font-bold text-[#4cd7f6]">PCC_10</span>
              <span className="text-[11px] text-[#bac7e1]">Workspace</span>
            </div>
          </div>

          <a
            href={DRIVE_MAIN_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-fit flex items-center justify-center gap-2 bg-[#fe6500] hover:bg-[#a33e00] text-white text-sm font-bold py-3 px-5 rounded-xl shadow-sm active:scale-[0.98] transition-all"
          >
            <FolderOpen className="w-5 h-5" />
            <span>Buka Folder Utama Drive</span>
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </section>

      {/* Quick Action Strip */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleCopyDriveLink}
          className="flex items-center justify-center gap-2 bg-white text-[#0b1c30] p-3.5 rounded-2xl shadow-sm border border-[#c5c6cd]/30 hover:bg-[#e5eeff] transition-colors text-xs sm:text-sm font-semibold"
        >
          <Copy className="w-4 h-4 text-[#fe6500]" />
          <span>Salin Tautan</span>
        </button>
        <a
          href={DRIVE_MAIN_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-center gap-2 bg-white text-[#0b1c30] p-3.5 rounded-2xl shadow-sm border border-[#c5c6cd]/30 hover:bg-[#e5eeff] transition-colors text-xs sm:text-sm font-semibold"
        >
          <ExternalLink className="w-4 h-4 text-[#fe6500]" />
          <span>Buka di Tab Baru</span>
        </a>
      </div>

      {/* Category Filter */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {FILTER_CATS.map((cat) => {
          const active = selectedCat === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={`shrink-0 px-4 py-2 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                active
                  ? 'bg-[#0e1c2f] text-white shadow-sm'
                  : 'bg-white text-[#44474c] hover:text-[#0b1c30] border border-[#c5c6cd]/30'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Folder Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {visibleFolders.map((folder) => {
          const iconBoxClass =
            folder.accentTone === 'orange'
              ? 'bg-[#ffdbcd] text-[#360f00]'
              : folder.accentTone === 'cyan'
                ? 'bg-[#acedff] text-[#001f26]'
                : 'bg-[#e5eeff] text-[#0e1c2f]';

          return (
            <div
              key={folder.id}
              className="bg-white rounded-2xl p-5 shadow-sm border border-[#c5c6cd]/30 flex flex-col justify-between gap-4"
            >
              <div className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${iconBoxClass}`}
                    >
                      {renderFolderIcon(folder.icon)}
                    </div>
                    <div className="flex flex-col min-w-0">
                      <h3 className="text-sm sm:text-base font-bold text-[#0b1c30] truncate">
                        {folder.title}
                      </h3>
                      <span className="text-[11px] font-bold text-[#a33e00] uppercase tracking-wider">
                        {folder.subtitle}
                      </span>
                    </div>
                  </div>
                  <span className="text-[11px] font-bold text-[#44474c] tabular-nums shrink-0">
                    {folder.countLabel}
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-[#44474c] leading-relaxed">
                  {folder.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-[#eff4ff]">
                <span className="text-xs font-medium text-[#75777d]">{folder.metaLabel}</span>
                <a
                  href={folder.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1 px-3.5 py-2 rounded-xl bg-[#dce9ff] text-[#0b1c30] text-xs font-bold hover:bg-[#fe6500] hover:text-white transition-all whitespace-nowrap"
                >
                  <span>Buka Folder</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          );
        })}
      </div>

      {/* Access Guidelines & Permission Card */}
      <section className="bg-[#eff4ff] rounded-2xl p-5 border border-[#c5c6cd]/30 flex flex-col gap-3.5">
        <div className="flex items-center gap-2 text-[#0e1c2f]">
          <Lock className="w-5 h-5 text-[#a33e00]" />
          <h2 className="text-base font-bold text-[#0b1c30]">Panduan Akses & Hak Izin</h2>
        </div>

        <div className="p-3.5 bg-white rounded-xl flex items-start gap-3">
          <Info className="w-5 h-5 text-[#fe6500] shrink-0 mt-0.5" />
          <p className="text-xs sm:text-sm text-[#44474c] leading-relaxed">
            Pastikan Anda login menggunakan akun Google resmi yang telah didaftarkan ke pengurus /
            admin IT (<strong className="text-[#0b1c30]">M. Akia Najdah</strong>) untuk mendapatkan
            izin edit, unggah berkas, dan membuat folder baru.
          </p>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-full bg-[#0e1c2f] text-white flex items-center justify-center text-xs font-bold shrink-0">
              AN
            </span>
            <div className="flex flex-col min-w-0">
              <span className="text-sm font-bold text-[#0b1c30] truncate">M. Akia Najdah</span>
              <span className="text-[11px] font-medium text-[#44474c] truncate">
                Administrator Cloud IT
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAccessModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0e1c2f] hover:bg-[#213145] text-white text-xs font-bold shadow-sm transition-colors shrink-0 whitespace-nowrap"
          >
            <KeyRound className="w-4 h-4" />
            <span>Minta Hak Akses</span>
          </button>
        </div>
      </section>

      {/* Permission Request Modal */}
      {accessModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setAccessModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white w-full max-w-sm rounded-2xl p-5 shadow-2xl flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-[#fe6500]">
                <KeyRound className="w-5 h-5" />
                <h3 className="text-base font-bold text-[#0b1c30]">Permohonan Izin</h3>
              </div>
              <button
                type="button"
                aria-label="Tutup modal izin"
                onClick={() => setAccessModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#44474c] hover:bg-[#e5eeff]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#44474c] leading-relaxed">
              Permintaan izin akses akan diteruskan ke kontak WhatsApp Admin IT PRUDENT KREASI 10
              dengan draf pesan otomatis.
            </p>

            <div className="p-3.5 bg-[#e5eeff] rounded-xl flex flex-col gap-1">
              <span className="text-[10px] font-bold uppercase text-[#a33e00]">Tujuan Kontak</span>
              <span className="text-sm font-bold text-[#0b1c30]">
                M. Akia Najdah (Divisi IT & Media)
              </span>
              <span className="text-xs text-[#44474c]">akia@prumedia.id</span>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setAccessModalOpen(false)}
                className="px-4 py-2 rounded-xl text-[#44474c] hover:bg-[#e5eeff] text-xs font-semibold"
              >
                Batal
              </button>
              <a
                href={`https://wa.me/6281290001006?text=${encodeURIComponent(
                  'Halo Admin IT PRUDENT KREASI 10, saya ingin meminta akses edit/upload ke Google Drive PruMedia.'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#fe6500] hover:bg-[#a33e00] text-white text-xs font-bold shadow-sm"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Hubungi via WhatsApp</span>
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
