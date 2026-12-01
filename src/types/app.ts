export type NavTab =
  | 'beranda'
  | 'dokumentasi'
  | 'anggota'
  | 'struktur-organisasi'
  | 'agenda'
  | 'google-drive'
  | 'kontak';

export type MemberDivision =
  | 'BPH'
  | 'IT'
  | 'Kreatif & Desain'
  | 'Marketing'
  | 'Humas'
  | 'HRD'
  | 'Operasional';

export interface Member {
  id: string;
  name: string;
  role: string;
  division: MemberDivision;
  phone: string;
  email: string;
  avatar: string;
  bio: string;
  level: string;
}

export type AgendaStatus = 'Akan Datang' | 'Sedang Berlangsung' | 'Selesai';

export interface AgendaItem {
  id: string;
  title: string;
  date: string; // Display format e.g. "18 Maret 2025"
  monthIndex: number; // 0-11 (2 = Maret)
  year: number;
  dayNumber: number;
  time: string;
  location: string;
  status: AgendaStatus;
  division: string;
  desc: string;
  rsvped?: boolean;
  rsvpCount?: number;
}

export type DocCategory =
  | 'Kreatif & Desain'
  | 'Rapat & Pleno'
  | 'Workshop'
  | 'Sosialisasi'
  | 'Humas Gathering'
  | 'Santai & Bonding';

export interface DocItem {
  id: string;
  title: string;
  category: DocCategory;
  date: string;
  author: string;
  desc: string;
  imageUrl: string;
  imageAlt: string;
}

export type DriveCategory = 'administrasi' | 'desain' | 'dokumentasi' | 'laporan';

export interface DriveFolder {
  id: string;
  title: string;
  subtitle: string;
  category: DriveCategory;
  countLabel: string;
  description: string;
  metaLabel: string;
  icon: 'description' | 'camera' | 'badge' | 'assignment' | 'fact_check' | 'palette';
  accentTone: 'neutral' | 'orange' | 'cyan';
  url: string;
}

export interface ToastState {
  id: number;
  message: string;
  isError?: boolean;
}
