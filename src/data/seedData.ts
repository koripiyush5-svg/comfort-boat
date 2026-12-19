import { Guest, TableConfig, Conflict } from '@/types/planner';

export const INITIAL_TABLES: TableConfig[] = [
  {
    id: 't1',
    number: '01',
    label: 'Lotus Pavilion',
    capacity: 8,
    x: 230,
    y: 325,
    nearHeater: true,
    wheelchairAccessible: true,
    reservedFor: 'Family & Elders',
  },
  {
    id: 't2',
    number: '02',
    label: 'Rose Canopy',
    capacity: 8,
    x: 500,
    y: 325,
    nearHeater: true,
    wheelchairAccessible: true,
    reservedFor: 'Close Friends & Bridal Party',
  },
  {
    id: 't3',
    number: '03',
    label: 'Peony Court',
    capacity: 8,
    x: 770,
    y: 325,
    nearHeater: false,
    wheelchairAccessible: true,
    reservedFor: 'Groom Family',
  },
  {
    id: 't4',
    number: '04',
    label: 'Pearl Veranda',
    capacity: 8,
    x: 230,
    y: 525,
    nearHeater: true,
    wheelchairAccessible: false,
    reservedFor: 'College Friends',
  },
  {
    id: 't5',
    number: '05',
    label: 'Champagne Arch',
    capacity: 8,
    x: 500,
    y: 525,
    nearHeater: false,
    wheelchairAccessible: false,
    reservedFor: 'Colleagues',
  },
  {
    id: 't6',
    number: '06',
    label: 'Ivory Garden',
    capacity: 8,
    x: 770,
    y: 525,
    nearHeater: false,
    wheelchairAccessible: true,
    reservedFor: 'Extended Family',
  },
];

