'use client';

import React, { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import {
  Users,
  Armchair,
  Layers,
  FileDown,
  Plus,
  Search,
  Sparkles,
  Flame,
  Accessibility,
  AlertTriangle,
  Pencil,
  Trash2,
  Box,
  LayoutGrid,
  Heart,
  MoreHorizontal,
} from 'lucide-react';
import {
  INITIAL_GUESTS,
  INITIAL_TABLES,
  autoSeatGuests,
  detectConflicts,
} from '@/data/seedData';
import type { Guest, TableConfig } from '@/types/planner';
import { SeatingCanvas2D } from './SeatingCanvas2D';
import { TableInspector } from './TableInspector';
import { GuestModal } from './GuestModal';

// Lazy-load 3D venue canvas so 2D planner paints instantaneously
const SeatingCanvas3D = dynamic(
  () => import('./SeatingCanvas3D').then((m) => m.SeatingCanvas3D),
  {
    ssr: false,
    loading: () => (
      <div className="flex-1 flex items-center justify-center rounded-2xl border border-baby/60 bg-ivory text-plum/60 text-sm">
        Preparing 3D wedding venue...
      </div>
    ),
  }
);

interface WeddingPlannerProps {
  onReplayEntrance: () => void;
}

export function WeddingPlanner({ onReplayEntrance }: WeddingPlannerProps) {
  const [coupleName, setCoupleName] = useState('Aarav & Ananya');
  const [guests, setGuests] = useState<Guest[]>(INITIAL_GUESTS);
  const [tables, setTables] = useState<TableConfig[]>(INITIAL_TABLES);
  const [selectedTableId, setSelectedTableId] = useState<string>('t2');
  const [activeTab, setActiveTab] = useState<'guests' | 'seating' | 'floorplan'>('seating');
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingGuest, setEditingGuest] = useState<Guest | null | undefined>(undefined); // undefined = closed, null = new
  const [modalDefaultTable, setModalDefaultTable] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3200);
  };

  const conflicts = useMemo(() => detectConflicts(guests, tables), [guests, tables]);
  const selectedTableIndex = Math.max(
    0,
    tables.findIndex((t) => t.id === selectedTableId)
  );
  const selectedTable = tables[selectedTableIndex] ?? tables[0];
  const selectedTableGuests = useMemo(
    () => guests.filter((g) => g.tableId === selectedTable.id),
    [guests, selectedTable.id]
  );

  const filteredGuests = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return guests;
    return guests.filter(
      (g) =>
        g.name.toLowerCase().includes(q) ||
        g.group.toLowerCase().includes(q) ||
        (g.dietary ?? '').toLowerCase().includes(q)
    );
  }, [guests, searchQuery]);

  const tableNumberById = useMemo(() => {
    const map = new Map<string, string>();
    tables.forEach((t) => map.set(t.id, `T${t.number}`));
    return map;
  }, [tables]);

  // Handlers
  const handleAutoSeat = () => {
    const updated = autoSeatGuests(guests, tables);
    setGuests(updated);
    const remainingConflicts = detectConflicts(updated, tables).length;
    showToast(
      remainingConflicts === 0
        ? `All ${updated.length} guests auto-seated with zero conflicts.`
        : `Auto-seated ${updated.length} guests (${remainingConflicts} notice${remainingConflicts > 1 ? 's' : ''} remaining).`
    );
  };

  const handleSeatGuest = (guestId: string, tableId: string, seatIndex: number) => {
    setGuests((prev) =>
      prev.map((g) => {
        if (g.id === guestId) {
          return { ...g, tableId, seatIndex };
        }
        // Evict if another guest already sat on this exact chair
        if (g.tableId === tableId && g.seatIndex === seatIndex) {
          return { ...g, tableId: null, seatIndex: null };
        }
        return g;
      })
    );
    setSelectedTableId(tableId);
  };

  const handleRemoveGuestFromTable = (guestId: string) => {
    setGuests((prev) =>
      prev.map((g) => (g.id === guestId ? { ...g, tableId: null, seatIndex: null } : g))
    );
  };

  const handleToggleHeater = (tableId: string) => {
    setTables((prev) =>
      prev.map((t) => (t.id === tableId ? { ...t, nearHeater: !t.nearHeater } : t))
    );
  };

  const handleToggleWheelchair = (tableId: string) => {
    setTables((prev) =>
      prev.map((t) =>
        t.id === tableId ? { ...t, wheelchairAccessible: !t.wheelchairAccessible } : t
      )
    );
  };

  const handleMoveTable = (tableId: string, x: number, y: number) => {
    setTables((prev) => prev.map((t) => (t.id === tableId ? { ...t, x, y } : t)));
  };

  const handleAddTable = () => {
    const num = String(tables.length + 1).padStart(2, '0');
    const newTable: TableConfig = {
      id: `t-${Date.now()}`,
      number: num,
      label: `Blossom Table ${num}`,
      capacity: 8,
      x: 500 + ((tables.length % 3) - 1) * 140,
      y: 420,
      nearHeater: false,
      wheelchairAccessible: true,
    };
    setTables((prev) => [...prev, newTable]);
    setSelectedTableId(newTable.id);
    showToast(`Added Table ${num} to floor plan.`);
  };

  const handleSaveGuest = (saved: Guest) => {
    setGuests((prev) => {
      const exists = prev.some((g) => g.id === saved.id);
      if (exists) {
        return prev.map((g) => (g.id === saved.id ? saved : g));
      }
      return [...prev, saved];
    });
    setEditingGuest(undefined);
    setModalDefaultTable(null);
    if (saved.tableId) setSelectedTableId(saved.tableId);
    showToast(`Saved ${saved.name}.`);
  };

  const handleDeleteGuest = (guestId: string) => {
    setGuests((prev) =>
      prev
        .filter((g) => g.id !== guestId)
        .map((g) => ({
          ...g,
          preferWithIds: g.preferWithIds.filter((id) => id !== guestId),
          avoidIds: g.avoidIds.filter((id) => id !== guestId),
        }))
    );
    setOpenMenuId(null);
    showToast('Guest removed from list.');
  };

  const handleExportPdf = () => {
    window.print();
  };

  const unseatedCount = guests.filter((g) => !g.tableId).length;

  return (
    <div className="min-h-screen flex flex-col bg-[#fdf6f4] text-plum relative overflow-x-hidden">
      {/* Top Luxury Navigation Bar (matching visual reference 2) */}
      <header className="relative z-30 flex items-center justify-between px-4 sm:px-7 py-3 bg-white/95 backdrop-blur-md border-b border-baby/60 shadow-[0_2px_16px_rgba(232,121,155,0.08)] overflow-hidden">
        {/* Decorative top-right floral watercolor spray */}
        <img
          src="/images/floral-corner.jpg"
          alt=""
          aria-hidden="true"
          className="pointer-events-none select-none hidden md:block absolute -top-6 -right-4 w-40 h-auto mix-blend-multiply opacity-75 rotate-180"
        />

        {/* Comfort Boat brand mark */}
        <div className="flex items-center gap-3 z-10">
          <button
            type="button"
            onClick={onReplayEntrance}
            title="Replay 3D entrance"
            className="flex items-center gap-2.5 group focus:outline-none"
          >
            {/* Delicate golden lotus/boat crest SVG */}
            <svg width="34" height="28" viewBox="0 0 38 30" fill="none" className="shrink-0">
              <path
                d="M19 4C16.5 9.5 16.5 16.5 19 21C21.5 16.5 21.5 9.5 19 4Z"
                stroke="#C89B54"
                strokeWidth="1.5"
                fill="#FCE4EC"
              />
              <path
                d="M19 21C14 19 10 14 9 8.5C13.5 10.5 17 15 19 21Z"
                stroke="#C89B54"
                strokeWidth="1.4"
                fill="#FFF9F5"
              />
              <path
                d="M19 21C24 19 28 14 29 8.5C24.5 10.5 21 15 19 21Z"
                stroke="#C89B54"
                strokeWidth="1.4"
                fill="#FFF9F5"
              />
              <path
                d="M4 20.5C8 25 13 26.5 19 26.5C25 26.5 30 25 34 20.5"
                stroke="#45142D"
                strokeWidth="1.3"
                strokeLinecap="round"
              />
            </svg>
            <div className="text-left leading-none">
              <span className="font-serif text-xl sm:text-2xl font-semibold text-plum tracking-tight block group-hover:text-raspberry transition-colors">
                Comfort Boat
              </span>
            </div>
          </button>

          <span className="hidden sm:block h-6 w-px bg-baby/80 mx-2" />

          {/* Navigation tabs */}
          <nav className="hidden sm:flex items-center gap-1">
            {[
              { id: 'guests', label: 'Guests', icon: Users },
              { id: 'seating', label: 'Seating', icon: Armchair },
              { id: 'floorplan', label: 'Floor Plan', icon: Layers },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id as typeof activeTab)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm transition-all ${
                    active
                      ? 'bg-[#fce9ef] text-raspberry font-medium shadow-[inset_0_0_0_1px_rgba(232,121,155,0.35)]'
                      : 'text-plum/75 hover:text-plum hover:bg-blush/35'
                  }`}
                >
                  <Icon className="w-4 h-4" strokeWidth={1.7} />
                  <span>{tab.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleExportPdf}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm text-plum/75 hover:text-plum hover:bg-blush/35 transition-colors"
            >
              <FileDown className="w-4 h-4" strokeWidth={1.7} />
              <span>Export PDF</span>
            </button>
          </nav>
        </div>

        {/* Right utility: replay 3D entrance pill */}
        <div className="flex items-center gap-2 z-10 pr-2 md:pr-28">
          <button
            type="button"
            onClick={onReplayEntrance}
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/90 border border-baby/70 text-[11px] uppercase tracking-[0.16em] text-plum/70 hover:text-raspberry hover:border-rose transition-colors"
          >
            <Heart className="w-3 h-3 text-rose fill-blush" />
            <span>3D Intro</span>
          </button>
        </div>
      </header>

      {/* Mobile tab switcher */}
      <div className="flex sm:hidden items-center justify-around bg-white border-b border-baby/50 py-1.5 px-2">
        {[
          { id: 'guests', label: 'Guests', icon: Users },
          { id: 'seating', label: 'Seating', icon: Armchair },
          { id: 'floorplan', label: 'Floor Plan', icon: Layers },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs ${
                active ? 'bg-blush text-raspberry font-medium' : 'text-plum/70'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
        <button
          type="button"
          onClick={handleExportPdf}
          className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-plum/70"
        >
          <FileDown className="w-3.5 h-3.5" />
          <span>PDF</span>
        </button>
      </div>

      {/* Main 3-Column Wedding Seating Workspace */}
      <div className="flex-1 flex flex-col lg:flex-row min-h-0">
        {/* Left Sidebar: Guests Management */}
        <aside className="relative flex flex-col w-full lg:w-[270px] xl:w-[285px] shrink-0 bg-white/85 backdrop-blur-sm border-r border-baby/60 p-4 sm:p-5 overflow-hidden">
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-plum leading-none">
                Guests ({guests.length})
              </h2>
              {unseatedCount > 0 && (
                <p className="text-[11px] text-raspberry mt-1">
                  {unseatedCount} unseated guest{unseatedCount > 1 ? 's' : ''}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => {
                setModalDefaultTable(null);
                setEditingGuest(null);
              }}
              className="w-8 h-8 rounded-lg border border-baby/80 bg-white flex items-center justify-center text-plum hover:text-raspberry hover:border-rose transition-colors"
              title="Add new guest"
              aria-label="Add guest"
            >
              <Plus className="w-4 h-4" />
            </button>
          </div>

          {/* Search box */}
          <div className="relative mb-3">
            <Search className="w-3.5 h-3.5 text-plum/45 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search guests..."
              className="w-full pl-8 pr-3 py-2 rounded-xl bg-white border border-baby/70 text-sm text-plum placeholder:text-plum/40 focus:outline-none focus:ring-2 focus:ring-rose/30 focus:border-rose"
            />
          </div>

          {/* Guest List (draggable onto seats!) */}
          <div className="flex-1 overflow-y-auto space-y-1 pr-0.5 max-h-[260px] lg:max-h-[calc(100vh-290px)] relative z-10">
            {filteredGuests.map((guest) => {
              const avatarBg =
                guest.side === 'A'
                  ? 'bg-[#eaf0df] text-[#556437]'
                  : 'bg-[#fce4ec] text-[#b42352]';
              const tableBadge = guest.tableId ? tableNumberById.get(guest.tableId) : null;
              const hasConflict = conflicts.some((c) => c.guestIds.includes(guest.id));

              return (
                <div
                  key={guest.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData('text/guest-id', guest.id)}
                  className="group relative flex items-center justify-between px-2 py-2 rounded-xl hover:bg-blush/35 transition-colors cursor-grab active:cursor-grabbing"
                >
                  <button
                    type="button"
                    onClick={() => {
                      if (guest.tableId) setSelectedTableId(guest.tableId);
                      setEditingGuest(guest);
                    }}
                    className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                  >
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${avatarBg}`}
                    >
                      {guest.initials}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-plum truncate flex items-center gap-1">
                        <span className="truncate">{guest.name}</span>
                        {hasConflict && (
                          <AlertTriangle className="w-3 h-3 text-red-500 shrink-0" />
                        )}
                      </p>
                      <div className="flex items-center gap-1.5 text-[10px] text-plum/45">
                        <span className="truncate">{guest.group}</span>
                        {guest.needsHeater && <Flame className="w-2.5 h-2.5 text-[#c96f32]" />}
                        {guest.wheelchairAccessible && (
                          <Accessibility className="w-2.5 h-2.5 text-raspberry" />
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-1 shrink-0">
                    {tableBadge ? (
                      <button
                        type="button"
                        onClick={() => guest.tableId && setSelectedTableId(guest.tableId)}
                        className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-white border border-baby/70 text-plum/75 hover:border-rose hover:text-raspberry transition-colors"
                      >
                        {tableBadge}
                      </button>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] bg-blush/60 text-raspberry">
                        Unseated
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setOpenMenuId(openMenuId === guest.id ? null : guest.id)}
                      className="p-1 text-plum/35 hover:text-plum transition-colors"
                      aria-label="Guest actions"
                    >
                      <MoreHorizontal className="w-4 h-4" />
                    </button>
                  </div>

                  {openMenuId === guest.id && (
                    <div className="absolute right-2 top-11 z-30 w-32 rounded-xl bg-white border border-baby/80 shadow-lg py-1 text-xs">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingGuest(guest);
                          setOpenMenuId(null);
                        }}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-plum hover:bg-blush/40"
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteGuest(guest.id)}
                        className="w-full flex items-center gap-2 px-3 py-1.5 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Subtle bottom-left floral corner accent */}
          <img
            src="/images/floral-corner.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none select-none hidden lg:block absolute -bottom-3 -left-3 w-36 h-auto mix-blend-multiply opacity-75"
          />
        </aside>

        {/* Center Interactive Area */}
        <main className="flex-1 flex flex-col min-w-0 p-4 sm:p-5 gap-3.5">
          {/* Couple Title Banner + Auto Seat + 2D/3D Toggle */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Conflict status pill */}
            <div className="flex items-center gap-2 order-2 sm:order-1">
              {conflicts.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setSelectedTableId(conflicts[0].tableId)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-200 text-xs font-medium text-red-700 hover:bg-red-100 transition-colors"
                >
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>
                    {conflicts.length} conflict{conflicts.length > 1 ? 's' : ''}
                  </span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#f0f5e7] border border-[#c6d4ab] text-xs font-medium text-[#526334]">
                  No conflicts
                </span>
              )}
            </div>

            {/* Editable Couple Title with Champagne-Gold Diamond Dividers */}
            <div className="flex items-center justify-center gap-3 flex-1 min-w-[220px] order-1 sm:order-2">
              <span className="hidden sm:flex items-center">
                <span className="w-10 h-px bg-champagne/75" />
                <span className="w-1.5 h-1.5 rotate-45 border border-champagne bg-ivory -ml-0.5" />
              </span>
              <input
                type="text"
                value={coupleName}
                onChange={(e) => setCoupleName(e.target.value)}
                aria-label="Couple name"
                className="bg-transparent text-center font-serif italic text-2xl sm:text-3xl font-medium text-plum focus:outline-none focus:border-b border-champagne/60 max-w-[280px]"
              />
              <span className="hidden sm:flex items-center">
                <span className="w-1.5 h-1.5 rotate-45 border border-champagne bg-ivory -mr-0.5" />
                <span className="w-10 h-px bg-champagne/75" />
              </span>
            </div>

            {/* Right controls: 2D/3D Toggle + Auto Seat CTA */}
            <div className="flex items-center gap-2 order-3">
              {activeTab !== 'guests' && (
                <div className="flex items-center p-0.5 rounded-xl bg-white border border-baby/75 shadow-sm">
                  <button
                    type="button"
                    onClick={() => setViewMode('2d')}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      viewMode === '2d'
                        ? 'bg-blush text-raspberry'
                        : 'text-plum/60 hover:text-plum'
                    }`}
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                    <span>2D</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode('3d')}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      viewMode === '3d'
                        ? 'bg-blush text-raspberry'
                        : 'text-plum/60 hover:text-plum'
                    }`}
                  >
                    <Box className="w-3.5 h-3.5" />
                    <span>3D</span>
                  </button>
                </div>
              )}

              <button
                type="button"
                onClick={handleAutoSeat}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-[#d4245c] to-[#9b1846] hover:from-[#bf1c50] hover:to-[#84123a] shadow-[0_6px_18px_rgba(212,36,92,0.28)] transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>Auto Seat</span>
              </button>
            </div>
          </div>

          {/* Center View Content */}
          {activeTab === 'guests' ? (
            <div className="flex-1 rounded-2xl bg-white/90 border border-baby/60 p-5 overflow-auto shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-serif text-2xl font-semibold text-plum">
                  Guest Preferences & Seating Rules
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setModalDefaultTable(null);
                    setEditingGuest(null);
                  }}
                  className="px-3.5 py-1.5 rounded-xl bg-blush text-raspberry text-xs font-medium hover:bg-baby/60 transition-colors"
                >
                  + Add Guest
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {filteredGuests.map((g) => (
                  <div
                    key={g.id}
                    className="rounded-xl border border-baby/60 bg-ivory/70 p-3.5 hover:border-rose/70 transition-colors flex flex-col gap-2"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <span
                          className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-semibold ${
                            g.side === 'A'
                              ? 'bg-[#eaf0df] text-[#556437]'
                              : 'bg-[#fce4ec] text-[#b42352]'
                          }`}
                        >
                          {g.initials}
                        </span>
                        <div>
                          <p className="font-medium text-plum text-sm">{g.name}</p>
                          <p className="text-[11px] text-plum/55">
                            {g.group} · {g.dietary || 'Standard'}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setEditingGuest(g)}
                        className="p-1.5 text-plum/45 hover:text-raspberry"
                        aria-label={`Edit ${g.name}`}
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 text-[10px]">
                      <span className="px-2 py-0.5 rounded-full bg-white border border-baby/70 text-plum/75">
                        {g.tableId ? `Table ${tableNumberById.get(g.tableId)}` : 'Unseated'}
                      </span>
                      {g.needsHeater && (
                        <span className="px-2 py-0.5 rounded-full bg-[#fff2e6] text-[#9b4f1b] flex items-center gap-1">
                          <Flame className="w-2.5 h-2.5" /> Heater
                        </span>
                      )}
                      {g.wheelchairAccessible && (
                        <span className="px-2 py-0.5 rounded-full bg-blush text-raspberry flex items-center gap-1">
                          <Accessibility className="w-2.5 h-2.5" /> Wheelchair
                        </span>
                      )}
                      {g.avoidIds.length > 0 && (
                        <span className="px-2 py-0.5 rounded-full bg-red-50 text-red-700 flex items-center gap-1">
                          <AlertTriangle className="w-2.5 h-2.5" /> Avoids {g.avoidIds.length}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : viewMode === '3d' ? (
            <SeatingCanvas3D
              tables={tables}
              guests={guests}
              conflicts={conflicts}
              selectedTableId={selectedTable.id}
              onSelectTable={setSelectedTableId}
            />
          ) : (
            <SeatingCanvas2D
              tables={tables}
              guests={guests}
              conflicts={conflicts}
              selectedTableId={selectedTable.id}
              onSelectTable={setSelectedTableId}
              onSeatGuest={handleSeatGuest}
              onMoveTable={handleMoveTable}
              editableLayout={activeTab === 'floorplan'}
              onAddTable={handleAddTable}
            />
          )}
        </main>

        {/* Right Inspector: Selected Table Details */}
        <TableInspector
          table={selectedTable}
          tableIndex={selectedTableIndex}
          totalTables={tables.length}
          guests={selectedTableGuests}
          allGuests={guests}
          conflicts={conflicts}
          onPrevTable={() => {
            if (selectedTableIndex > 0) setSelectedTableId(tables[selectedTableIndex - 1].id);
          }}
          onNextTable={() => {
            if (selectedTableIndex < tables.length - 1)
              setSelectedTableId(tables[selectedTableIndex + 1].id);
          }}
          onToggleHeater={handleToggleHeater}
          onToggleWheelchair={handleToggleWheelchair}
          onRemoveGuest={handleRemoveGuestFromTable}
          onAssignGuestToSeat={handleSeatGuest}
          onAddGuestClick={(tableId) => {
            setModalDefaultTable(tableId);
            setEditingGuest(null);
          }}
        />
      </div>

      {/* Add / Edit Guest Modal */}
      {editingGuest !== undefined && (
        <GuestModal
          guest={editingGuest}
          allGuests={guests}
          tables={tables}
          defaultTableId={modalDefaultTable}
          onSave={handleSaveGuest}
          onClose={() => {
            setEditingGuest(undefined);
            setModalDefaultTable(null);
          }}
        />
      )}

      {/* Subtle status toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl bg-plum text-white text-xs sm:text-sm shadow-[0_12px_30px_rgba(69,20,45,0.28)] flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-baby" />
          <span>{toast}</span>
        </div>
      )}
    </div>
  );
}
