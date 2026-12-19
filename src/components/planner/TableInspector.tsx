'use client';

import React, { useState } from 'react';
import {
  Users,
  ChevronLeft,
  ChevronRight,
  Flame,
  Accessibility,
  Check,
  X,
  Plus,
  User,
  AlertTriangle,
} from 'lucide-react';
import type { Conflict, Guest, TableConfig } from '@/types/planner';

interface TableInspectorProps {
  table: TableConfig;
  tableIndex: number;
  totalTables: number;
  guests: Guest[];
  allGuests: Guest[];
  conflicts: Conflict[];
  onPrevTable: () => void;
  onNextTable: () => void;
  onToggleHeater: (tableId: string) => void;
  onToggleWheelchair: (tableId: string) => void;
  onRemoveGuest: (guestId: string) => void;
  onAssignGuestToSeat: (guestId: string, tableId: string, seatIndex: number) => void;
  onAddGuestClick: (tableId: string) => void;
}

export function TableInspector({
  table,
  tableIndex,
  totalTables,
  guests,
  allGuests,
  conflicts,
  onPrevTable,
  onNextTable,
  onToggleHeater,
  onToggleWheelchair,
  onRemoveGuest,
  onAssignGuestToSeat,
  onAddGuestClick,
}: TableInspectorProps) {
  const [assigningSeat, setAssigningSeat] = useState<number | null>(null);

  const tableConflicts = conflicts.filter((c) => c.tableId === table.id);
  const assignableGuests = allGuests.filter((g) => g.tableId !== table.id);

  // Build ordered slots 0..capacity-1
  const slots = Array.from({ length: table.capacity }, (_, idx) => ({
    idx,
    guest: guests.find((g) => g.seatIndex === idx) ?? null,
  }));

  return (
    <aside className="flex flex-col w-full lg:w-[290px] xl:w-[310px] shrink-0 bg-white/85 backdrop-blur-sm border-l border-baby/60 p-5 gap-4 overflow-y-auto">
      {/* Header: Table XX + prev/next arrows */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <Users className="w-5 h-5 text-raspberry" strokeWidth={1.7} />
          <div>
            <h2 className="font-serif text-2xl font-semibold text-plum leading-none">
              Table {table.number}
            </h2>
            <p className="text-[11px] text-plum/50 mt-0.5">{table.label}</p>
          </div>
        </div>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onPrevTable}
            disabled={tableIndex <= 0}
            className="w-7 h-7 flex items-center justify-center rounded-lg border border-baby/80 bg-white text-plum/70 hover:text-raspberry hover:border-rose disabled:opacity-35 transition-colors"
            aria-label="Previous table"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onNextTable}
            disabled={tableIndex >= totalTables - 1}
            className="w-7 h-7 flex items-center justify-center rounded-lg border border-baby/80 bg-white text-plum/70 hover:text-raspberry hover:border-rose disabled:opacity-35 transition-colors"
            aria-label="Next table"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Winter Heater & Wheelchair Accessibility toggles */}
      <div className="space-y-2">
        <button
          type="button"
          onClick={() => onToggleHeater(table.id)}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm transition-all ${
            table.nearHeater
              ? 'bg-[#fff0f4] border-baby text-plum font-medium'
              : 'bg-white border-baby/50 text-plum/60 hover:border-baby'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Flame className={`w-4 h-4 ${table.nearHeater ? 'text-[#c96f32]' : 'text-plum/35'}`} />
            <span>Near heater</span>
          </span>
          <span
            className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
              table.nearHeater ? 'text-raspberry' : 'text-plum/20'
            }`}
          >
            <Check className="w-4 h-4" />
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleWheelchair(table.id)}
          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border text-sm transition-all ${
            table.wheelchairAccessible
              ? 'bg-[#fff0f4] border-baby text-plum font-medium'
              : 'bg-white border-baby/50 text-plum/60 hover:border-baby'
          }`}
        >
          <span className="flex items-center gap-2.5">
            <Accessibility
              className={`w-4 h-4 ${table.wheelchairAccessible ? 'text-raspberry' : 'text-plum/35'}`}
            />
            <span>Wheelchair accessible</span>
          </span>
          <span
            className={`w-5 h-5 rounded-full flex items-center justify-center transition-colors ${
              table.wheelchairAccessible ? 'text-raspberry' : 'text-plum/20'
            }`}
          >
            <Check className="w-4 h-4" />
          </span>
        </button>
      </div>

      {/* Conflict Alert Card (if any for this table) */}
      {tableConflicts.length > 0 && (
        <div className="rounded-xl border border-red-200 bg-red-50/80 p-3 space-y-1.5">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-red-700">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>{tableConflicts.length} Seating Conflict{tableConflicts.length > 1 ? 's' : ''}</span>
          </div>
          {tableConflicts.map((c) => (
            <p key={c.id} className="text-[11px] leading-relaxed text-red-700/85">
              {c.message}
            </p>
          ))}
        </div>
      )}

      {/* Seated Guests list */}
      <div className="flex-1 flex flex-col min-h-0">
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="font-serif text-lg font-semibold text-plum">
            Seated Guests ({guests.length} / {table.capacity})
          </h3>
        </div>

        <div className="space-y-1.5 overflow-y-auto pr-0.5 flex-1">
          {slots.map(({ idx, guest }) => {
            if (guest) {
              const avatarBg =
                guest.side === 'A'
                  ? 'bg-[#eaf0df] text-[#556437]'
                  : 'bg-[#fce4ec] text-[#b42352]';
              return (
                <div
                  key={idx}
                  className="group flex items-center justify-between px-2.5 py-2 rounded-xl bg-white border border-baby/45 hover:border-rose/60 transition-colors"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${avatarBg}`}
                    >
                      {guest.initials}
                    </span>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-plum truncate">{guest.name}</p>
                      <div className="flex items-center gap-1.5 text-[10px] text-plum/50">
                        <span>{guest.group}</span>
                        {guest.needsHeater && <Flame className="w-2.5 h-2.5 text-[#c96f32]" />}
                        {guest.wheelchairAccessible && (
                          <Accessibility className="w-2.5 h-2.5 text-raspberry" />
                        )}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onRemoveGuest(guest.id)}
                    className="p-1 text-plum/40 hover:text-raspberry transition-colors"
                    title="Unseat guest"
                    aria-label={`Remove ${guest.name}`}
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            }

            // Empty seat row (clickable to pick an existing guest)
            const isPicking = assigningSeat === idx;
            return (
              <div key={idx} className="space-y-1">
                <button
                  type="button"
                  onClick={() => setAssigningSeat(isPicking ? null : idx)}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-xl border border-dashed border-[#a9b68b]/70 hover:border-rose/70 hover:bg-blush/25 text-left transition-colors"
                >
                  <span className="w-8 h-8 rounded-full border border-dashed border-[#8FA06D]/70 flex items-center justify-center text-[#8FA06D] shrink-0">
                    <User className="w-3.5 h-3.5" />
                  </span>
                  <span className="text-xs text-plum/45">
                    {isPicking ? 'Select a guest below...' : 'Empty seat'}
                  </span>
                </button>
                {isPicking && (
                  <div className="ml-2 p-2 rounded-xl bg-ivory border border-baby/70 shadow-sm max-h-36 overflow-y-auto space-y-1">
                    {assignableGuests.length === 0 ? (
                      <p className="text-[11px] text-plum/50 px-2 py-1">All guests are seated here.</p>
                    ) : (
                      assignableGuests.map((ag) => (
                        <button
                          key={ag.id}
                          type="button"
                          onClick={() => {
                            onAssignGuestToSeat(ag.id, table.id, idx);
                            setAssigningSeat(null);
                          }}
                          className="w-full flex items-center justify-between px-2 py-1.5 rounded-lg text-xs text-plum hover:bg-blush/60 transition-colors"
                        >
                          <span className="truncate">{ag.name}</span>
                          <span className="text-[10px] text-plum/45 shrink-0 ml-2">
                            {ag.tableId ? 'Move' : 'Unseated'}
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Add Guest CTA */}
      <button
        type="button"
        onClick={() => onAddGuestClick(table.id)}
        className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-[#d4245c] to-[#9f1947] hover:from-[#bd1c50] hover:to-[#8a143d] shadow-[0_8px_22px_rgba(212,36,92,0.28)] transition-all"
      >
        <Plus className="w-4 h-4" />
        <span>Add guest</span>
      </button>
    </aside>
  );
}
