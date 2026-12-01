import { useCallback, useEffect, useRef, useState } from 'react';
import { AppShell } from './components/AppShell';
import { HomeView } from './views/HomeView';
import { DocumentationView } from './views/DocumentationView';
import { MembersView } from './views/MembersView';
import { OrgStructureView } from './views/OrgStructureView';
import { AgendaView } from './views/AgendaView';
import { DriveView } from './views/DriveView';
import { ContactView } from './views/ContactView';
import { DEFAULT_AGENDAS, DEFAULT_DOCS, DEFAULT_MEMBERS } from './data/initialData';
import type {
  AgendaItem,
  DocCategory,
  DocItem,
  Member,
  MemberDivision,
  NavTab,
  ToastState,
} from './types/app';

const MEMBERS_STORAGE_KEY = 'prumedia_members_v3';
const AGENDAS_STORAGE_KEY = 'prumedia_agendas_v3';
const DOCS_STORAGE_KEY = 'prumedia_docs_v3';

function loadFromStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) && parsed.length > 0 ? (parsed as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('beranda');
  const [memberDivisionFilter, setMemberDivisionFilter] = useState<string>('all');

  const [members, setMembers] = useState<Member[]>(() =>
    loadFromStorage<Member[]>(MEMBERS_STORAGE_KEY, DEFAULT_MEMBERS)
  );
  const [agendas, setAgendas] = useState<AgendaItem[]>(() =>
    loadFromStorage<AgendaItem[]>(AGENDAS_STORAGE_KEY, DEFAULT_AGENDAS)
  );
  const [docs, setDocs] = useState<DocItem[]>(() =>
    loadFromStorage<DocItem[]>(DOCS_STORAGE_KEY, DEFAULT_DOCS)
  );

  const [toast, setToast] = useState<ToastState | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const showToast = useCallback((message: string, isError = false) => {
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, isError });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
    }, 2800);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(MEMBERS_STORAGE_KEY, JSON.stringify(members));
    } catch {
      // ignore quota errors
    }
  }, [members]);

  useEffect(() => {
    try {
      localStorage.setItem(AGENDAS_STORAGE_KEY, JSON.stringify(agendas));
    } catch {
      // ignore quota errors
    }
  }, [agendas]);

  useEffect(() => {
    try {
      localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(docs));
    } catch {
      // ignore quota errors
    }
  }, [docs]);

  const handleSaveMember = (data: Omit<Member, 'id'>, existingId?: string) => {
    if (existingId) {
      setMembers((prev) =>
        prev.map((m) => (m.id === existingId ? { ...m, ...data } : m))
      );
      showToast(`Data ${data.name} berhasil diperbarui!`);
    } else {
      const newId = `pru-${String(Date.now()).slice(-4)}`;
      setMembers((prev) => [{ id: newId, ...data }, ...prev]);
      showToast(`${data.name} berhasil ditambahkan ke tim!`);
    }
  };

  const handleDeleteMember = (id: string) => {
    const target = members.find((m) => m.id === id);
    setMembers((prev) => prev.filter((m) => m.id !== id));
    showToast(`${target?.name || 'Anggota'} telah dihapus dari direktori.`);
  };

  const handleAddAgenda = (data: Omit<AgendaItem, 'id'>) => {
    const newAgenda: AgendaItem = {
      ...data,
      id: `ag-${Date.now()}`,
    };
    setAgendas((prev) => [newAgenda, ...prev]);
    showToast('Agenda baru berhasil dijadwalkan!');
  };

  const handleToggleAgendaStatus = (id: string) => {
    setAgendas((prev) =>
      prev.map((ag) =>
        ag.id === id
          ? { ...ag, status: ag.status === 'Selesai' ? 'Akan Datang' : 'Selesai' }
          : ag
      )
    );
    showToast('Status agenda diperbarui.');
  };

  const handleToggleRsvp = (id: string) => {
    setAgendas((prev) =>
      prev.map((ag) => {
        if (ag.id !== id) return ag;
        const nextRsvped = !ag.rsvped;
        const nextCount = (ag.rsvpCount ?? 0) + (nextRsvped ? 1 : -1);
        return { ...ag, rsvped: nextRsvped, rsvpCount: Math.max(nextCount, 0) };
      })
    );
    showToast('Konfirmasi kehadiran Anda telah disimpan!');
  };

  const handleDeleteAgenda = (id: string) => {
    setAgendas((prev) => prev.filter((ag) => ag.id !== id));
    showToast('Agenda berhasil dihapus.');
  };

  const handleAddDoc = (data: Omit<DocItem, 'id'>) => {
    const newDoc: DocItem = {
      ...data,
      id: `doc-${Date.now()}`,
    };
    setDocs((prev) => [newDoc, ...prev]);
    showToast('Dokumentasi baru berhasil diterbitkan ke galeri!');
  };

  const handleUpdateDoc = (
    id: string,
    title: string,
    desc: string,
    category: DocCategory
  ) => {
    setDocs((prev) =>
      prev.map((d) => (d.id === id ? { ...d, title, desc, category } : d))
    );
    showToast('Dokumentasi berhasil diperbarui!');
  };

  const handleDeleteDoc = (id: string) => {
    setDocs((prev) => prev.filter((d) => d.id !== id));
    showToast('Foto dokumentasi telah dihapus.');
  };

  const handleSelectDivisionFromHome = (division: MemberDivision | 'BPH') => {
    setMemberDivisionFilter(division);
  };

  return (
    <AppShell
      activeTab={activeTab}
      onNavigate={setActiveTab}
      agendas={agendas}
      toast={toast}
    >
      {activeTab === 'beranda' && (
        <HomeView
          memberCount={members.length}
          agendas={agendas}
          docs={docs}
          onNavigate={setActiveTab}
          onSelectDivision={handleSelectDivisionFromHome}
          onToggleRsvp={handleToggleRsvp}
        />
      )}

      {activeTab === 'dokumentasi' && (
        <DocumentationView
          docs={docs}
          onAddDoc={handleAddDoc}
          onUpdateDoc={handleUpdateDoc}
          onDeleteDoc={handleDeleteDoc}
          onShowToast={showToast}
        />
      )}

      {activeTab === 'anggota' && (
        <MembersView
          members={members}
          activeDivisionFilter={memberDivisionFilter}
          onChangeDivisionFilter={setMemberDivisionFilter}
          onSaveMember={handleSaveMember}
          onDeleteMember={handleDeleteMember}
        />
      )}

      {activeTab === 'struktur-organisasi' && (
        <OrgStructureView
          members={members}
          onSaveMember={handleSaveMember}
          onDeleteMember={handleDeleteMember}
        />
      )}

      {activeTab === 'agenda' && (
        <AgendaView
          agendas={agendas}
          onAddAgenda={handleAddAgenda}
          onToggleStatus={handleToggleAgendaStatus}
          onToggleRsvp={handleToggleRsvp}
          onDeleteAgenda={handleDeleteAgenda}
        />
      )}

      {activeTab === 'google-drive' && <DriveView onShowToast={showToast} />}

      {activeTab === 'kontak' && <ContactView onShowToast={showToast} />}
    </AppShell>
  );
}
