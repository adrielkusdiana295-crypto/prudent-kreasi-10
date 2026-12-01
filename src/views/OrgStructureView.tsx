import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronRight,
  Edit3,
  Image as ImageIcon,
  List,
  MessageCircle,
  Network,
  Star,
  Trash2,
  UserPlus,
  X,
} from 'lucide-react';
import type { Member, MemberDivision } from '../types/app';
import { STRUKTUR_CHART_URL } from '../data/initialData';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface OrgStructureViewProps {
  members: Member[];
  onSaveMember: (member: Omit<Member, 'id'>, existingId?: string) => void;
  onDeleteMember: (id: string) => void;
}

type DeptFilter =
  | 'all'
  | 'pimpinan'
  | 'hrd'
  | 'bendahara'
  | 'it'
  | 'marketing'
  | 'humas'
  | 'kreatif';

const DEPT_CHIPS: { id: DeptFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'pimpinan', label: 'Pimpinan' },
  { id: 'hrd', label: 'HRD & Ops' },
  { id: 'bendahara', label: 'Bendahara' },
  { id: 'it', label: 'IT Support' },
  { id: 'marketing', label: 'Marketing' },
  { id: 'humas', label: 'Humas' },
  { id: 'kreatif', label: 'Kreatif' },
];

const DEPT_TO_MEMBER_DIV: Record<Exclude<DeptFilter, 'all'>, MemberDivision> = {
  pimpinan: 'BPH',
  hrd: 'HRD',
  bendahara: 'BPH',
  it: 'IT',
  marketing: 'Marketing',
  humas: 'Humas',
  kreatif: 'Kreatif & Desain',
};

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .map((n) => n[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

export const OrgStructureView: React.FC<OrgStructureViewProps> = ({
  members,
  onSaveMember,
  onDeleteMember,
}) => {
  const [deptFilter, setDeptFilter] = useState<DeptFilter>('all');
  const [viewMode, setViewMode] = useState<'tree' | 'list' | 'chart'>('tree');
  const [selectedPerson, setSelectedPerson] = useState<Member | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [editingPerson, setEditingPerson] = useState<Member | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add/Edit form fields
  const [formName, setFormName] = useState('');
  const [formRole, setFormRole] = useState('');
  const [formDept, setFormDept] = useState<Exclude<DeptFilter, 'all'>>('it');
  const [formPhone, setFormPhone] = useState('');
  const [formDesc, setFormDesc] = useState('');

  const ketua = members.find((m) => m.role.toLowerCase() === 'ketua') || members[0];
  const sekretaris = members.find((m) => m.role.toLowerCase() === 'sekretaris') || members[1];

  const branches = useMemo(() => {
    const isKetuaOrSekretaris = (m: Member) =>
      m.id === ketua?.id || m.id === sekretaris?.id;

    const hrdOps = members.filter(
      (m) => !isKetuaOrSekretaris(m) && (m.division === 'HRD' || m.division === 'Operasional')
    );
    const bendahara = members.filter(
      (m) => !isKetuaOrSekretaris(m) && m.division === 'BPH'
    );
    const it = members.filter((m) => !isKetuaOrSekretaris(m) && m.division === 'IT');
    const marketing = members.filter(
      (m) => !isKetuaOrSekretaris(m) && m.division === 'Marketing'
    );
    const humas = members.filter((m) => !isKetuaOrSekretaris(m) && m.division === 'Humas');
    const kreatif = members.filter(
      (m) => !isKetuaOrSekretaris(m) && m.division === 'Kreatif & Desain'
    );

    return [
      { key: 'hrd' as DeptFilter, code: 'HR', title: 'HRD & Operasional', items: hrdOps },
      { key: 'bendahara' as DeptFilter, code: 'BD', title: 'Divisi Bendahara', items: bendahara },
      { key: 'it' as DeptFilter, code: 'IT', title: 'Divisi IT', items: it },
      { key: 'marketing' as DeptFilter, code: 'MK', title: 'Divisi Marketing', items: marketing },
      { key: 'humas' as DeptFilter, code: 'HM', title: 'Divisi Humas', items: humas },
      {
        key: 'kreatif' as DeptFilter,
        code: 'KD',
        title: 'Divisi Kreatif & Desain',
        items: kreatif,
      },
    ];
  }, [members, ketua, sekretaris]);

  const visibleBranches =
    deptFilter === 'all'
      ? branches
      : deptFilter === 'pimpinan'
        ? []
        : branches.filter((b) => b.key === deptFilter);

  const showPimpinan = deptFilter === 'all' || deptFilter === 'pimpinan';

  const managerCount = members.filter((m) => m.role.toLowerCase().includes('manager')).length;
  const opsCount = members.filter((m) => m.division === 'Operasional').length;
  const staffCount = members.length - managerCount - opsCount - 2;

  const openAddModal = () => {
    setEditingPerson(null);
    setFormName('');
    setFormRole('');
    setFormDept('it');
    setFormPhone('');
    setFormDesc('');
    setFormOpen(true);
  };

  const openEditModal = (m: Member) => {
    setSelectedPerson(null);
    setEditingPerson(m);
    setFormName(m.name);
    setFormRole(m.role);
    setFormPhone(m.phone);
    setFormDesc(m.bio);
    const matchedDept: Exclude<DeptFilter, 'all'> =
      m.division === 'HRD' || m.division === 'Operasional'
        ? 'hrd'
        : m.division === 'IT'
          ? 'it'
          : m.division === 'Marketing'
            ? 'marketing'
            : m.division === 'Humas'
              ? 'humas'
              : m.division === 'Kreatif & Desain'
                ? 'kreatif'
                : m.role.toLowerCase().includes('bendahara')
                  ? 'bendahara'
                  : 'pimpinan';
    setFormDept(matchedDept);
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName.trim() || !formRole.trim()) return;
    const division = DEPT_TO_MEMBER_DIV[formDept];
    onSaveMember(
      {
        name: formName.trim(),
        role: formRole.trim(),
        division,
        phone: formPhone.trim() || '6281234567890',
        email: editingPerson?.email || `${formName.trim().toLowerCase().split(' ')[0]}@prumedia.id`,
        avatar: editingPerson?.avatar || '',
        bio: formDesc.trim() || 'Bertanggung jawab dalam koordinasi aktif divisi PruMedia.',
        level: formRole.toLowerCase().includes('manager')
          ? 'Manager Divisi'
          : formDept === 'pimpinan'
            ? 'Pimpinan'
            : 'Staf Divisi',
      },
      editingPerson?.id
    );
    setFormOpen(false);
  };

  const activePerson = selectedPerson
    ? members.find((m) => m.id === selectedPerson.id) || null
    : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Header Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-[#0e1c2f] via-[#213145] to-[#0e1c2f] p-5 sm:p-6 text-white shadow-md">
        <div className="absolute -right-6 -bottom-6 w-36 h-36 bg-[#fe6500]/15 rounded-full blur-2xl pointer-events-none" />
        <div className="relative z-10 flex flex-col gap-3">
          <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider">
            <span className="text-[#ffdbcd]">Bagan Resmi 2024/2025</span>
            <span className="text-[#d3e4fe] tabular-nums">{members.length} Personil</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Struktur KG-PCC_10
          </h1>
          <p className="text-xs sm:text-sm text-[#d3e4fe] max-w-2xl">
            Hierarki koordinasi dan jalur manajerial Prudent Media. Ketuk kartu personil untuk
            detail tugas dan kontak.
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <button
              type="button"
              onClick={openAddModal}
              className="flex-1 sm:flex-initial bg-[#fe6500] hover:bg-[#a33e00] text-white text-sm font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-1.5 shadow-sm transition-colors whitespace-nowrap"
            >
              <UserPlus className="w-4 h-4" />
              <span>Tambah Posisi</span>
            </button>
            <div className="flex items-center bg-white/10 p-1 rounded-xl">
              <button
                type="button"
                onClick={() => setViewMode('tree')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                  viewMode === 'tree' ? 'bg-white text-[#0e1c2f]' : 'text-white hover:bg-white/10'
                }`}
              >
                <Network className="w-3.5 h-3.5" />
                <span>Pohon</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                  viewMode === 'list' ? 'bg-white text-[#0e1c2f]' : 'text-white hover:bg-white/10'
                }`}
              >
                <List className="w-3.5 h-3.5" />
                <span>Daftar</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('chart')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-colors whitespace-nowrap ${
                  viewMode === 'chart' ? 'bg-white text-[#0e1c2f]' : 'text-white hover:bg-white/10'
                }`}
              >
                <ImageIcon className="w-3.5 h-3.5" />
                <span>Bagan Asli</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Stat Bar */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-white p-3.5 rounded-2xl flex flex-col shadow-sm border border-[#c5c6cd]/30">
          <span className="text-[11px] font-bold text-[#75777d] uppercase">Total Divisi</span>
          <span className="text-sm sm:text-base font-bold text-[#0b1c30] tabular-nums mt-0.5">
            {managerCount} Manajer
          </span>
        </div>
        <div className="bg-white p-3.5 rounded-2xl flex flex-col shadow-sm border border-[#c5c6cd]/30">
          <span className="text-[11px] font-bold text-[#75777d] uppercase">Staf Teknis</span>
          <span className="text-sm sm:text-base font-bold text-[#a33e00] tabular-nums mt-0.5">
            {Math.max(staffCount, 0)} Anggota
          </span>
        </div>
        <div className="bg-white p-3.5 rounded-2xl flex flex-col shadow-sm border border-[#c5c6cd]/30">
          <span className="text-[11px] font-bold text-[#75777d] uppercase">Operasional</span>
          <span className="text-sm sm:text-base font-bold text-[#0b1c30] tabular-nums mt-0.5">
            {opsCount} Personil
          </span>
        </div>
      </div>

      {/* Department Segmented Filters */}
      {viewMode !== 'chart' && (
        <div className="flex items-center gap-1.5 overflow-x-auto py-1 no-scrollbar">
          {DEPT_CHIPS.map((chip) => {
            const active = deptFilter === chip.id;
            return (
              <button
                key={chip.id}
                type="button"
                onClick={() => setDeptFilter(chip.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all whitespace-nowrap ${
                  active
                    ? 'bg-[#0e1c2f] text-white shadow-sm'
                    : 'bg-white text-[#44474c] hover:text-[#0b1c30] border border-[#c5c6cd]/30'
                }`}
              >
                {chip.label}
              </button>
            );
          })}
        </div>
      )}

      {/* VIEW MODE: BAGAN ASLI */}
      {viewMode === 'chart' && (
        <section className="bg-white rounded-2xl p-4 sm:p-6 shadow-sm border border-[#c5c6cd]/30 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0b1c30]">Bagan Struktur Resmi KG-PCC_10</h2>
            <span className="text-xs font-semibold text-[#a33e00]">Resolusi Penuh</span>
          </div>
          <div className="rounded-xl overflow-hidden border border-[#e5eeff] bg-[#f8f9ff]">
            <img
              src={STRUKTUR_CHART_URL}
              alt="Bagan Resmi Struktur Organisasi KG-PCC_10 PruMedia"
              className="w-full h-auto object-contain"
            />
          </div>
        </section>
      )}

      {/* VIEW MODE: TREE */}
      {viewMode === 'tree' && (
        <div className="flex flex-col items-center w-full">
          {showPimpinan && ketua && (
            <div className="flex flex-col items-center w-full max-w-sm">
              <button
                type="button"
                onClick={() => setSelectedPerson(ketua)}
                className="w-full text-left bg-white rounded-2xl shadow-md overflow-hidden active:scale-[0.99] transition-all"
              >
                <div className="bg-[#fe6500] px-4 py-1.5 flex items-center justify-center gap-1.5 text-white">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-[11px] font-bold tracking-wider uppercase">
                    {ketua.role}
                  </span>
                </div>
                <div className="p-3.5 flex items-center gap-3 bg-[#0e1c2f] text-white">
                  <div className="w-10 h-10 rounded-full bg-[#fe6500] flex items-center justify-center text-white font-bold shrink-0">
                    {getInitials(ketua.name)}
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm sm:text-base font-bold text-white truncate">
                      {ketua.name}
                    </span>
                    <span className="text-xs text-[#ffdbcd]">Direktur Utama KG-PCC_10</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#bac7e1] shrink-0" />
                </div>
              </button>
              <div className="w-0.5 h-6 bg-[#fe6500]" />
            </div>
          )}

          {showPimpinan && sekretaris && (
            <div className="flex flex-col items-center w-full max-w-sm">
              <button
                type="button"
                onClick={() => setSelectedPerson(sekretaris)}
                className="w-full text-left bg-white rounded-2xl shadow-md overflow-hidden active:scale-[0.99] transition-all"
              >
                <div className="bg-[#fe6500]/90 px-4 py-1 text-center text-white">
                  <span className="text-[11px] font-bold tracking-wider uppercase">
                    {sekretaris.role}
                  </span>
                </div>
                <div className="p-3.5 flex items-center gap-3 bg-[#0e1c2f] text-white">
                  <div className="w-9 h-9 rounded-full bg-[#525f75] flex items-center justify-center text-white font-bold shrink-0">
                    {getInitials(sekretaris.name)}
                  </div>
                  <div className="flex flex-col min-w-0 flex-1">
                    <span className="text-sm sm:text-base font-bold text-white truncate">
                      {sekretaris.name}
                    </span>
                    <span className="text-xs text-[#d3e4fe]">Kepala Administrasi</span>
                  </div>
                  <ChevronRight className="w-5 h-5 text-[#bac7e1] shrink-0" />
                </div>
              </button>
              {visibleBranches.length > 0 && <div className="w-0.5 h-6 bg-[#fe6500]" />}
            </div>
          )}

          {visibleBranches.length > 0 && (
            <>
              <div className="w-full bg-[#dce9ff] rounded-xl py-2 px-4 text-center mb-4 shadow-sm">
                <span className="text-[11px] font-bold uppercase text-[#44474c] tracking-widest flex items-center justify-center gap-1.5">
                  <Network className="w-3.5 h-3.5 text-[#a33e00]" />
                  <span>Korps Manajerial & Divisi Fungsional</span>
                </span>
              </div>

              <div className="w-full grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-start">
                {visibleBranches.map((branch) => {
                  const manager = branch.items.find((i) =>
                    i.role.toLowerCase().includes('manager')
                  );
                  const staff = branch.items.filter((i) => i.id !== manager?.id);
                  const opsStaff = staff.filter((i) => i.division === 'Operasional');
                  const coreStaff = staff.filter((i) => i.division !== 'Operasional');

                  return (
                    <div
                      key={branch.key}
                      className="flex flex-col bg-white rounded-2xl shadow-sm border border-[#c5c6cd]/30 overflow-hidden"
                    >
                      {manager ? (
                        <button
                          type="button"
                          onClick={() => setSelectedPerson(manager)}
                          className="w-full text-left bg-[#0e1c2f] text-white p-3.5 flex items-center justify-between hover:bg-[#213145] transition-colors"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-[#fe6500] text-white font-bold flex items-center justify-center text-xs shrink-0">
                              {branch.code}
                            </div>
                            <div className="flex flex-col min-w-0">
                              <span className="text-[10px] font-bold text-[#ffdbcd] uppercase">
                                {manager.role}
                              </span>
                              <span className="text-sm font-bold text-white truncate">
                                {manager.name}
                              </span>
                            </div>
                          </div>
                          <ChevronRight className="w-4 h-4 text-[#bac7e1] shrink-0" />
                        </button>
                      ) : (
                        <div className="bg-[#0e1c2f] text-white p-3.5 font-bold text-sm">
                          {branch.title}
                        </div>
                      )}

                      <div className="p-3 bg-[#f8f9ff] flex flex-col gap-2">
                        {coreStaff.map((person) => (
                          <button
                            key={person.id}
                            type="button"
                            onClick={() => setSelectedPerson(person)}
                            className="p-2.5 bg-white rounded-xl flex items-center justify-between shadow-sm hover:bg-[#eff4ff] transition-colors text-left"
                          >
                            <div className="flex flex-col min-w-0">
                              <span className="text-sm font-bold text-[#0b1c30] truncate">
                                {person.name}
                              </span>
                              <span className="text-[11px] font-medium text-[#75777d] uppercase">
                                {person.role}
                              </span>
                            </div>
                            <ArrowRight className="w-4 h-4 text-[#75777d] shrink-0" />
                          </button>
                        ))}

                        {opsStaff.length > 0 && (
                          <div className="p-2.5 bg-[#e5eeff] rounded-xl flex flex-col gap-2 mt-1">
                            <span className="text-[10px] font-bold text-[#44474c] uppercase tracking-wider">
                              Layanan & Operasional Kantor
                            </span>
                            <div className="grid grid-cols-2 gap-2">
                              {opsStaff.map((op) => (
                                <button
                                  key={op.id}
                                  type="button"
                                  onClick={() => setSelectedPerson(op)}
                                  className="bg-white p-2 rounded-lg flex flex-col text-left hover:bg-[#eff4ff] transition-colors"
                                >
                                  <span className="text-[10px] font-bold text-[#a33e00] uppercase">
                                    {op.role}
                                  </span>
                                  <span className="text-xs font-bold text-[#0b1c30] truncate">
                                    {op.name}
                                  </span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* VIEW MODE: LIST */}
      {viewMode === 'list' && (
        <div className="bg-white rounded-2xl shadow-sm border border-[#c5c6cd]/30 divide-y divide-[#eff4ff] overflow-hidden">
          {members
            .filter((m) => {
              if (deptFilter === 'all') return true;
              if (deptFilter === 'pimpinan')
                return m.id === ketua?.id || m.id === sekretaris?.id;
              if (deptFilter === 'hrd')
                return m.division === 'HRD' || m.division === 'Operasional';
              if (deptFilter === 'bendahara')
                return m.division === 'BPH' && m.id !== ketua?.id && m.id !== sekretaris?.id;
              return m.division === DEPT_TO_MEMBER_DIV[deptFilter];
            })
            .map((person) => (
              <button
                key={person.id}
                type="button"
                onClick={() => setSelectedPerson(person)}
                className="w-full p-3.5 flex items-center justify-between gap-3 hover:bg-[#eff4ff]/60 transition-colors text-left"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#0e1c2f] text-white text-xs font-bold flex items-center justify-center shrink-0">
                    {getInitials(person.name)}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-[#0b1c30] truncate">{person.name}</p>
                    <p className="text-xs text-[#44474c] truncate">
                      {person.role} · {person.division}
                    </p>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-[#75777d] shrink-0" />
              </button>
            ))}
        </div>
      )}

      {/* Modal: Detail Pengurus */}
      {activePerson && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setSelectedPerson(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative bg-gradient-to-r from-[#0e1c2f] to-[#213145] p-5 text-white">
              <button
                type="button"
                aria-label="Tutup detail pengurus"
                onClick={() => setSelectedPerson(null)}
                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-white hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-full bg-[#fe6500] text-white font-bold text-lg flex items-center justify-center shadow-md shrink-0">
                  {getInitials(activePerson.name)}
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[11px] font-bold text-[#ffdbcd] uppercase tracking-wider">
                    {activePerson.role}
                  </span>
                  <h3 className="text-lg font-bold text-white truncate">{activePerson.name}</h3>
                  <span className="text-xs text-[#d3e4fe]">
                    {activePerson.division} · PruMedia
                  </span>
                </div>
              </div>
            </div>

            <div className="p-5 flex flex-col gap-4">
              <div>
                <span className="text-[11px] font-bold text-[#75777d] uppercase block mb-1">
                  Deskripsi & Tanggung Jawab Utama
                </span>
                <p className="text-sm text-[#0b1c30] bg-[#eff4ff] p-3.5 rounded-xl leading-relaxed">
                  {activePerson.bio}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 bg-[#e5eeff] rounded-xl flex flex-col">
                  <span className="text-[10px] font-bold text-[#75777d] uppercase">
                    Status Jabatan
                  </span>
                  <span className="text-sm font-bold text-[#a33e00] mt-0.5">
                    {activePerson.level}
                  </span>
                </div>
                <div className="p-3 bg-[#e5eeff] rounded-xl flex flex-col">
                  <span className="text-[10px] font-bold text-[#75777d] uppercase">
                    Periode Aktif
                  </span>
                  <span className="text-sm font-bold text-[#0b1c30] tabular-nums mt-0.5">
                    2024 - 2025
                  </span>
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <a
                  href={`https://wa.me/${activePerson.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Halo ${activePerson.name}, terkait koordinasi di PruMedia KG-PCC_10...`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-[#fe6500] hover:bg-[#a33e00] text-white text-sm font-bold py-3 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Hubungi via WhatsApp</span>
                </a>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(activePerson)}
                    className="flex-1 bg-[#e5eeff] hover:bg-[#dce9ff] text-[#0b1c30] text-sm font-bold py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-colors"
                  >
                    <Edit3 className="w-4 h-4" />
                    <span>Edit Data</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Hapus dari struktur"
                    onClick={() => setConfirmDeleteId(activePerson.id)}
                    className="w-11 h-11 bg-[#ffdad6] text-[#ba1a1a] rounded-xl flex items-center justify-center hover:bg-[#ba1a1a] hover:text-white transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Tambah / Edit Posisi */}
      {formOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setFormOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full sm:max-w-md bg-white rounded-t-2xl sm:rounded-2xl shadow-2xl overflow-hidden flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between p-4 bg-[#eff4ff]">
              <h3 className="text-base font-bold text-[#0b1c30]">
                {editingPerson ? 'Edit Posisi Organisasi' : 'Tambah Posisi Organisasi'}
              </h3>
              <button
                type="button"
                aria-label="Tutup form"
                onClick={() => setFormOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#75777d] hover:bg-[#e5eeff]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3.5">
              <div>
                <label className="block text-[11px] font-bold text-[#44474c] uppercase mb-1">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  required
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  placeholder="Contoh: Rian Pratama"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#eff4ff] text-[#0b1c30] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#44474c] uppercase mb-1">
                    Jabatan / Role *
                  </label>
                  <input
                    type="text"
                    required
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value)}
                    placeholder="Contoh: Staf IT"
                    className="w-full h-11 px-3.5 rounded-xl bg-[#eff4ff] text-[#0b1c30] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#44474c] uppercase mb-1">
                    Divisi
                  </label>
                  <select
                    value={formDept}
                    onChange={(e) => setFormDept(e.target.value as Exclude<DeptFilter, 'all'>)}
                    className="w-full h-11 px-2.5 rounded-xl bg-[#eff4ff] text-[#0b1c30] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  >
                    <option value="it">IT Support</option>
                    <option value="hrd">HRD & Ops</option>
                    <option value="marketing">Marketing</option>
                    <option value="humas">Humas</option>
                    <option value="kreatif">Kreatif & Desain</option>
                    <option value="bendahara">Bendahara</option>
                    <option value="pimpinan">Pimpinan</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#44474c] uppercase mb-1">
                  Nomor WhatsApp
                </label>
                <input
                  type="tel"
                  value={formPhone}
                  onChange={(e) => setFormPhone(e.target.value)}
                  placeholder="Contoh: 628123456789"
                  className="w-full h-11 px-3.5 rounded-xl bg-[#eff4ff] text-[#0b1c30] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#44474c] uppercase mb-1">
                  Tugas & Tanggung Jawab Singkat
                </label>
                <textarea
                  rows={2}
                  value={formDesc}
                  onChange={(e) => setFormDesc(e.target.value)}
                  placeholder="Tuliskan lingkup kerja utama..."
                  className="w-full p-3 rounded-xl bg-[#eff4ff] text-[#0b1c30] text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#fe6500] resize-none"
                />
              </div>

              <div className="flex items-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="flex-1 py-2.5 rounded-xl text-sm font-semibold text-[#44474c] bg-[#e5eeff] hover:bg-[#dce9ff]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white bg-[#fe6500] hover:bg-[#a33e00] shadow-sm"
                >
                  Simpan Struktur
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Hapus Posisi"
        description="Apakah Anda yakin ingin menghapus data pengurus ini dari struktur organisasi KG-PCC_10?"
        confirmLabel="Hapus Data"
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) {
            onDeleteMember(confirmDeleteId);
            setConfirmDeleteId(null);
            setSelectedPerson(null);
          }
        }}
      />
    </div>
  );
};
