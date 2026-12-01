import React, { useState } from 'react';
import {
  Bell,
  Calendar,
  CheckCircle2,
  ExternalLink,
  FolderOpen,
  Home,
  Image as ImageIcon,
  Mail,
  Menu,
  Network,
  Users,
  X,
  AlertCircle,
} from 'lucide-react';
import type { AgendaItem, NavTab, ToastState } from '../types/app';
import { DRIVE_MAIN_URL, PRUMEDIA_LOGO_URL } from '../data/initialData';

interface AppShellProps {
  activeTab: NavTab;
  onNavigate: (tab: NavTab) => void;
  agendas: AgendaItem[];
  toast: ToastState | null;
  children: React.ReactNode;
}

const BOTTOM_TABS: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'dokumentasi', label: 'Dokumentasi', icon: ImageIcon },
  { id: 'anggota', label: 'Anggota', icon: Users },
  { id: 'struktur-organisasi', label: 'Struktur', icon: Network },
  { id: 'agenda', label: 'Agenda', icon: Calendar },
];

const DRAWER_LINKS: {
  id: NavTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'beranda', label: 'Beranda', icon: Home },
  { id: 'dokumentasi', label: 'Dokumentasi', icon: ImageIcon },
  { id: 'anggota', label: 'Anggota', icon: Users },
  { id: 'struktur-organisasi', label: 'Struktur Organisasi', icon: Network },
  { id: 'agenda', label: 'Agenda', icon: Calendar },
  { id: 'google-drive', label: 'Google Drive & Arsip', icon: FolderOpen },
  { id: 'kontak', label: 'Kontak', icon: Mail },
];

