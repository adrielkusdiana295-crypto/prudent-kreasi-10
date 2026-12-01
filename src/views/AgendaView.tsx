import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Info,
  MapPin,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { AgendaItem, AgendaStatus } from '../types/app';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface AgendaViewProps {
  agendas: AgendaItem[];
  onAddAgenda: (agenda: Omit<AgendaItem, 'id'>) => void;
  onToggleStatus: (id: string) => void;
  onToggleRsvp: (id: string) => void;
  onDeleteAgenda: (id: string) => void;
}

const MONTH_NAMES = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

export const AgendaView: React.FC<AgendaViewProps> = ({
  agendas,
  onAddAgenda,
  onToggleStatus,
  onToggleRsvp,
  onDeleteAgenda,
}) => {
  // Default to Maret 2025 where initial events are scheduled
  const [calYear, setCalYear] = useState(2025);
  const [calMonth, setCalMonth] = useState(2);
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'Akan Datang' | 'Selesai'>('all');

  const [detailId, setDetailId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Add Agenda form state
  const [title, setTitle] = useState('');
  const [dateInput, setDateInput] = useState('25 Maret 2025');
  const [timeInput, setTimeInput] = useState('14:00 WIB');
  const [locationInput, setLocationInput] = useState('');
  const [divisionInput, setDivisionInput] = useState('Kreatif & Marketing');
  const [statusInput, setStatusInput] = useState<AgendaStatus>('Akan Datang');
  const [descInput, setDescInput] = useState('');

  const totalCount = agendas.length;
  const upcomingCount = agendas.filter(
    (a) => a.status === 'Akan Datang' || a.status === 'Sedang Berlangsung'
  ).length;
  const completedCount = agendas.filter((a) => a.status === 'Selesai').length;

  const calendarCells = useMemo(() => {
    const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay();
    const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(calYear, calMonth, 0).getDate();

    const cells: { day: number; inCurrentMonth: boolean }[] = [];
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      cells.push({ day: daysInPrevMonth - i, inCurrentMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      cells.push({ day: d, inCurrentMonth: true });
    }
    const remainder = cells.length % 7;
    if (remainder !== 0) {
      for (let d = 1; d <= 7 - remainder; d++) {
        cells.push({ day: d, inCurrentMonth: false });
      }
    }
    return cells;
  }, [calYear, calMonth]);

  const monthAgendaMap = useMemo(() => {
    const map = new Map<number, AgendaItem[]>();
    agendas.forEach((ag) => {
      if (ag.year === calYear && ag.monthIndex === calMonth) {
        const arr = map.get(ag.dayNumber) || [];
        arr.push(ag);
        map.set(ag.dayNumber, arr);
      }
    });
    return map;
  }, [agendas, calYear, calMonth]);

  const filteredAgendas = useMemo(() => {
    return agendas.filter((item) => {
      const matchStatus =
        statusFilter === 'all' ||
        (statusFilter === 'Akan Datang'
          ? item.status === 'Akan Datang' || item.status === 'Sedang Berlangsung'
          : item.status === statusFilter);
      const matchDay =
        selectedDay === null ||
        (item.year === calYear && item.monthIndex === calMonth && item.dayNumber === selectedDay);
      return matchStatus && matchDay;
    });
  }, [agendas, statusFilter, selectedDay, calYear, calMonth]);

  const handlePrevMonth = () => {
    setSelectedDay(null);
    if (calMonth === 0) {
      setCalMonth(11);
      setCalYear((y) => y - 1);
    } else {
      setCalMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    setSelectedDay(null);
    if (calMonth === 11) {
      setCalMonth(0);
      setCalYear((y) => y + 1);
    } else {
      setCalMonth((m) => m + 1);
    }
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !dateInput.trim() || !timeInput.trim() || !locationInput.trim()) return;
    const matchDay = dateInput.match(/\d+/);
    const parsedDay = matchDay ? Math.min(Math.max(parseInt(matchDay[0], 10), 1), 31) : 25;

    onAddAgenda({
      title: title.trim(),
      date: dateInput.trim(),
      monthIndex: calMonth,
      year: calYear,
      dayNumber: parsedDay,
      time: timeInput.trim(),
      location: locationInput.trim(),
      division: divisionInput,
      status: statusInput,
      desc: descInput.trim() || 'Jadwal kegiatan resmi PRUDENT KREASI 10.',
      rsvped: false,
      rsvpCount: 1,
    });

    setTitle('');
    setLocationInput('');
    setDescInput('');
    setAddOpen(false);
  };

  const activeDetail = detailId ? agendas.find((a) => a.id === detailId) || null : null;

  return (
    <div className="flex flex-col gap-5">
      {/* Top Banner */}
      <section className="relative overflow-hidden bg-[#0e1c2f] text-white rounded-2xl p-5 sm:p-6 shadow-md">
        <div className="absolute -right-6 -bottom-6 w-32 h-32 rounded-full bg-[#fe6500]/20 blur-2xl pointer-events-none" />
        <div className="absolute -left-4 -top-4 w-24 h-24 rounded-full bg-[#4cd7f6]/20 blur-xl pointer-events-none" />

        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex flex-col min-w-0">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffdbcd]">
              Kalender Kerja & Event
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight mt-0.5">
              Agenda & Jadwal Kegiatan
            </h1>
            <p className="text-xs sm:text-sm text-[#bac7e1] mt-1">
              Pantau agenda bulanan PruMedia KG-PCC_10
            </p>
          </div>

          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="shrink-0 flex items-center gap-1.5 bg-[#fe6500] hover:bg-[#a33e00] text-white px-4 py-2.5 rounded-xl text-sm font-bold shadow-md active:scale-95 transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah</span>
          </button>
        </div>

        <div className="relative z-10 grid grid-cols-3 gap-2 mt-4 bg-white/10 rounded-xl p-3 text-center">
          <div className="flex flex-col items-center">
            <span className="text-lg sm:text-xl font-extrabold text-white tabular-nums">
              {totalCount}
            </span>
            <span className="text-[10px] sm:text-[11px] font-bold uppercase text-[#bac7e1]">
              Total Agenda
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-lg sm:text-xl font-extrabold text-[#4cd7f6] tabular-nums">
              {upcomingCount}
            </span>
            <span className="text-[10px] sm:text-[11px] font-bold uppercase text-[#bac7e1]">
              Akan Datang
            </span>
          </div>
          <div className="flex flex-col items-center">
            <span className="text-lg sm:text-xl font-extrabold text-[#ffdbcd] tabular-nums">
              {completedCount}
            </span>
            <span className="text-[10px] sm:text-[11px] font-bold uppercase text-[#bac7e1]">
              Selesai
            </span>
          </div>
        </div>
      </section>

      {/* Main Split: Calendar + Agenda List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Interactive Mini Calendar Card */}
        <section className="lg:col-span-5 bg-white rounded-2xl p-4 sm:p-5 shadow-sm border border-[#c5c6cd]/30 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-[#dce9ff] flex items-center justify-center text-[#0e1c2f]">
                <Calendar className="w-5 h-5" />
              </div>
              <div className="flex flex-col">
                <span className="text-sm sm:text-base font-bold text-[#0b1c30]">
                  {MONTH_NAMES[calMonth]} {calYear}
                </span>
                <span className="text-xs text-[#44474c]">Periode Aktif KG-PCC_10</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={handlePrevMonth}
                aria-label="Bulan Sebelumnya"
                className="w-9 h-9 rounded-xl bg-[#eff4ff] text-[#0b1c30] flex items-center justify-center hover:bg-[#dce9ff] transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={handleNextMonth}
                aria-label="Bulan Selanjutnya"
                className="w-9 h-9 rounded-xl bg-[#eff4ff] text-[#0b1c30] flex items-center justify-center hover:bg-[#dce9ff] transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div>
            <div className="grid grid-cols-7 text-center text-[11px] font-bold uppercase text-[#44474c] py-1">
              {WEEKDAYS.map((wd) => (
                <span key={wd}>{wd}</span>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1 text-center text-xs mt-1 tabular-nums">
              {calendarCells.map((cell, idx) => {
                if (!cell.inCurrentMonth) {
                  return (
                    <span key={`out-${idx}`} className="py-2 text-[#c5c6cd]">
                      {cell.day}
                    </span>
                  );
                }

                const dayEvents = monthAgendaMap.get(cell.day) || [];
                const hasEvent = dayEvents.length > 0;
                const isSelected = selectedDay === cell.day;
                const allCompleted =
                  hasEvent && dayEvents.every((e) => e.status === 'Selesai');

                return (
                  <button
                    key={`in-${cell.day}`}
                    type="button"
                    onClick={() =>
                      setSelectedDay((prev) => (prev === cell.day ? null : cell.day))
                    }
                    className={`py-1.5 rounded-xl flex flex-col items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-[#0e1c2f] text-white font-bold shadow-sm'
                        : hasEvent
                          ? allCompleted
                            ? 'bg-[#dce9ff] text-[#0b1c30] font-bold'
                            : 'bg-[#ffdbcd]/70 text-[#a33e00] font-bold hover:bg-[#ffdbcd]'
                          : 'text-[#0b1c30] hover:bg-[#eff4ff]'
                    }`}
                  >
                    <span>{cell.day}</span>
                    {hasEvent && (
                      <span
                        className={`w-1.5 h-1.5 rounded-full mt-0.5 ${
                          isSelected
                            ? 'bg-[#fe6500]'
                            : allCompleted
                              ? 'bg-[#75777d]'
                              : 'bg-[#fe6500]'
                        }`}
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Status Filter Segmented Control */}
          <div className="bg-[#eff4ff] p-1 rounded-xl grid grid-cols-3 gap-1">
            {(['all', 'Akan Datang', 'Selesai'] as const).map((tab) => {
              const active = statusFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setStatusFilter(tab)}
                  className={`py-2 text-center rounded-lg text-xs font-semibold transition-all whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#0b1c30] shadow-sm'
                      : 'text-[#44474c] hover:text-[#0b1c30]'
                  }`}
                >
                  {tab === 'all' ? 'Semua' : tab}
                </button>
              );
            })}
          </div>
        </section>

        {/* Agenda List Section */}
        <section className="lg:col-span-7 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-[#0b1c30]">Daftar Jadwal</h2>
            <div className="flex items-center gap-2">
              {selectedDay !== null && (
                <button
                  type="button"
                  onClick={() => setSelectedDay(null)}
                  className="text-xs font-semibold text-[#0090a9] hover:underline"
                >
                  Tanggal {selectedDay} (Reset)
                </button>
              )}
              <span className="text-[11px] font-bold uppercase text-[#a33e00] tracking-wider">
                {statusFilter === 'all' ? 'Semua Agenda' : statusFilter}
              </span>
            </div>
          </div>

          {filteredAgendas.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-8 text-center bg-white rounded-2xl shadow-sm border border-[#c5c6cd]/30">
              <div className="w-14 h-14 rounded-full bg-[#e5eeff] flex items-center justify-center text-[#44474c] mb-3">
                <Calendar className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-[#0b1c30]">Tidak Ada Agenda</h3>
              <p className="text-xs sm:text-sm text-[#44474c] mt-1 max-w-xs">
                Tidak ditemukan jadwal untuk filter ini. Tambahkan agenda baru untuk mengisi
                kegiatan.
              </p>
              <button
                type="button"
                onClick={() => setAddOpen(true)}
                className="mt-4 bg-[#fe6500] text-white px-4 py-2 rounded-xl text-xs font-bold shadow-sm hover:bg-[#a33e00]"
              >
                + Buat Jadwal Baru
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {filteredAgendas.map((item) => {
                const isCompleted = item.status === 'Selesai';
                const topStripe =
                  item.division === 'IT'
                    ? 'bg-[#4cd7f6]'
                    : item.division === 'BPH'
                      ? 'bg-[#0e1c2f]'
                      : item.division === 'Humas'
                        ? 'bg-[#a33e00]'
                        : 'bg-[#fe6500]';

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setDetailId(item.id)}
                    className="text-left relative overflow-hidden bg-white rounded-2xl p-4 shadow-sm border border-[#c5c6cd]/30 hover:shadow-md active:scale-[0.99] transition-all flex flex-col gap-2"
                  >
                    <div className={`absolute top-0 left-0 right-0 h-1 ${topStripe}`} />

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wide">
                        <span className={isCompleted ? 'text-[#75777d]' : 'text-[#a33e00]'}>
                          {item.division}
                        </span>
                        <span aria-hidden="true" className="text-[#c5c6cd]">
                          ·
                        </span>
                        <span className={isCompleted ? 'text-[#44474c]' : 'text-[#0090a9]'}>
                          {item.status}
                        </span>
                      </div>
                      <ChevronRight className="w-4 h-4 text-[#75777d] shrink-0" />
                    </div>

                    <h3 className="text-sm sm:text-base font-bold text-[#0b1c30] leading-snug">
                      {item.title}
                    </h3>

                    <div className="grid grid-cols-2 gap-2 text-xs text-[#44474c] pt-1">
                      <div className="flex items-center gap-1.5 truncate tabular-nums">
                        <Calendar className="w-3.5 h-3.5 text-[#a33e00] shrink-0" />
                        <span className="truncate">{item.date}</span>
                      </div>
                      <div className="flex items-center gap-1.5 truncate tabular-nums">
                        <Clock className="w-3.5 h-3.5 text-[#0090a9] shrink-0" />
                        <span className="truncate">{item.time}</span>
                      </div>
                      <div className="flex items-center gap-1.5 col-span-2 truncate">
                        <MapPin className="w-3.5 h-3.5 text-[#a33e00] shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Detail Modal */}
      {activeDetail && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setDetailId(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-5 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="text-[11px] font-bold uppercase text-[#a33e00] tracking-wider">
                  {activeDetail.division}
                </span>
                <h3 className="text-lg font-bold text-[#0b1c30] leading-snug mt-0.5">
                  {activeDetail.title}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Tutup rincian agenda"
                onClick={() => setDetailId(null)}
                className="w-9 h-9 rounded-full bg-[#e5eeff] flex items-center justify-center text-[#44474c] hover:text-[#0b1c30] shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3 text-sm">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#e5eeff] flex items-center justify-center text-[#a33e00]">
                  <Calendar className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#75777d] block">
                    Tanggal
                  </span>
                  <span className="font-semibold text-[#0b1c30] tabular-nums">
                    {activeDetail.date}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#e5eeff] flex items-center justify-center text-[#0090a9]">
                  <Clock className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#75777d] block">
                    Waktu Pelaksanaan
                  </span>
                  <span className="font-semibold text-[#0b1c30] tabular-nums">
                    {activeDetail.time}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#e5eeff] flex items-center justify-center text-[#a33e00]">
                  <MapPin className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#75777d] block">
                    Lokasi Kegiatan
                  </span>
                  <span className="font-semibold text-[#0b1c30]">{activeDetail.location}</span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#e5eeff] flex items-center justify-center text-[#0e1c2f]">
                  <Info className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] font-bold uppercase text-[#75777d] block">
                    Status Saat Ini
                  </span>
                  <span className="font-bold text-[#0b1c30]">{activeDetail.status}</span>
                </div>
              </div>

              <div className="bg-[#eff4ff] rounded-xl p-3.5">
                <span className="text-[10px] font-bold uppercase text-[#75777d] block mb-1">
                  Keterangan / Agenda
                </span>
                <p className="text-xs sm:text-sm text-[#0b1c30] leading-relaxed">
                  {activeDetail.desc}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={() => setConfirmDeleteId(activeDetail.id)}
                className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#ffdad6] text-[#93000a] text-xs font-bold hover:bg-[#ba1a1a] hover:text-white transition-colors"
              >
                <Trash2 className="w-4 h-4" />
                <span>Hapus</span>
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleRsvp(activeDetail.id)}
                  className={`px-3 py-2 rounded-xl text-xs font-bold transition-colors ${
                    activeDetail.rsvped
                      ? 'bg-[#acedff] text-[#001f26]'
                      : 'bg-[#fe6500] text-white hover:bg-[#a33e00]'
                  }`}
                >
                  {activeDetail.rsvped ? 'Hadir ✓' : 'Presensi'}
                </button>
                <button
                  type="button"
                  onClick={() => onToggleStatus(activeDetail.id)}
                  className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0e1c2f] text-white text-xs font-bold hover:bg-[#213145] transition-colors"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>
                    {activeDetail.status === 'Selesai' ? 'Belum Selesai' : 'Tandai Selesai'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Agenda Modal */}
      {addOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setAddOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-5 flex flex-col gap-3 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-1">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#fe6500] text-white flex items-center justify-center">
                  <CalendarPlus className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#0b1c30]">Tambah Agenda Baru</h3>
                  <p className="text-xs text-[#44474c]">Jadwalkan kegiatan PRUDENT KREASI 10</p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Tutup form agenda"
                onClick={() => setAddOpen(false)}
                className="w-8 h-8 rounded-full bg-[#e5eeff] flex items-center justify-center text-[#44474c]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="flex flex-col gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Nama Kegiatan *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Contoh: Rapat Koordinasi Tim Kreatif"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                    Tanggal *
                  </label>
                  <input
                    type="text"
                    required
                    value={dateInput}
                    onChange={(e) => setDateInput(e.target.value)}
                    placeholder="25 Maret 2025"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                    Waktu *
                  </label>
                  <input
                    type="text"
                    required
                    value={timeInput}
                    onChange={(e) => setTimeInput(e.target.value)}
                    placeholder="14:00 WIB"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Lokasi *
                </label>
                <input
                  type="text"
                  required
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  placeholder="Ruang Lab Multimedia / Google Meet"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                    Divisi Penyelenggara
                  </label>
                  <select
                    value={divisionInput}
                    onChange={(e) => setDivisionInput(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  >
                    <option value="BPH">BPH</option>
                    <option value="Kreatif & Marketing">Kreatif & Marketing</option>
                    <option value="IT">IT</option>
                    <option value="Humas">Humas</option>
                    <option value="Produksi">Produksi</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                    Status
                  </label>
                  <select
                    value={statusInput}
                    onChange={(e) => setStatusInput(e.target.value as AgendaStatus)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  >
                    <option value="Akan Datang">Akan Datang</option>
                    <option value="Sedang Berlangsung">Sedang Berlangsung</option>
                    <option value="Selesai">Selesai</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Deskripsi & Catatan
                </label>
                <textarea
                  rows={3}
                  value={descInput}
                  onChange={(e) => setDescInput(e.target.value)}
                  placeholder="Tuliskan poin pembahasan atau perlengkapan yang perlu dipersiapkan..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAddOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#e5eeff] text-[#0b1c30] text-sm font-semibold hover:bg-[#dce9ff]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#fe6500] hover:bg-[#a33e00] text-white text-sm font-bold shadow-sm"
                >
                  Simpan Agenda
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Hapus Agenda"
        description="Apakah Anda yakin ingin menghapus jadwal agenda kegiatan ini?"
        confirmLabel="Hapus Agenda"
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) {
            onDeleteAgenda(confirmDeleteId);
            setConfirmDeleteId(null);
            setDetailId(null);
          }
        }}
      />
    </div>
  );
};
