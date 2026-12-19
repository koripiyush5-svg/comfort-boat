export type GuestGroup = 'Bride Family' | 'Groom Family' | 'VIP' | 'Friends' | 'Colleagues';

export interface Guest {
  id: string;
  name: string;
  initials: string;
  side: 'A' | 'B'; // A = sage/olive dot, B = rose pink dot (matching visual reference)
  group: GuestGroup;
  tableId: string | null;
  seatIndex: number | null; // 0..capacity-1
  needsHeater: boolean;
  wheelchairAccessible: boolean;
  plusOne?: boolean;
  dietary?: string;
  notes?: string;
  preferWithIds: string[];
  avoidIds: string[];
}

export interface TableConfig {
  id: string;
  number: string; // e.g. '01', '02'
  label: string;
  capacity: number; // default 8
  x: number; // percentage or world coordinate (canvas units 0..1000)
  y: number; // canvas units 0..640
  nearHeater: boolean;
  wheelchairAccessible: boolean;
  reservedFor?: string;
}

export interface Conflict {
  id: string;
  tableId: string;
  tableNumber: string;
  type: 'avoid' | 'heater' | 'wheelchair' | 'group';
  severity: 'error' | 'warning';
  guestIds: string[];
  message: string;
}

export interface PlannerState {
  coupleName: string;
  eventDate: string;
  venueName: string;
  guests: Guest[];
  tables: TableConfig[];
  selectedTableId: string;
  selectedGuestId: string | null;
  viewMode: '2d' | '3d';
  activeTab: 'guests' | 'seating' | 'floorplan';
}