export const AppShell: React.FC<AppShellProps> = ({
  activeTab,
  onNavigate,
  agendas,
  toast,
  children,
}) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const upcomingAgendas = agendas.filter((a) => a.status !== 'Selesai').slice(0, 3);

  const handleNavClick = (tab: NavTab) => {
    onNavigate(tab);
    setDrawerOpen(false);
    setNotifOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f8f9ff] text-[#0b1c30]">
      {/* Top Header */}
      <header className="fixed top-0 inset-x-0 z-40 bg-[#f8f9ff]/90 backdrop-blur-xl border-b border-[#c5c6cd]/40 pt-safe">
        <div className="max-w-6xl mx-auto h-16 px-4 md:px-6 flex items-center justify-between gap-4">
          {/* Brand */}
          <button
            type="button"
            onClick={() => handleNavClick('beranda')}
            className="flex items-center gap-3 min-w-0 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#fe6500] rounded-lg pr-2"
          >
            <div className="w-9 h-9 rounded-full bg-white shadow-sm border border-[#c5c6cd]/40 overflow-hidden shrink-0 flex items-center justify-center p-1">
              <img
                src={PRUMEDIA_LOGO_URL}
                alt="Logo PruMedia"
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[11px] font-bold uppercase text-[#a33e00] tracking-wider truncate">
                PruMedia / KG-PCC_10
              </span>
              <span className="text-sm sm:text-base font-bold text-[#0b1c30] tracking-tight truncate leading-tight">
                PRUDENT KREASI 10
              </span>
            </div>
          </button>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Navigasi Utama">
            {DRAWER_LINKS.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`px-3 py-2 rounded-lg text-sm font-semibold whitespace-nowrap shrink-0 transition-colors ${
                    active
                      ? 'bg-[#0e1c2f] text-white'
                      : 'text-[#44474c] hover:text-[#0b1c30] hover:bg-[#e5eeff]'
                  }`}
                >
                  {item.label === 'Struktur Organisasi'
                    ? 'Struktur'
                    : item.label === 'Google Drive & Arsip'
                      ? 'Drive Arsip'
                      : item.label}
                </button>
              );
            })}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-1 shrink-0 relative">
            <button
              type="button"
              aria-label="Notifikasi Agenda"
              onClick={() => setNotifOpen((prev) => !prev)}
              className="relative w-11 h-11 flex items-center justify-center rounded-full text-[#44474c] hover:text-[#0b1c30] hover:bg-[#dce9ff]/70 transition-colors"
            >
              <Bell className="w-5 h-5" />
              {upcomingAgendas.length > 0 && (
                <span className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-[#fe6500]" />
              )}
            </button>

            <button
              type="button"
              aria-label="Buka Menu Navigasi"
              onClick={() => {
                setNotifOpen(false);
                setDrawerOpen(true);
              }}
              className="lg:hidden w-11 h-11 flex items-center justify-center rounded-full text-[#44474c] hover:text-[#0b1c30] hover:bg-[#dce9ff]/70 transition-colors"
            >
              <Menu className="w-5 h-5" />
            </button>

            <a
              href={DRIVE_MAIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="hidden lg:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#fe6500] text-white text-xs font-bold hover:bg-[#a33e00] transition-colors whitespace-nowrap shrink-0 shadow-sm"
            >
              <FolderOpen className="w-4 h-4" />
              <span>Buka Drive</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </a>

            {/* Notifications Popover */}
            {notifOpen && (
              <>
                <div
                  className="fixed inset-0 z-40"
                  onClick={() => setNotifOpen(false)}
                  aria-hidden="true"
                />
                <div className="absolute right-0 top-13 z-50 w-80 max-w-[calc(100vw-2rem)] bg-white rounded-2xl shadow-xl border border-[#c5c6cd]/50 p-4 flex flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-bold text-[#0b1c30]">Pengingat Kegiatan</span>
                    <button
                      type="button"
                      onClick={() => setNotifOpen(false)}
                      className="text-xs font-semibold text-[#a33e00] hover:underline"
                    >
                      Tutup
                    </button>
                  </div>
                  {upcomingAgendas.length === 0 ? (
                    <p className="text-xs text-[#75777d] py-3 text-center">
                      Belum ada agenda terbaru yang dijadwalkan.
                    </p>
                  ) : (
                    <div className="flex flex-col gap-2">
                      {upcomingAgendas.map((ag) => (
                        <button
                          key={ag.id}
                          type="button"
                          onClick={() => handleNavClick('agenda')}
                          className="text-left p-2.5 rounded-xl bg-[#eff4ff] hover:bg-[#e5eeff] transition-colors flex flex-col gap-0.5"
                        >
                          <span className="text-[11px] font-bold text-[#a33e00]">
                            {ag.date} · {ag.time}
                          </span>
                          <span className="text-xs font-bold text-[#0b1c30] line-clamp-1">
                            {ag.title}
                          </span>
                          <span className="text-[11px] text-[#44474c] truncate">
                            {ag.location}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => handleNavClick('agenda')}
                    className="w-full py-2 rounded-lg bg-[#0e1c2f] text-white text-xs font-bold hover:bg-[#213145] transition-colors"
                  >
                    Lihat Semua Agenda
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Drawer */}
      <div
        className={`fixed inset-0 z-50 bg-[#213145]/60 backdrop-blur-sm transition-opacity duration-300 lg:hidden ${
          drawerOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden={!drawerOpen}
      />
      <aside
        className={`fixed top-0 right-0 z-50 h-full w-[280px] bg-white shadow-2xl flex flex-col justify-between transform transition-transform duration-300 ease-in-out pt-safe pb-safe lg:hidden ${
          drawerOpen ? 'translate-x-0' : 'translate-x-full'
        }`}
        aria-label="Menu Samping"
      >
        <div className="flex flex-col">
          <div className="h-16 px-4 flex items-center justify-between border-b border-[#e5eeff]">
            <span className="text-base font-bold text-[#0b1c30]">Navigasi Portal</span>
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              aria-label="Tutup Menu"
              className="w-11 h-11 flex items-center justify-center rounded-full text-[#44474c] hover:bg-[#dce9ff]/60"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <nav className="p-2 flex flex-col gap-1">
            {DRAWER_LINKS.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-colors ${
                    active
                      ? 'bg-[#eff4ff] text-[#a33e00] font-bold'
                      : 'text-[#44474c] hover:text-[#0b1c30] hover:bg-[#eff4ff]/60 font-semibold'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span className="text-sm flex-1">{item.label}</span>
                </button>
              );
            })}
            <a
              href={DRIVE_MAIN_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 rounded-xl text-[#44474c] hover:text-[#0b1c30] hover:bg-[#eff4ff]/60 font-semibold transition-colors mt-1 border-t border-[#eff4ff]"
            >
              <ExternalLink className="w-5 h-5 shrink-0 text-[#fe6500]" />
              <span className="text-sm flex-1">Folder Utama G-Drive</span>
            </a>
          </nav>
        </div>

        <div className="px-4 py-6 text-center border-t border-[#eff4ff]">
          <p className="text-xs text-[#44474c]">© 2025 PRUDENT KREASI 10</p>
          <p className="text-[11px] font-bold text-[#75777d] mt-0.5">(PruMedia / KG-PCC_10)</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto pt-20 pb-24 lg:pb-12 px-4 md:px-6">
        {children}

        <footer className="mt-10 py-6 text-center border-t border-[#c5c6cd]/40">
          <p className="text-xs text-[#44474c]">
            © 2025 PRUDENT KREASI 10 (PruMedia / KG-PCC_10)
          </p>
        </footer>
      </main>

      {/* Mobile Fixed Bottom Navigation Bar */}
      <nav
        className="lg:hidden fixed bottom-0 inset-x-0 z-40 pb-safe bg-[#f8f9ff]/92 backdrop-blur-xl border-t border-[#c5c6cd]/40 shadow-[0_-2px_12px_rgba(11,28,48,0.05)]"
        aria-label="Navigasi Bawah"
      >
        <div className="grid grid-cols-5 h-16 px-1">
          {BOTTOM_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-current={isActive ? 'page' : undefined}
                onClick={() => handleNavClick(tab.id)}
                className={`flex flex-col items-center justify-center h-full min-h-[44px] gap-0.5 transition-colors ${
                  isActive
                    ? 'text-[#a33e00]'
                    : 'text-[#44474c] hover:text-[#0b1c30]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold tracking-tight whitespace-nowrap">
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Global Toast Notification */}
      {toast && (
        <div
          key={toast.id}
          role="status"
          aria-live="polite"
          className="fixed bottom-20 lg:bottom-6 left-1/2 -translate-x-1/2 z-[80] flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#213145] text-[#eaf1ff] text-xs sm:text-sm font-medium shadow-xl max-w-[90vw]"
        >
          {toast.isError ? (
            <AlertCircle className="w-4 h-4 text-[#ffdad6] shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 text-[#4cd7f6] shrink-0" />
          )}
          <span className="truncate">{toast.message}</span>
        </div>
      )}
    </div>
  );
};
