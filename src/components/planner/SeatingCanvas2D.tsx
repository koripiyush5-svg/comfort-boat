'use client';

import React, { useRef, useState } from 'react';
import { Flame, Accessibility, AlertTriangle, Maximize2, Minus, Plus } from 'lucide-react';
import type { Conflict, Guest, TableConfig } from '@/types/planner';

interface SeatingCanvas2DProps {
  tables: TableConfig[];
  guests: Guest[];
  conflicts: Conflict[];
  selectedTableId: string;
  onSelectTable: (tableId: string) => void;
  onSeatGuest: (guestId: string, tableId: string, seatIndex: number) => void;
  onMoveTable?: (tableId: string, x: number, y: number) => void;
  editableLayout?: boolean;
  onAddTable?: () => void;
}

export function SeatingCanvas2D({
  tables,
  guests,
  conflicts,
  selectedTableId,
  onSelectTable,
  onSeatGuest,
  onMoveTable,
  editableLayout = false,
  onAddTable,
}: SeatingCanvas2DProps) {
  const [zoom, setZoom] = useState(1);
  const [draggingTableId, setDraggingTableId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement>(null);

  const conflictTableIds = new Set(conflicts.map((c) => c.tableId));

  // Dragging tables in Floor Plan mode
  const handlePointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingTableId || !editableLayout || !onMoveTable || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 1000;
    const y = ((e.clientY - rect.top) / rect.height) * 650;
    onMoveTable(
      draggingTableId,
      Math.max(100, Math.min(900, Math.round(x))),
      Math.max(230, Math.min(585, Math.round(y)))
    );
  };

  const handleDropOnSeat = (e: React.DragEvent, tableId: string, seatIndex: number) => {
    e.preventDefault();
    const guestId = e.dataTransfer.getData('text/guest-id');
    if (guestId) {
      onSeatGuest(guestId, tableId, seatIndex);
    }
  };

  return (
    <div className="relative flex-1 w-full h-full min-h-[420px] rounded-2xl bg-[#fffafa] border border-baby/60 overflow-hidden shadow-[inset_0_1px_18px_rgba(248,187,208,0.22)]">
      {/* Subtle blush dotted grid texture matching reference canvas */}
      <div
        className="pointer-events-none absolute inset-0 opacity-65"
        style={{
          backgroundImage: 'radial-gradient(rgba(232,121,155,0.22) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      />

      {/* Delicate bottom watercolor corner florals */}
      <img
        src="/images/floral-corner.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-2 -left-2 w-36 sm:w-44 h-auto mix-blend-multiply opacity-85"
      />
      <img
        src="/images/floral-corner.jpg"
        alt=""
        aria-hidden="true"
        className="pointer-events-none select-none absolute -bottom-2 -right-2 w-36 sm:w-44 h-auto mix-blend-multiply opacity-85 -scale-x-100"
      />

      {/* Scalable interactive floorplan stage */}
      <div
        className="relative w-full h-full flex items-center justify-center overflow-auto p-2 sm:p-4 transition-transform duration-200"
      >
        <div
          className="relative w-full max-w-[920px] transition-transform duration-200 origin-center"
          style={{ transform: `scale(${zoom})` }}
        >
          {/* Pink Floral Wedding Stage Illustration at top */}
          <div className="relative mx-auto w-[84%] max-w-[660px] -mb-4 sm:-mb-7 z-10 pointer-events-none select-none">
            <img
              src="/images/wedding-stage.jpg"
              alt="Wedding floral stage"
              className="w-full h-auto object-contain mix-blend-multiply"
              style={{ maxHeight: '190px' }}
            />
            <div className="absolute inset-0 flex items-center justify-center pb-5 sm:pb-7">
              <span className="font-serif italic font-semibold text-plum text-xl sm:text-3xl tracking-wide">
                Stage
              </span>
            </div>
          </div>

          {/* Interactive SVG Seating Map */}
          <svg
            ref={svgRef}
            viewBox="0 190 1000 460"
            className={`w-full h-auto overflow-visible ${editableLayout ? 'cursor-move' : ''}`}
            onPointerMove={handlePointerMove}
            onPointerUp={() => setDraggingTableId(null)}
            onPointerLeave={() => setDraggingTableId(null)}
          >
            <defs>
              <radialGradient id="selectedHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f472a4" stopOpacity="0.48" />
                <stop offset="68%" stopColor="#f8bbd0" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#f8bbd0" stopOpacity="0" />
              </radialGradient>
              <radialGradient id="heaterHalo" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="#f5c085" stopOpacity="0.26" />
                <stop offset="70%" stopColor="#fce4ec" stopOpacity="0.1" />
                <stop offset="100%" stopColor="#fce4ec" stopOpacity="0" />
              </radialGradient>
              <filter id="softRoseShadow" x="-40%" y="-40%" width="180%" height="180%">
                <feDropShadow dx="0" dy="4" stdDeviation="8" floodColor="#e8799b" floodOpacity="0.38" />
              </filter>
            </defs>

            {tables.map((table) => {
              const isSelected = table.id === selectedTableId;
              const hasConflict = conflictTableIds.has(table.id);
              const tableGuests = guests.filter((g) => g.tableId === table.id);
              const seatRadius = 69;
              const tableRadius = 46;

              return (
                <g
                  key={table.id}
                  transform={`translate(${table.x}, ${table.y})`}
                  className="cursor-pointer group"
                  onClick={() => onSelectTable(table.id)}
                  onPointerDown={(e) => {
                    if (editableLayout) {
                      e.stopPropagation();
                      setDraggingTableId(table.id);
                      onSelectTable(table.id);
                    }
                  }}
                >
                  {/* Warm winter heater zone halo */}
                  {table.nearHeater && (
                    <circle r="102" fill="url(#heaterHalo)" className="pointer-events-none" />
                  )}

                  {/* Selected radiant blush halo */}
                  {isSelected && (
                    <circle r="92" fill="url(#selectedHalo)" className="pointer-events-none" />
                  )}

                  {/* Individual radial seats (8 chairs around round table) */}
                  {Array.from({ length: table.capacity }).map((_, idx) => {
                    const angle = (idx / table.capacity) * Math.PI * 2 - Math.PI / 2;
                    const sx = Math.cos(angle) * seatRadius;
                    const sy = Math.sin(angle) * seatRadius;
                    const occupant = tableGuests.find((g) => g.seatIndex === idx);
                    const isOccupied = !!occupant;
                    const seatColor =
                      occupant?.side === 'A'
                        ? '#8FA06D'
                        : occupant?.side === 'B'
                          ? '#E8628E'
                          : '#8FA06D';

                    return (
                      <g
                        key={idx}
                        transform={`translate(${sx}, ${sy})`}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={(e) => handleDropOnSeat(e, table.id, idx)}
                      >
                        <line
                          x1={-sx * 0.24}
                          y1={-sy * 0.24}
                          x2={0}
                          y2={0}
                          stroke={isSelected ? '#e8799b' : '#b7c09c'}
                          strokeWidth="1.2"
                          strokeOpacity="0.45"
                        />
                        <circle
                          r="16"
                          fill={isOccupied ? seatColor : '#ffffff'}
                          stroke={isOccupied ? '#ffffff' : isSelected ? '#9aa97a' : '#8FA06D'}
                          strokeWidth={isOccupied ? '1.8' : '1.4'}
                          strokeDasharray={isOccupied ? undefined : '3.5 2.5'}
                          className="transition-all duration-200 hover:scale-110"
                          style={{
                            filter: isOccupied ? 'drop-shadow(0 2px 5px rgba(69,20,45,0.16))' : undefined,
                          }}
                        />
                        {isOccupied ? (
                          <g className="pointer-events-none">
                            {/* Subtle person silhouette inside occupied seat */}
                            <circle cy="-3.5" r="3.4" fill="#ffffff" opacity="0.95" />
                            <path
                              d="M -6.2 7.2 C -6.2 2.4, 6.2 2.4, 6.2 7.2 Z"
                              fill="#ffffff"
                              opacity="0.95"
                            />
                            <title>{occupant.name}</title>
                          </g>
                        ) : (
                          <title>Empty seat {idx + 1} (drop guest here)</title>
                        )}
                      </g>
                    );
                  })}

                  {/* Main round table disc */}
                  <circle
                    r={tableRadius}
                    fill={isSelected ? '#fce4ec' : '#ffffff'}
                    stroke={hasConflict ? '#dc2626' : isSelected ? '#d61f5b' : '#8FA06D'}
                    strokeWidth={isSelected ? '2.4' : '1.8'}
                    filter={isSelected ? 'url(#softRoseShadow)' : undefined}
                    className="transition-all duration-200"
                  />

                  {/* Table Number */}
                  <text
                    textAnchor="middle"
                    dominantBaseline="central"
                    y="1"
                    className="font-serif font-semibold fill-plum select-none"
                    style={{ fontSize: '34px' }}
                  >
                    {table.number}
                  </text>

                  {/* Tiny floating amenity icons above/below table disc */}
                  {table.nearHeater && (
                    <g transform="translate(-18, -32)">
                      <circle r="9" fill="#fff5eb" stroke="#d4af7a" strokeWidth="1" />
                      <foreignObject x="-6" y="-6" width="12" height="12">
                        <div className="flex items-center justify-center w-full h-full">
                          <Flame className="w-3 h-3 text-[#c96f32]" />
                        </div>
                      </foreignObject>
                    </g>
                  )}
                  {table.wheelchairAccessible && (
                    <g transform="translate(18, -32)">
                      <circle r="9" fill="#fff0f5" stroke="#e8799b" strokeWidth="1" />
                      <foreignObject x="-6" y="-6" width="12" height="12">
                        <div className="flex items-center justify-center w-full h-full">
                          <Accessibility className="w-3 h-3 text-raspberry" />
                        </div>
                      </foreignObject>
                    </g>
                  )}
                  {hasConflict && (
                    <g transform="translate(0, 32)">
                      <circle r="9.5" fill="#fef2f2" stroke="#dc2626" strokeWidth="1.2" />
                      <foreignObject x="-6" y="-6" width="12" height="12">
                        <div className="flex items-center justify-center w-full h-full">
                          <AlertTriangle className="w-3 h-3 text-red-600" />
                        </div>
                      </foreignObject>
                    </g>
                  )}
                </g>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Floor plan edit hint */}
      {editableLayout && (
        <div className="absolute top-3 left-4 flex items-center gap-2 z-20">
          <span className="px-3 py-1 rounded-full bg-white/90 border border-baby/70 text-[11px] uppercase tracking-[0.14em] text-plum/80 shadow-sm">
            Drag tables to arrange
          </span>
          {onAddTable && (
            <button
              type="button"
              onClick={onAddTable}
              className="px-3 py-1 rounded-full bg-raspberry text-white text-[11px] font-medium hover:bg-[#b8194d] shadow-sm transition-colors"
            >
              + Add Table
            </button>
          )}
        </div>
      )}

      {/* Subtle legend pill */}
      <div className="hidden sm:flex items-center gap-3 absolute bottom-4 left-4 z-20 px-3 py-1.5 rounded-full bg-white/85 backdrop-blur-sm border border-baby/60 text-[11px] text-plum/70">
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#8FA06D]" /> Groom / Sage
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E8628E]" /> Bride / Rose
        </span>
        <span className="flex items-center gap-1">
          <Flame className="w-3 h-3 text-[#c96f32]" /> Heater Zone
        </span>
        <span className="flex items-center gap-1">
          <Accessibility className="w-3 h-3 text-raspberry" /> Accessible
        </span>
      </div>

      {/* Zoom Controls pill matching visual reference */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/95 backdrop-blur-sm border border-baby/70 shadow-[0_6px_20px_rgba(69,20,45,0.08)]">
        <button
          type="button"
          onClick={() => setZoom((z) => Math.max(0.7, +(z - 0.15).toFixed(2)))}
          className="p-1 text-plum/70 hover:text-raspberry transition-colors"
          aria-label="Zoom out"
        >
          <Minus className="w-3.5 h-3.5" />
        </button>
        <span className="w-11 text-center text-xs font-medium text-plum tabular-nums">
          {Math.round(zoom * 100)}%
        </span>
        <button
          type="button"
          onClick={() => setZoom((z) => Math.min(1.5, +(z + 0.15).toFixed(2)))}
          className="p-1 text-plum/70 hover:text-raspberry transition-colors"
          aria-label="Zoom in"
        >
          <Plus className="w-3.5 h-3.5" />
        </button>
        <span className="w-px h-4 bg-baby/70 mx-0.5" />
        <button
          type="button"
          onClick={() => setZoom(1)}
          className="p-1 text-plum/70 hover:text-raspberry transition-colors"
          aria-label="Reset zoom"
          title="Fit to screen"
        >
          <Maximize2 className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
