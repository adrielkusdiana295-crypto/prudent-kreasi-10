import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  ChevronDown,
  Download,
  Edit3,
  FolderUp,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Maximize2,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { DocCategory, DocItem } from '../types/app';
import { ConfirmDialog } from '../components/ConfirmDialog';

interface DocumentationViewProps {
  docs: DocItem[];
  onAddDoc: (doc: Omit<DocItem, 'id'>) => void;
  onUpdateDoc: (id: string, title: string, desc: string, category: DocCategory) => void;
  onDeleteDoc: (id: string) => void;
  onShowToast: (message: string, isError?: boolean) => void;
}

const CATEGORIES: DocCategory[] = [
  'Kreatif & Desain',
  'Rapat & Pleno',
  'Workshop',
  'Sosialisasi',
  'Humas Gathering',
  'Santai & Bonding',
];

const FALLBACK_DOC_IMG = '/src/assets/images/doc_brand_brainstorming_1796096240885.jpg';

function formatIsoToIndo(iso: string): string {
  if (!iso) return '5 Maret 2025';
  const parts = iso.split('-');
  if (parts.length !== 3) return iso;
  const months = [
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
  const m = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  return `${d} ${months[m] || parts[1]} ${parts[0]}`;
}

export const DocumentationView: React.FC<DocumentationViewProps> = ({
  docs,
  onAddDoc,
  onUpdateDoc,
  onDeleteDoc,
  onShowToast,
}) => {
  const [quickOpen, setQuickOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [lightboxDoc, setLightboxDoc] = useState<DocItem | null>(null);
  const [editingDoc, setEditingDoc] = useState<DocItem | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Quick upload state
  const [quickTitle, setQuickTitle] = useState('');
  const [quickCategory, setQuickCategory] = useState<DocCategory>('Kreatif & Desain');
  const [quickDate, setQuickDate] = useState('2025-03-05');
  const [quickFileName, setQuickFileName] = useState('');
  const [quickPreviewUrl, setQuickPreviewUrl] = useState('');

  // Full upload modal state
  const [modalTitle, setModalTitle] = useState('');
  const [modalCategory, setModalCategory] = useState<DocCategory>('Kreatif & Desain');
  const [modalDate, setModalDate] = useState('2025-03-05');
  const [modalAuthor, setModalAuthor] = useState('');
  const [modalDesc, setModalDesc] = useState('');
  const [modalPreviewUrl, setModalPreviewUrl] = useState('');

  // Edit modal state
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editCategory, setEditCategory] = useState<DocCategory>('Kreatif & Desain');

  const categoryCounts = useMemo(() => {
    const map: Record<string, number> = { all: docs.length };
    CATEGORIES.forEach((cat) => {
      map[cat] = docs.filter((d) => d.category === cat).length;
    });
    return map;
  }, [docs]);

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return docs.filter((doc) => {
      const matchCat = filterCategory === 'all' || doc.category === filterCategory;
      const matchQuery =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.desc.toLowerCase().includes(q) ||
        doc.author.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [docs, filterCategory, searchQuery]);

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    onLoad: (dataUrl: string, fileName: string) => void
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onLoad(reader.result, file.name);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleQuickSubmit = () => {
    if (!quickTitle.trim()) {
      onShowToast('Harap isi judul kegiatan!', true);
      return;
    }
    onAddDoc({
      title: quickTitle.trim(),
      category: quickCategory,
      date: formatIsoToIndo(quickDate),
      author: 'PruMedia Kreatif',
      desc: 'Dokumentasi berhasil diunggah melalui panel cepat PRUDENT KREASI 10.',
      imageUrl: quickPreviewUrl || FALLBACK_DOC_IMG,
      imageAlt: quickTitle.trim(),
    });
    setQuickTitle('');
    setQuickFileName('');
    setQuickPreviewUrl('');
    setQuickOpen(false);
  };

  const handleFullSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalTitle.trim()) return;
    onAddDoc({
      title: modalTitle.trim(),
      category: modalCategory,
      date: formatIsoToIndo(modalDate),
      author: modalAuthor.trim() || 'Tim PruMedia',
      desc: modalDesc.trim() || 'Dokumentasi resmi PRUDENT KREASI 10.',
      imageUrl: modalPreviewUrl || FALLBACK_DOC_IMG,
      imageAlt: modalTitle.trim(),
    });
    setModalTitle('');
    setModalAuthor('');
    setModalDesc('');
    setModalPreviewUrl('');
    setUploadModalOpen(false);
  };

  const openEditModal = (doc: DocItem) => {
    setEditingDoc(doc);
    setEditTitle(doc.title);
    setEditDesc(doc.desc);
    setEditCategory(doc.category);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingDoc || !editTitle.trim()) return;
    onUpdateDoc(editingDoc.id, editTitle.trim(), editDesc.trim(), editCategory);
    setEditingDoc(null);
  };

  const handleShareDoc = async (doc: DocItem) => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: doc.title,
          text: doc.desc,
          url: window.location.href,
        });
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(`${doc.title} — ${window.location.href}`);
        onShowToast('Tautan dokumentasi disalin ke papan klip!');
      } else {
        onShowToast('Tautan dokumentasi siap dibagikan!');
      }
    } catch {
      onShowToast('Tautan dokumentasi disalin ke papan klip!');
    }
  };

  const handleDownloadDoc = (doc: DocItem) => {
    const link = document.createElement('a');
    link.href = doc.imageUrl;
    link.download = `${doc.title.toLowerCase().replace(/\s+/g, '_')}.jpg`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    onShowToast('Mengunduh foto dokumentasi...');
  };

  return (
    <div className="flex flex-col gap-5">
      {/* 1. Header Banner */}
      <section className="relative overflow-hidden rounded-2xl bg-[#0e1c2f] p-5 sm:p-6 text-white shadow-md">
        <div className="absolute -right-10 -bottom-10 w-44 h-44 rounded-full bg-[#fe6500]/20 blur-2xl pointer-events-none" />
        <div className="absolute -left-12 -top-12 w-36 h-36 rounded-full bg-[#4cd7f6]/15 blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col gap-3">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#ffdbcd]">
            Arsip Visual & Memori Tim
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Galeri Dokumentasi
          </h1>
          <p className="text-xs sm:text-sm text-[#bac7e1] max-w-2xl leading-relaxed">
            Kumpulan memori, momen kolaborasi, dan rekam jejak program kerja PRUDENT KREASI 10
            (PruMedia / KG-PCC_10).
          </p>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-[#d6e3fe] tabular-nums">
              <span>{docs.length} Dokumentasi</span>
              <span aria-hidden="true">·</span>
              <span>6 Kategori</span>
              <span aria-hidden="true">·</span>
              <span>Terverifikasi</span>
            </div>

            <button
              type="button"
              onClick={() => setUploadModalOpen(true)}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#fe6500] hover:bg-[#a33e00] text-white text-sm font-bold shadow-md active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Upload Foto Baru</span>
            </button>
          </div>
        </div>
      </section>

      {/* 2. Quick Upload Expandable Accordion */}
      <section className="rounded-2xl bg-white p-4 sm:p-5 shadow-sm border border-[#c5c6cd]/30 flex flex-col gap-3">
        <button
          type="button"
          onClick={() => setQuickOpen((prev) => !prev)}
          className="flex items-center justify-between w-full text-left"
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#ffdbcd]/70 text-[#a33e00] flex items-center justify-center">
              <Upload className="w-4 h-4" />
            </div>
            <h2 className="text-sm sm:text-base font-bold text-[#0b1c30]">
              Unggah Cepat Dokumentasi
            </h2>
          </div>
          <span className="w-8 h-8 rounded-full flex items-center justify-center bg-[#e5eeff] text-[#44474c]">
            <ChevronDown
              className={`w-4 h-4 transition-transform duration-200 ${
                quickOpen ? 'rotate-180' : ''
              }`}
            />
          </span>
        </button>

        {quickOpen && (
          <div className="flex flex-col gap-3 pt-2 border-t border-[#eff4ff]">
            <label className="group flex flex-col items-center justify-center p-5 rounded-xl bg-[#eff4ff] hover:bg-[#e5eeff] cursor-pointer transition-colors border border-dashed border-[#c5c6cd]">
              <div className="w-11 h-11 rounded-full bg-[#fe6500]/15 flex items-center justify-center text-[#a33e00] mb-2">
                <FolderUp className="w-5 h-5" />
              </div>
              <p className="text-sm font-semibold text-[#0b1c30] text-center">
                Pilih Foto Dokumentasi
              </p>
              <p className="text-xs text-[#44474c] text-center mt-0.5">
                PNG, JPG, JPEG (Maks. 10MB)
              </p>
              <input
                type="file"
                accept="image/png, image/jpeg, image/jpg"
                className="hidden"
                onChange={(e) =>
                  handleFileChange(e, (url, name) => {
                    setQuickPreviewUrl(url);
                    setQuickFileName(name);
                  })
                }
              />
            </label>

            {quickPreviewUrl && (
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#e5eeff]">
                <img
                  src={quickPreviewUrl}
                  alt="Pratinjau foto"
                  className="w-14 h-14 rounded-lg object-cover shrink-0"
                />
                <div className="flex flex-col min-w-0 flex-1">
                  <span className="text-xs font-bold text-[#0b1c30] truncate">
                    {quickFileName || 'foto_kegiatan.jpg'}
                  </span>
                  <span className="text-[11px] font-semibold text-[#0090a9]">Siap diunggah</span>
                </div>
                <button
                  type="button"
                  aria-label="Hapus foto terpilih"
                  onClick={() => {
                    setQuickPreviewUrl('');
                    setQuickFileName('');
                  }}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-[#ba1a1a] hover:bg-[#ffdad6]/60"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}

            <div className="flex flex-col gap-1">
              <label className="text-[11px] font-bold uppercase text-[#44474c]">
                Judul Acara / Dokumentasi
              </label>
              <input
                type="text"
                value={quickTitle}
                onChange={(e) => setQuickTitle(e.target.value)}
                placeholder="Contoh: Rapat Koordinasi Pengurus PruMedia"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase text-[#44474c]">Kategori</label>
                <select
                  value={quickCategory}
                  onChange={(e) => setQuickCategory(e.target.value as DocCategory)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-col gap-1">
                <label className="text-[11px] font-bold uppercase text-[#44474c]">Tanggal</label>
                <input
                  type="date"
                  value={quickDate}
                  onChange={(e) => setQuickDate(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={handleQuickSubmit}
              className="w-full py-2.5 rounded-xl bg-[#0e1c2f] hover:bg-[#213145] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Simpan ke Galeri</span>
            </button>
          </div>
        )}
      </section>

      {/* 3. Search Bar + Filter Tabs + View Switcher */}
      <div className="flex flex-col gap-2.5">
        <div className="relative flex items-center">
          <Search className="w-4 h-4 absolute left-3.5 text-[#75777d] pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama dokumentasi, divisi, atau acara..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-white text-[#0b1c30] text-sm placeholder:text-[#75777d] shadow-sm border border-[#c5c6cd]/40 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
          />
          {searchQuery && (
            <button
              type="button"
              aria-label="Hapus pencarian"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 w-7 h-7 rounded-full flex items-center justify-center text-[#75777d] hover:text-[#0b1c30]"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1 flex-1 min-w-0">
            <button
              type="button"
              onClick={() => setFilterCategory('all')}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                filterCategory === 'all'
                  ? 'bg-[#fe6500] text-white shadow-sm'
                  : 'bg-[#e5eeff] text-[#44474c] hover:bg-[#dce9ff]'
              }`}
            >
              Semua ({categoryCounts.all})
            </button>
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilterCategory(cat)}
                className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap ${
                  filterCategory === cat
                    ? 'bg-[#fe6500] text-white shadow-sm'
                    : 'bg-[#e5eeff] text-[#44474c] hover:bg-[#dce9ff]'
                }`}
              >
                {cat} ({categoryCounts[cat] || 0})
              </button>
            ))}
          </div>

          <div className="flex items-center p-1 rounded-xl bg-[#e5eeff] shrink-0">
            <button
              type="button"
              aria-label="Tampilan Grid"
              onClick={() => setViewMode('grid')}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                viewMode === 'grid'
                  ? 'bg-white text-[#a33e00] shadow-sm'
                  : 'text-[#44474c] hover:text-[#0b1c30]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              aria-label="Tampilan Daftar"
              onClick={() => setViewMode('list')}
              className={`w-8 h-8 rounded-lg flex items-center justify-center transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-[#a33e00] shadow-sm'
                  : 'text-[#44474c] hover:text-[#0b1c30]'
              }`}
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* 4. Gallery Container */}
      {filteredDocs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-12 px-4 text-center rounded-2xl bg-white border border-[#c5c6cd]/30">
          <div className="w-16 h-16 rounded-full bg-[#e5eeff] flex items-center justify-center text-[#75777d] mb-3">
            <ImageIcon className="w-8 h-8" />
          </div>
          <h3 className="text-base font-bold text-[#0b1c30]">Dokumentasi Tidak Ditemukan</h3>
          <p className="text-xs sm:text-sm text-[#44474c] max-w-xs mt-1">
            Tidak ada foto kegiatan yang cocok dengan kata kunci atau filter yang Anda pilih.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setFilterCategory('all');
            }}
            className="mt-4 px-4 py-2 rounded-xl bg-[#dce9ff] text-[#0b1c30] text-xs font-semibold hover:bg-[#d3e4fe]"
          >
            Reset Pencarian & Filter
          </button>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredDocs.map((doc) => (
            <article
              key={doc.id}
              onClick={() => setLightboxDoc(doc)}
              className="group cursor-pointer flex flex-col rounded-2xl bg-white overflow-hidden shadow-sm border border-[#c5c6cd]/30 hover:shadow-md transition-all"
            >
              <div className="relative w-full aspect-[4/3] bg-[#e5eeff] overflow-hidden">
                <img
                  src={doc.imageUrl}
                  alt={doc.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <button
                  type="button"
                  aria-label={`Perbesar ${doc.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxDoc(doc);
                  }}
                  className="absolute bottom-2 right-2 w-8 h-8 rounded-full bg-[#213145]/80 text-white backdrop-blur-sm flex items-center justify-center hover:bg-[#0e1c2f]"
                >
                  <Maximize2 className="w-3.5 h-3.5" />
                </button>
              </div>
              <div className="p-3 flex flex-col flex-1 justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#75777d] tabular-nums">
                    <span className="text-[#a33e00] font-semibold truncate">{doc.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className="shrink-0">{doc.date}</span>
                  </div>
                  <h3 className="text-xs sm:text-sm font-bold text-[#0b1c30] leading-snug line-clamp-2 mt-1">
                    {doc.title}
                  </h3>
                </div>
                <div className="flex items-center justify-between pt-1 border-t border-[#eff4ff]">
                  <span className="text-[11px] text-[#0090a9] font-semibold truncate">
                    {doc.author}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      aria-label={`Edit ${doc.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditModal(doc);
                      }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#75777d] hover:text-[#0b1c30] hover:bg-[#eff4ff]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      aria-label={`Hapus ${doc.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setConfirmDeleteId(doc.id);
                      }}
                      className="w-7 h-7 rounded-lg flex items-center justify-center text-[#75777d] hover:text-[#ba1a1a] hover:bg-[#ffdad6]/40"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {filteredDocs.map((doc) => (
            <article
              key={doc.id}
              onClick={() => setLightboxDoc(doc)}
              className="group cursor-pointer flex items-center gap-4 rounded-2xl bg-white p-3 shadow-sm border border-[#c5c6cd]/30 hover:shadow-md transition-all"
            >
              <div className="w-24 h-20 sm:w-32 sm:h-24 rounded-xl overflow-hidden shrink-0 bg-[#e5eeff]">
                <img
                  src={doc.imageUrl}
                  alt={doc.imageAlt}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="flex flex-col min-w-0 flex-1 gap-1">
                <div className="flex items-center gap-2 text-[11px] font-semibold text-[#75777d] tabular-nums">
                  <span className="text-[#a33e00]">{doc.category}</span>
                  <span aria-hidden="true">·</span>
                  <span>{doc.date}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#0090a9]">{doc.author}</span>
                </div>
                <h3 className="text-sm sm:text-base font-bold text-[#0b1c30] truncate">
                  {doc.title}
                </h3>
                <p className="text-xs text-[#44474c] line-clamp-2">{doc.desc}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  aria-label={`Edit ${doc.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    openEditModal(doc);
                  }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-[#75777d] hover:text-[#0b1c30] hover:bg-[#eff4ff]"
                >
                  <Edit3 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label={`Hapus ${doc.title}`}
                  onClick={(e) => {
                    e.stopPropagation();
                    setConfirmDeleteId(doc.id);
                  }}
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-[#75777d] hover:text-[#ba1a1a] hover:bg-[#ffdad6]/40"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Archive Verification Footer Note */}
      <div className="flex items-center justify-center pt-1">
        <div className="flex items-center gap-2 px-4 py-2 rounded-xl bg-[#e5eeff] text-[#44474c] text-xs font-semibold">
          <ShieldCheck className="w-4 h-4 text-[#a33e00]" />
          <span>Seluruh arsip terverifikasi oleh PruMedia KG-PCC_10</span>
        </div>
      </div>

      {/* Modal A: Full Upload Form */}
      {uploadModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setUploadModalOpen(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 bg-[#0e1c2f] text-white flex items-center justify-between sticky top-0 z-10">
              <div>
                <h3 className="text-base font-bold">Unggah Dokumentasi</h3>
                <span className="text-[11px] text-[#bac7e1]">PRUDENT KREASI 10 · PruMedia</span>
              </div>
              <button
                type="button"
                aria-label="Tutup form unggah"
                onClick={() => setUploadModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#bac7e1] hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFullSubmit} className="p-5 flex flex-col gap-3.5">
              <label className="flex flex-col items-center justify-center p-5 rounded-xl bg-[#eff4ff] hover:bg-[#e5eeff] cursor-pointer transition-colors border border-dashed border-[#c5c6cd]">
                <FolderUp className="w-8 h-8 text-[#a33e00] mb-2" />
                <p className="text-sm font-bold text-[#0b1c30] text-center">
                  Pilih Berkas atau Tarik Foto
                </p>
                <p className="text-xs text-[#44474c] text-center mt-0.5">
                  Format JPG, JPEG, PNG hingga 10MB
                </p>
                <input
                  type="file"
                  accept="image/png, image/jpeg, image/jpg"
                  className="hidden"
                  onChange={(e) =>
                    handleFileChange(e, (url) => {
                      setModalPreviewUrl(url);
                    })
                  }
                />
              </label>

              {modalPreviewUrl && (
                <div className="relative rounded-xl overflow-hidden bg-[#e5eeff] aspect-video">
                  <img
                    src={modalPreviewUrl}
                    alt="Pratinjau foto"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    aria-label="Hapus pratinjau"
                    onClick={() => setModalPreviewUrl('')}
                    className="absolute top-2 right-2 w-7 h-7 rounded-full bg-[#213145]/80 text-white flex items-center justify-center"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Judul Kegiatan / Acara *
                </label>
                <input
                  type="text"
                  required
                  value={modalTitle}
                  onChange={(e) => setModalTitle(e.target.value)}
                  placeholder="Misal: Pelatihan Motion Graphic KG-10"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                    Kategori *
                  </label>
                  <select
                    value={modalCategory}
                    onChange={(e) => setModalCategory(e.target.value as DocCategory)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                    Tanggal Acara *
                  </label>
                  <input
                    type="date"
                    required
                    value={modalDate}
                    onChange={(e) => setModalDate(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Divisi / Penanggung Jawab
                </label>
                <input
                  type="text"
                  value={modalAuthor}
                  onChange={(e) => setModalAuthor(e.target.value)}
                  placeholder="Misal: Divisi Multimedia & Desain"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Deskripsi & Catatan Kegiatan
                </label>
                <textarea
                  rows={3}
                  value={modalDesc}
                  onChange={(e) => setModalDesc(e.target.value)}
                  placeholder="Tuliskan gambaran jalannya kegiatan, poin penting, atau hasil dokumentasi..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500] resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setUploadModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#44474c] hover:bg-[#e5eeff]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#fe6500] hover:bg-[#a33e00] text-white text-sm font-bold shadow-sm flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Simpan ke Galeri</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal B: Edit Documentation */}
      {editingDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#213145]/60 backdrop-blur-sm"
          onClick={() => setEditingDoc(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-md rounded-2xl bg-white shadow-2xl p-5 flex flex-col gap-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#0b1c30]">Edit Dokumentasi</h3>
              <button
                type="button"
                aria-label="Tutup edit"
                onClick={() => setEditingDoc(null)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-[#75777d] hover:bg-[#e5eeff]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="flex flex-col gap-3">
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Judul Dokumentasi *
                </label>
                <input
                  type="text"
                  required
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                />
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Kategori
                </label>
                <select
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value as DocCategory)}
                  className="w-full px-3 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500]"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold uppercase text-[#44474c] mb-1">
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  value={editDesc}
                  onChange={(e) => setEditDesc(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#f8f9ff] text-[#0b1c30] text-sm border border-[#c5c6cd]/50 focus:outline-none focus:ring-2 focus:ring-[#fe6500] resize-none"
                />
              </div>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingDoc(null)}
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-[#44474c] hover:bg-[#e5eeff]"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#fe6500] hover:bg-[#a33e00] text-white text-sm font-bold"
                >
                  Simpan Perubahan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal C: Lightbox */}
      {lightboxDoc && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#213145]/80 backdrop-blur-md"
          onClick={() => setLightboxDoc(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-2xl rounded-2xl bg-white overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative w-full aspect-[16/10] bg-[#0e1c2f] flex items-center justify-center overflow-hidden">
              <img
                src={lightboxDoc.imageUrl}
                alt={lightboxDoc.imageAlt}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain"
              />
              <button
                type="button"
                aria-label="Tutup lightbox"
                onClick={() => setLightboxDoc(null)}
                className="absolute top-3 right-3 w-9 h-9 rounded-full bg-[#213145]/80 text-white backdrop-blur-md flex items-center justify-center hover:bg-[#0e1c2f]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 flex flex-col gap-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#75777d]">
                <span className="flex items-center gap-1.5 tabular-nums">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>{lightboxDoc.date}</span>
                  <span aria-hidden="true">·</span>
                  <span className="text-[#a33e00]">{lightboxDoc.category}</span>
                </span>
                <span className="text-[#a33e00]">{lightboxDoc.author}</span>
              </div>

              <h3 className="text-lg sm:text-xl font-bold text-[#0b1c30] leading-snug">
                {lightboxDoc.title}
              </h3>
              <p className="text-sm text-[#44474c] leading-relaxed">{lightboxDoc.desc}</p>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-3 mt-1 border-t border-[#eff4ff]">
                <div className="flex items-center gap-1.5 text-xs text-[#75777d]">
                  <ShieldCheck className="w-4 h-4 text-[#0090a9]" />
                  <span>KG-PCC_10 Cloud Sync</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShareDoc(lightboxDoc)}
                    className="px-3.5 py-2 rounded-xl bg-[#e5eeff] hover:bg-[#dce9ff] text-[#0b1c30] text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <Share2 className="w-3.5 h-3.5" />
                    <span>Bagikan</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDownloadDoc(lightboxDoc)}
                    className="px-3.5 py-2 rounded-xl bg-[#fe6500] hover:bg-[#a33e00] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Foto</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        open={Boolean(confirmDeleteId)}
        title="Hapus Dokumentasi"
        description="Hapus foto dokumentasi ini dari arsip galeri PRUDENT KREASI 10?"
        confirmLabel="Hapus Foto"
        onCancel={() => setConfirmDeleteId(null)}
        onConfirm={() => {
          if (confirmDeleteId) {
            onDeleteDoc(confirmDeleteId);
            setConfirmDeleteId(null);
          }
        }}
      />
    </div>
  );
};
