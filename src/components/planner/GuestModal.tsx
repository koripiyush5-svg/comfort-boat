'use client';

import React, { useState } from 'react';
import { X, Flame, Accessibility, Heart, AlertTriangle } from 'lucide-react';
import type { Guest, GuestGroup, TableConfig } from '@/types/planner';
import { getInitials } from '@/data/seedData';

interface GuestModalProps {
  guest?: Guest | null;
  allGuests: Guest[];
  tables: TableConfig[];
  defaultTableId?: string | null;
  onSave: (guest: Guest) => void;
  onClose: () => void;
}

const GROUPS: GuestGroup[] = ['Bride Family', 'Groom Family', 'VIP', 'Friends', 'Colleagues'];

export function GuestModal({
  guest,
  allGuests,
  tables,
  defaultTableId = null,
  onSave,
  onClose,
}: GuestModalProps) {
  const [name, setName] = useState(guest?.name ?? '');
  const [side, setSide] = useState<'A' | 'B'>(guest?.side ?? 'B');
  const [group, setGroup] = useState<GuestGroup>(guest?.group ?? 'Friends');
  const [tableId, setTableId] = useState<string>(guest?.tableId ?? defaultTableId ?? '');
  const [needsHeater, setNeedsHeater] = useState(guest?.needsHeater ?? false);
  const [wheelchairAccessible, setWheelchairAccessible] = useState(
    guest?.wheelchairAccessible ?? false
  );
  const [dietary, setDietary] = useState(guest?.dietary ?? 'Vegetarian');
  const [preferWithIds, setPreferWithIds] = useState<string[]>(guest?.preferWithIds ?? []);
  const [avoidIds, setAvoidIds] = useState<string[]>(guest?.avoidIds ?? []);

  const otherGuests = allGuests.filter((g) => g.id !== guest?.id);

  const toggleId = (list: string[], id: string, setter: (v: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const chosenTable = tableId || null;
    let seatIndex = guest?.seatIndex ?? null;
    if (chosenTable !== guest?.tableId) {
      if (chosenTable) {
        const occupied = new Set(
          allGuests
            .filter((g) => g.tableId === chosenTable && g.id !== guest?.id && g.seatIndex !== null)
            .map((g) => g.seatIndex!)
        );
        const cap = tables.find((t) => t.id === chosenTable)?.capacity ?? 8;
        seatIndex = null;
        for (let i = 0; i < cap; i++) {
          if (!occupied.has(i)) {
            seatIndex = i;
            break;
          }
        }
      } else {
        seatIndex = null;
      }
    }

    onSave({
      id: guest?.id ?? `g-${Date.now()}`,
      name: name.trim(),
      initials: getInitials(name),
      side,
      group,
      tableId: seatIndex !== null ? chosenTable : null,
      seatIndex,
      needsHeater,
      wheelchairAccessible,
      dietary,
      preferWithIds,
      avoidIds: avoidIds.filter((id) => !preferWithIds.includes(id)),
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-plum/30 backdrop-blur-[3px] p-4">
      <div className="relative w-full max-w-lg rounded-2xl bg-ivory border border-baby/70 shadow-[0_20px_60px_rgba(69,20,45,0.18)] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-gradient-to-r from-blush/70 via-ivory to-blush/40 border-b border-baby/50">
          <h3 className="font-serif text-2xl font-semibold text-plum">
            {guest ? 'Edit Guest Details' : 'Add Wedding Guest'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full text-plum/60 hover:text-plum hover:bg-white/70 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[78vh] overflow-y-auto">
          <div>
            <label className="block text-xs uppercase tracking-[0.16em] text-plum/70 mb-1.5">
              Full Name
            </label>
            <input
              type="text"
              required
              autoFocus
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Kavya Oberoi"
              className="w-full px-3.5 py-2.5 rounded-xl bg-white border border-baby/80 text-plum placeholder:text-plum/35 focus:outline-none focus:ring-2 focus:ring-rose/35 focus:border-rose"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-[0.16em] text-plum/70 mb-1.5">
                Guest Group
              </label>
              <select
                value={group}
                onChange={(e) => setGroup(e.target.value as GuestGroup)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-baby/80 text-plum text-sm focus:outline-none focus:ring-2 focus:ring-rose/35"
              >
                {GROUPS.map((grp) => (
                  <option key={grp} value={grp}>
                    {grp}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.16em] text-plum/70 mb-1.5">
                Assign Table
              </label>
              <select
                value={tableId}
                onChange={(e) => setTableId(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl bg-white border border-baby/80 text-plum text-sm focus:outline-none focus:ring-2 focus:ring-rose/35"
              >
                <option value="">Unseated</option>
                {tables.map((t) => {
                  const count = allGuests.filter((g) => g.tableId === t.id && g.id !== guest?.id).length;
                  return (
                    <option key={t.id} value={t.id} disabled={count >= t.capacity}>
                      Table {t.number} ({count}/{t.capacity})
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase tracking-[0.16em] text-plum/70 mb-1.5">
                Party Color Tag
              </label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setSide('A')}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                    side === 'A'
                      ? 'bg-[#edf2e3] border-sage text-[#56643a]'
                      : 'bg-white border-baby/60 text-plum/60'
                  }`}
                >
                  Groom / Sage
                </button>
                <button
                  type="button"
                  onClick={() => setSide('B')}
                  className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                    side === 'B'
                      ? 'bg-blush border-rose text-raspberry'
                      : 'bg-white border-baby/60 text-plum/60'
                  }`}
                >
                  Bride / Rose
                </button>
              </div>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-[0.16em] text-plum/70 mb-1.5">
                Dietary Note
              </label>
              <input
                type="text"
                value={dietary}
                onChange={(e) => setDietary(e.target.value)}
                placeholder="Vegetarian, Vegan..."
                className="w-full px-3 py-2 rounded-xl bg-white border border-baby/80 text-plum text-sm focus:outline-none focus:ring-2 focus:ring-rose/35"
              />
            </div>
          </div>

          {/* Accessibility & Winter Comfort */}
          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setNeedsHeater(!needsHeater)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm transition-all ${
                needsHeater
                  ? 'bg-[#fff2e6] border-champagne text-plum font-medium'
                  : 'bg-white border-baby/60 text-plum/65'
              }`}
            >
              <Flame className={`w-4 h-4 ${needsHeater ? 'text-[#c96f32]' : 'text-plum/40'}`} />
              <span>Needs Heater</span>
            </button>

            <button
              type="button"
              onClick={() => setWheelchairAccessible(!wheelchairAccessible)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl border text-sm transition-all ${
                wheelchairAccessible
                  ? 'bg-blush/80 border-rose text-plum font-medium'
                  : 'bg-white border-baby/60 text-plum/65'
              }`}
            >
              <Accessibility className={`w-4 h-4 ${wheelchairAccessible ? 'text-raspberry' : 'text-plum/40'}`} />
              <span>Wheelchair</span>
            </button>
          </div>

          {/* Seating preferences: Prefer with & Avoid */}
          {otherGuests.length > 0 && (
            <div className="space-y-3 pt-1">
              <div>
                <p className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-plum/70 mb-1.5">
                  <Heart className="w-3.5 h-3.5 text-rose" /> Prefer Seated With
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                  {otherGuests.map((g) => {
                    const active = preferWithIds.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleId(preferWithIds, g.id, setPreferWithIds)}
                        className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                          active
                            ? 'bg-blush border-rose text-raspberry font-medium'
                            : 'bg-white border-baby/60 text-plum/65 hover:border-rose/60'
                        }`}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <p className="flex items-center gap-1.5 text-xs uppercase tracking-[0.14em] text-plum/70 mb-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-[#c05621]" /> Avoid Sharing Table
                </p>
                <div className="flex flex-wrap gap-1.5 max-h-20 overflow-y-auto">
                  {otherGuests.map((g) => {
                    const active = avoidIds.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleId(avoidIds, g.id, setAvoidIds)}
                        className={`px-2.5 py-1 rounded-full text-xs border transition-colors ${
                          active
                            ? 'bg-red-50 border-red-300 text-red-700 font-medium'
                            : 'bg-white border-baby/60 text-plum/65 hover:border-red-300'
                        }`}
                      >
                        {g.name}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Footer buttons */}
          <div className="flex items-center justify-end gap-3 pt-3 border-t border-baby/50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-sm text-plum/70 hover:text-plum hover:bg-blush/50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-xl text-sm font-medium text-white bg-gradient-to-r from-[#d6245e] to-[#a61b4d] hover:from-[#c01d53] hover:to-[#8f1542] shadow-[0_6px_18px_rgba(214,31,91,0.28)] transition-all"
            >
              {guest ? 'Save Changes' : 'Add Guest'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