export const INITIAL_GUESTS: Guest[] = [
  {
    id: 'g1',
    name: 'Aanya Sharma',
    initials: 'AS',
    side: 'B',
    group: 'Bride Family',
    tableId: 't1',
    seatIndex: 0,
    needsHeater: true,
    wheelchairAccessible: false,
    dietary: 'Vegetarian',
    preferWithIds: ['g2', 'g3'],
    avoidIds: [],
  },
  {
    id: 'g2',
    name: 'Rohan Verma',
    initials: 'RV',
    side: 'A',
    group: 'VIP',
    tableId: 't2',
    seatIndex: 0,
    needsHeater: true,
    wheelchairAccessible: true,
    dietary: 'Vegan',
    preferWithIds: ['g3'],
    avoidIds: ['g4'],
  },
  {
    id: 'g3',
    name: 'Priya Kapoor',
    initials: 'PK',
    side: 'B',
    group: 'Bride Family',
    tableId: 't2',
    seatIndex: 2,
    needsHeater: true,
    wheelchairAccessible: false,
    dietary: 'Vegetarian',
    preferWithIds: ['g2'],
    avoidIds: [],
  },
  {
    id: 'g4',
    name: 'Arjun Khanna',
    initials: 'AK',
    side: 'A',
    group: 'Friends',
    tableId: 't4',
    seatIndex: 0,
    needsHeater: false,
    wheelchairAccessible: false,
    dietary: 'No restrictions',
    preferWithIds: ['g5'],
    avoidIds: ['g2'],
  },
  {
    id: 'g5',
    name: 'Sneha Mehta',
    initials: 'SM',
    side: 'B',
    group: 'Colleagues',
    tableId: 't5',
    seatIndex: 1,
    needsHeater: false,
    wheelchairAccessible: false,
    dietary: 'Gluten-free',
    preferWithIds: ['g4'],
    avoidIds: [],
  },
  {
    id: 'g6',
    name: 'Dev Gupta',
    initials: 'DG',
    side: 'A',
    group: 'Groom Family',
    tableId: 't6',
    seatIndex: 2,
    needsHeater: false,
    wheelchairAccessible: true,
    dietary: 'Vegetarian',
    preferWithIds: ['g7'],
    avoidIds: [],
  },
  {
    id: 'g7',
    name: 'Isha Singh',
    initials: 'IS',
    side: 'B',
    group: 'Groom Family',
    tableId: 't3',
    seatIndex: 0,
    needsHeater: false,
    wheelchairAccessible: false,
    dietary: 'Jain',
    preferWithIds: ['g8'],
    avoidIds: [],
  },
  {
    id: 'g8',
    name: 'Neeraj Kohli',
    initials: 'NK',
    side: 'A',
    group: 'Groom Family',
    tableId: 't3',
    seatIndex: 2,
    needsHeater: false,
    wheelchairAccessible: false,
    dietary: 'No restrictions',
    preferWithIds: ['g7'],
    avoidIds: [],
  },
  {
    id: 'g9',
    name: 'Meera Nair',
    initials: 'MN',
    side: 'B',
    group: 'VIP',
    tableId: 't1',
    seatIndex: 2,
    needsHeater: true,
    wheelchairAccessible: true,
    dietary: 'Vegetarian',
    preferWithIds: ['g1'],
    avoidIds: [],
  },
  {
    id: 'g10',
    name: 'Kabir Malhotra',
    initials: 'KM',
    side: 'A',
    group: 'Friends',
    tableId: 't2',
    seatIndex: 4,
    needsHeater: false,
    wheelchairAccessible: false,
    dietary: 'No restrictions',
    preferWithIds: ['g2', 'g3'],
    avoidIds: [],
  },
  {
    id: 'g11',
    name: 'Anjali Bose',
    initials: 'AB',
    side: 'B',
    group: 'Bride Family',
    tableId: 't1',
    seatIndex: 4,
    needsHeater: true,
    wheelchairAccessible: false,
    dietary: 'Vegetarian',
    preferWithIds: ['g1', 'g9'],
    avoidIds: [],
  },
  {
    id: 'g12',
    name: 'Vikram Joshi',
    initials: 'VJ',
    side: 'A',
    group: 'Friends',
    tableId: 't4',
    seatIndex: 3,
    needsHeater: true,
    wheelchairAccessible: false,
    dietary: 'No restrictions',
    preferWithIds: ['g4'],
    avoidIds: [],
  },
  {
    id: 'g13',
    name: 'Tara Deshmukh',
    initials: 'TD',
    side: 'B',
    group: 'Colleagues',
    tableId: 't5',
    seatIndex: 4,
    needsHeater: false,
    wheelchairAccessible: false,
    dietary: 'Vegetarian',
    preferWithIds: ['g5'],
    avoidIds: [],
  },
  {
    id: 'g14',
    name: 'Siddharth Rao',
    initials: 'SR',
    side: 'A',
    group: 'Groom Family',
    tableId: 't6',
    seatIndex: 0,
    needsHeater: false,
    wheelchairAccessible: false,
    dietary: 'Vegan',
    preferWithIds: ['g6'],
    avoidIds: [],
  },
];

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'GU';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function detectConflicts(guests: Guest[], tables: TableConfig[]): Conflict[] {
  const conflicts: Conflict[] = [];

  for (const table of tables) {
    const seated = guests.filter((g) => g.tableId === table.id);

    // Check heater preference mismatch
    for (const guest of seated) {
      if (guest.needsHeater && !table.nearHeater) {
        conflicts.push({
          id: `heater-${guest.id}-${table.id}`,
          tableId: table.id,
          tableNumber: table.number,
          type: 'heater',
          severity: 'warning',
          guestIds: [guest.id],
          message: `${guest.name} prefers a winter heater zone, but Table ${table.number} is away from heaters.`,
        });
      }
      if (guest.wheelchairAccessible && !table.wheelchairAccessible) {
        conflicts.push({
          id: `wheelchair-${guest.id}-${table.id}`,
          tableId: table.id,
          tableNumber: table.number,
          type: 'wheelchair',
          severity: 'error',
          guestIds: [guest.id],
          message: `${guest.name} requires wheelchair accessibility, which Table ${table.number} lacks.`,
        });
      }
    }

    // Check avoid-pair conflicts
    for (let i = 0; i < seated.length; i++) {
      for (let j = i + 1; j < seated.length; j++) {
        const a = seated[i];
        const b = seated[j];
        if (a.avoidIds.includes(b.id) || b.avoidIds.includes(a.id)) {
          conflicts.push({
            id: `avoid-${[a.id, b.id].sort().join('-')}`,
            tableId: table.id,
            tableNumber: table.number,
            type: 'avoid',
            severity: 'error',
            guestIds: [a.id, b.id],
            message: `Seating conflict: ${a.name} and ${b.name} should not share Table ${table.number}.`,
          });
        }
      }
    }
  }

  return conflicts;
}

