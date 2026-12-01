import React, { useMemo, useState } from 'react';
import {
  ChevronRight,
  Edit3,
  Mail,
  MessageCircle,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import type { Member, MemberDivision } from '../types/app';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface MembersViewProps {
  members: Member[];
  activeDivisionFilter: string;
  onChangeDivisionFilter: (filter: string) => void;
  onSaveMember: (member: Omit<Member, 'id'>, existingId?: string) => void;
  onDeleteMember: (id: string) => void;
}

const FILTER_OPTIONS: { value: string; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'BPH', label: 'BPH & Keuangan' },
  { value: 'IT', label: 'IT' },
  { value: 'Kreatif & Desain', label: 'Kreatif & Desain' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'Humas', label: 'Humas' },
  { value: 'HRD', label: 'HRD' },
  { value: 'Operasional', label: 'Operasional & Kantor' },
];

function getAvatarInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

function getAvatarColorClass(name: string): string {
  const colors = [
    'bg-[#0e1c2f] text-white',
    'bg-[#fe6500] text-white',
    'bg-[#525f75] text-white',
    'bg-[#001f26] text-[#4cd7f6]',
    'bg-[#a33e00] text-white',
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return colors[Math.abs(hash) % colors.length];
}

export const MembersView: React.FC<MembersViewProps> = ({
  members,
  activeDivisionFilter,
  onChangeDivisionFilter,
  onSaveMember,
  onDeleteMember,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingMember, setEditingMember] = useState<Member | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Form fields
  const [name, setName] = useState('');
  const [division, setDivision] = useState<MemberDivision>('IT');
  const [role, setRole] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [avatar, setAvatar] = useState('');
  const [bio, setBio] = useState('');

  const filteredMembers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return members.filter((m) => {
      const matchFilter =
        activeDivisionFilter === 'all' ||
        (activeDivisionFilter === 'BPH' &&
          (m.division === 'BPH' ||
            m.role.toLowerCase().includes('bendahara') ||
            m.role.toLowerCase().includes('sekretaris') ||
            m.role.toLowerCase().includes('ketua'))) ||
        m.division.toLowerCase() === activeDivisionFilter.toLowerCase();

      const matchSearch =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.role.toLowerCase().includes(q) ||
        m.division.toLowerCase().includes(q);

      return matchFilter && matchSearch;
    });
  }, [members, activeDivisionFilter, searchQuery]);

  const openAddForm = () => {
    setEditingMember(null);
    setName('');
    setDivision('IT');
    setRole('');
    setPhone('');
    setEmail('');
    setAvatar('');
    setBio('');
    setFormOpen(true);
  };

  const openEditForm = (m: Member) => {
    setSelectedMember(null);
    setEditingMember(m);
    setName(m.name);
    setDivision(m.division);
    setRole(m.role);
    setPhone(m.phone);
    setEmail(m.email);
    setAvatar(m.avatar);
    setBio(m.bio);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !role.trim() || !phone.trim()) return;
    onSaveMember(
      {
        name: name.trim(),
        division,
        role: role.trim(),
        phone: phone.trim(),
        email: email.trim(),
        avatar: avatar.trim(),
        bio: bio.trim() || 'Anggota aktif tim kolaborasi PruMedia KG-PCC_10.',
        level: role.toLowerCase().includes('manager')
          ? 'Manager Divisi'
          : role.toLowerCase().includes('ketua')
            ? 'Level 1 - Pimpinan'
            : 'Staf Divisi',
      },
      editingMember?.id
    );
    setFormOpen(false);
  };

  const activeDetail = selectedMember
    ? members.find((m) => m.id === selectedMember.id) || null
    : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Top Stats & Title Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e1c2f] via-[#525f75] to-[#0e1c2f] p-5 sm:p-6 shadow-md text-white">
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex flex-col">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#fe6500]">
              Direktori Tim Terpadu
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white mt-0.5">
              Daftar Anggota
            </h1>
            <p className="text-xs sm:text-sm text-[#d6e3fe] mt-1">
              Sinergi & Kolaborasi PruMedia KG-PCC_10
            </p>
          </div>
          <div className="flex flex-col items-end shrink-0">
            <span className="text-3xl sm:text-4xl font-extrabold text-[#fe6500] leading-none tabular-nums">
              {members.length}
            </span>
            <span className="text-xs font-semibold text-[#bac7e1] mt-1">Aktif Terdaftar</span>
          </div>
        </div>
        <div className="absolute -right-8 -bottom-10 w-32 h-32 rounded-full bg-[#fe6500]/20 blur-2xl pointer-events-none" />
      </section>

      {/* Search & Action Toolbar */}
      <div className="flex items-center gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[#75777d] pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama, jabatan, divisi..."
            className="w-full bg-white text-[#0b1c30] text-sm pl-10 pr-9 py-2.5 rounded-xl shadow-sm border border-[#c5c6cd]/40 focus:outline-none focus:ring-2 focus:ring-[#fe6500] placeholder:text-[#75777d]/70"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Bersihkan pencarian"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-6 h-6 flex items-center justify-center rounded-full text-[#75777d] hover:text-[#0b1c30]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={openAddForm}
          className="flex items-center justify-center gap-1.5 bg-[#fe6500] hover:bg-[#a33e00] text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-sm active:scale-95 transition-all shrink-0 whitespace-nowrap"
        >
          <UserPlus className="w-4 h-4" />
          <span>Tambah</span>
        </button>
      </div>

      {/* Division Filter Segmented Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
        {FILTER_OPTIONS.map((opt) => {
          const isActive = activeDivisionFilter === opt.value;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => onChangeDivisionFilter(opt.value)}
              className={`whitespace-nowrap shrink-0 px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${
                isActive
                  ? 'bg-[#0e1c2f] text-white shadow-sm'
                  : 'bg-[#e5eeff] text-[#44474c] hover:text-[#0b1c30] hover:bg-[#dce9ff]'
              }`}
            >
              {opt.value === 'all' ? `${opt.label} (${members.length})` : opt.label}
            </button>
          );
        })}
      </div>

      {/* Members Grid */}
      {filteredMembers.length === 0 ? (
        <div className="flex flex-col items-center justify-center p-10 text-center bg-white rounded-2xl shadow-sm border border-[#c5c6cd]/30">
          <div className="w-14 h-14 rounded-full bg-[#e5eeff] flex items-center justify-center text-[#75777d] mb-3">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-[#0b1c30]">Anggota Tidak Ditemukan</h3>
          <p className="text-xs sm:text-sm text-[#44474c] mt-1 max-w-xs">
            Coba gunakan kata kunci lain atau pilih filter kategori divisi yang berbeda.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onChangeDivisionFilter('all');
            }}
            className="mt-4 px-4 py-2 bg-[#e5eeff] text-[#a33e00] text-sm font-semibold rounded-xl hover:bg-[#dce9ff] transition-colors"
          >
            Reset Pencarian
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredMembers.map((m) => {
            const isLeader =
              m.role.toLowerCase().includes('ketua') || m.role.toLowerCase().includes('manager');
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setSelectedMember(m)}
                className="text-left group relative bg-white rounded-2xl p-4 shadow-sm border border-[#c5c6cd]/30 hover:shadow-md active:scale-[0.99] transition-all flex flex-col justify-between overflow-hidden"
              >
                <div
                  className={`absolute top-0 left-0 right-0 h-1 ${
                    isLeader ? 'bg-[#fe6500]' : 'bg-[#dce9ff]'
                  }`}
                />
                <div className="pt-1 flex items-start gap-3">
                  {m.avatar ? (
                    <img
                      src={m.avatar}
                      alt={m.name}
                      referrerPolicy="no-referrer"
                      className="w-11 h-11 rounded-full object-cover shadow-sm shrink-0"
                    />
                  ) : (
                    <div
                      className={`w-11 h-11 rounded-full flex items-center justify-center font-bold text-xs shrink-0 shadow-sm ${getAvatarColorClass(
                        m.name
                      )}`}
                    >
                      {getAvatarInitials(m.name)}
                    </div>
                  )}

                  <div className="flex-1 min-w-0">
                    <span
                      className={`text-[11px] font-bold uppercase tracking-wide block truncate ${
                        isLeader ? 'text-[#a33e00]' : 'text-[#525f75]'
                      }`}
                    >
                      {m.role}
                    </span>
                    <h3 className="text-sm sm:text-base font-bold text-[#0b1c30] truncate group-hover:text-[#a33e00] transition-colors mt-0.5">
                      {m.name}
                    </h3>
                    <p className="text-xs text-[#75777d] truncate">{m.division}</p>
                  </div>
                </div>

                <div className="mt-3 pt-2 flex items-center justify-between text-xs bg-[#eff4ff] rounded-xl px-2.5 py-1.5">
                  <span className="font-semibold text-[#44474c] flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-[#a33e00]" />
                    <span>Aktif</span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#75777d] group-hover:translate-x-0.5 transition-transform" />
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Detail Member Modal */}
      {activeDetail && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setSelectedMember(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-2xl sm:rounded-2xl max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-gradient-to-r from-[#0e1c2f] to-[#525f75] p-5 text-white">
              <button
                type="button"
                aria-label="Tutup profil"
                onClick={() => setSelectedMember(null)}
                className="absolute top-3.5 right-3.5 w-9 h-9 rounded-full bg-white/15 flex items-center justify-center text-white hover:bg-white/25 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-3.5 pt-1">
                {activeDetail.avatar ? (
                  <img
                    src={activeDetail.avatar}
                    alt={activeDetail.name}
                    referrerPolicy="no-referrer"
                    className="w-16 h-16 rounded-full object-cover shadow-md shrink-0"
                  />
                ) : (
                  <div
                    className={`w-16 h-16 rounded-full flex items-center justify-center text-lg font-bold shadow-md shrink-0 ${getAvatarColorClass(
                      activeDetail.name
                    )}`}
                  >
                    {getAvatarInitials(activeDetail.name)}
                  </div>
                )}
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffdbcd]">
                    {activeDetail.role}
                  </span>
                  <h3 className="text-lg sm:text-xl font-bold text-white truncate">
                    {activeDetail.name}
                  </h3>
                  <span className="text-xs text-[#bac7e1]">
                    {activeDetail.division} · Tim Divisi
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 overflow-y-auto space-y-4">
              <div className="bg-[#eff4ff] rounded-xl p-3.5 space-y-2.5 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-[#75777d] font-medium">ID Anggota</span>
                  <span className="font-bold text-[#0b1c30] tabular-nums uppercase">
                    {activeDetail.id}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#75777d] font-medium">Status</span>
                  <span className="font-bold text-[#004e5c]">Aktif Terdaftar</span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#75777d] font-medium flex items-center gap-1.5">
                    <Mail className="w-4 h-4" />
                    <span>Email</span>
                  </span>
                  <span className="font-medium text-[#0b1c30] truncate">
                    {activeDetail.email || 'Belum didaftarkan'}
                  </span>
                </div>
              </div>

              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#75777d] block mb-1">
                  Ringkasan Peran
                </span>
                <p className="text-sm text-[#44474c] bg-[#f8f9ff] rounded-xl p-3.5 leading-relaxed">
                  {activeDetail.bio}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <a
                  href={`https://wa.me/${activeDetail.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Halo ${activeDetail.name}, salam dari PruMedia KG-PCC_10!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 py-2.5 px-3 bg-[#fe6500] text-white text-sm font-bold rounded-xl shadow-sm hover:bg-[#a33e00] transition-all"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => openEditForm(activeDetail)}
                  className="flex items-center justify-center gap-2 py-2.5 px-3 bg-[#dce9ff] text-[#0b1c30] text-sm font-bold rounded-xl hover:bg-[#d3e4fe] transition-all"
                >
                  <Edit3 className="w-4 h-4" />
                  <span>Edit Profil</span>
                </button>
              </div>

              <div className="pt-1 flex justify-center">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteId(activeDetail.id)}
                  className="text-[#ba1a1a] text-xs font-semibold flex items-center gap-1.5 hover:underline py-1"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Hapus dari Struktur Anggota</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add / Edit Member Modal */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setFormOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-lg bg-white rounded-t-2xl sm:rounded-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 bg-[#eff4ff]">
              <h3 className="text-base font-bold text-[#0b1c30]">
                {editingMember ? 'Edit Profil Anggota' : 'Tambah Anggota Baru'}
              </h3>
              <button
                type="button"
                aria-label="Tutup form"
                onClick={() => setFormOpen(false)}
                className="w-9 h-9 rounded-full flex items-center justify-center text-[#75777d] hover:text-[#0b1c30] hover:bg-[#e5eeff]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-[#0b1c30] mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Contoh: Muhammad Faiz"
                  className="w-full bg-[#f8f9ff] text-[#0b1c30] text-sm px-3.5 py-2.5 rounded-xl border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] mb-1">
                    Divisi *
                  </label>
                  <select
                    value={division}
                    onChange={(e) => setDivision(e.target.value as MemberDivision)}
                    className="w-full bg-[#f8f9ff] text-[#0b1c30] text-sm px-3 py-2.5 rounded-xl border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  >
                    <option value="BPH">BPH</option>
                    <option value="IT">IT</option>
                    <option value="Kreatif & Desain">Kreatif & Desain</option>
                    <option value="Marketing">Marketing</option>
                    <option value="Humas">Humas</option>
                    <option value="HRD">HRD</option>
                    <option value="Operasional">Operasional</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] mb-1">
                    Jabatan *
                  </label>
                  <input
                    type="text"
                    required
                    value={role}
                    onChange={(e) => setRole(e.target.value)}
                    placeholder="Manager / Staf"
                    className="w-full bg-[#f8f9ff] text-[#0b1c30] text-sm px-3.5 py-2.5 rounded-xl border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] mb-1">
                    WhatsApp *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="628123456789"
                    className="w-full bg-[#f8f9ff] text-[#0b1c30] text-sm px-3.5 py-2.5 rounded-xl border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#0b1c30] mb-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="nama@prumedia.id"
                    className="w-full bg-[#f8f9ff] text-[#0b1c30] text-sm px-3.5 py-2.5 rounded-xl border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0b1c30] mb-1">
                  URL Foto Profil (Opsional)
                </label>
                <input
                  type="text"
                  value={avatar}
                  onChange={(e) => setAvatar(e.target.value)}
                  placeholder="https://... atau biarkan kosong"
                  className="w-full bg-[#f8f9ff] text-[#0b1c30] text-sm px-3.5 py-2.5 rounded-xl border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
                <span className="text-[11px] text-[#75777d] mt-1 block">
                  Jika kosong, avatar inisial warna akan dibuat otomatis.
                </span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#0b1c30] mb-1">
                  Tanggung Jawab / Catatan Peran
                </label>
                <textarea
                  rows={2}
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Fokus pekerjaan, portofolio, atau keahlian utama..."
                  className="w-full bg-[#f8f9ff] text-[#0b1c30] text-sm p-3 rounded-xl border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500] resize-none"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 text-sm font-semibold text-[#44474c] hover:text-[#0b1c30] rounded-xl"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#fe6500] hover:bg-[#a33e00] text-white text-sm font-bold rounded-xl shadow-sm active:scale-95 transition-all"
                >
                  Simpan Anggota
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Hapus Anggota"
        description="Apakah Anda yakin ingin menghapus anggota ini dari direktori struktur PRUDENT KREASI 10?"
        confirmLabel="Hapus Anggota"
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) {
            onDeleteMember(confirmDeleteId);
            setConfirmDeleteId(null);
            setSelectedMember(null);
          }
        }}
      />
    </div>
  );
};