/**
 * Constraint-aware automatic seating algorithm:
 * 1. Prioritizes guests with wheelchair + heater needs (most constrained first).
 * 2. Keeps groups together and honors preferWithIds.
 * 3. Strictly avoids avoidIds pairs at the same table.
 */
export function autoSeatGuests(guests: Guest[], tables: TableConfig[]): Guest[] {
  const assignments = new Map<string, { tableId: string; seatIndex: number }>();
  const occupancy = new Map<string, Guest[]>();
  tables.forEach((t) => occupancy.set(t.id, []));

  // Sort most constrained guests first
  const sorted = [...guests].sort((a, b) => {
    const scoreA =
      (a.wheelchairAccessible ? 8 : 0) +
      (a.needsHeater ? 5 : 0) +
      a.avoidIds.length * 4 +
      a.preferWithIds.length * 2;
    const scoreB =
      (b.wheelchairAccessible ? 8 : 0) +
      (b.needsHeater ? 5 : 0) +
      b.avoidIds.length * 4 +
      b.preferWithIds.length * 2;
    if (scoreB !== scoreA) return scoreB - scoreA;
    return a.group.localeCompare(b.group);
  });

  for (const guest of sorted) {
    let bestTable: TableConfig | null = null;
    let bestScore = -Infinity;

    for (const table of tables) {
      const seated = occupancy.get(table.id) || [];
      if (seated.length >= table.capacity) continue;

      let score = 0;

      // Hard constraints
      if (guest.wheelchairAccessible && table.wheelchairAccessible) score += 40;
      if (guest.wheelchairAccessible && !table.wheelchairAccessible) score -= 120;

      if (guest.needsHeater && table.nearHeater) score += 30;
      if (guest.needsHeater && !table.nearHeater) score -= 80;

      // Avoid pairs penalty
      const hasAvoid = seated.some(
        (other) => guest.avoidIds.includes(other.id) || other.avoidIds.includes(guest.id)
      );
      if (hasAvoid) score -= 200;

      // Prefer with bonus
      const preferCount = seated.filter(
        (other) =>
          guest.preferWithIds.includes(other.id) || other.preferWithIds.includes(guest.id)
      ).length;
      score += preferCount * 24;

      // Same group affinity
      const sameGroupCount = seated.filter((other) => other.group === guest.group).length;
      score += sameGroupCount * 8;

      // Balance slightly toward less crowded tables when tied
      score -= seated.length * 1.5;

      // Slight bonus for VIP/Bride Family near stage (tables 01, 02, 03)
      if ((guest.group === 'VIP' || guest.group === 'Bride Family') && table.y < 400) {
        score += 5;
      }

      if (score > bestScore) {
        bestScore = score;
        bestTable = table;
      }
    }

    if (bestTable) {
      const seated = occupancy.get(bestTable.id)!;
      const seatIndex = seated.length;
      seated.push(guest);
      assignments.set(guest.id, { tableId: bestTable.id, seatIndex });
    }
  }

  return guests.map((g) => {
    const a = assignments.get(g.id);
    if (!a) return { ...g, tableId: null, seatIndex: null };
    return { ...g, tableId: a.tableId, seatIndex: a.seatIndex };
  });
}
