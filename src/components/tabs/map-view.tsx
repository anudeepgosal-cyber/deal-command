'use client'

import { useState, useEffect, useRef, useMemo } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Phone, Mail, Target, X, Filter } from 'lucide-react'
import dynamic from 'next/dynamic'

// Dynamically import Leaflet map to avoid SSR issues
const LeafletMap = dynamic(() => import('@/components/ui/leaflet-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#080a0f]">
      <span className="text-2xs text-text-invisible">Loading map...</span>
    </div>
  ),
})

// NYC hotel sample data for initial load (before DB has data)
const NYC_HOTELS = [
  {id:'h1',name:'Marriott Marquis',addr:'1535 Broadway',boro:'Manhattan',keys:1966,owner:'Host Hotels',lat:40.758,lng:-73.986,group:'Host Hotels'},
  {id:'h2',name:'Hilton Midtown',addr:'1335 6th Ave',boro:'Manhattan',keys:1981,owner:'Host Hotels',lat:40.763,lng:-73.979,group:'Host Hotels'},
  {id:'h3',name:'Sheraton Times Square',addr:'811 7th Ave',boro:'Manhattan',keys:1781,owner:'Host Hotels',lat:40.761,lng:-73.983,group:'Host Hotels'},
  {id:'h4',name:'Pod 51',addr:'230 E 51st St',boro:'Manhattan',keys:365,owner:'BD Hotels',lat:40.756,lng:-73.97,group:'BD Hotels'},
  {id:'h5',name:'Pod 39',addr:'145 E 39th St',boro:'Manhattan',keys:366,owner:'BD Hotels',lat:40.749,lng:-73.977,group:'BD Hotels'},
  {id:'h6',name:'Moxy Times Square',addr:'485 7th Ave',boro:'Manhattan',keys:612,owner:'Lightstone Group',lat:40.753,lng:-73.989,group:'Lightstone'},
  {id:'h7',name:'Moxy East Village',addr:'112 E 11th St',boro:'Manhattan',keys:286,owner:'Lightstone Group',lat:40.731,lng:-73.991,group:'Lightstone'},
  {id:'h8',name:'Moxy Chelsea',addr:'105 W 28th St',boro:'Manhattan',keys:349,owner:'Lightstone Group',lat:40.746,lng:-73.991,group:'Lightstone'},
  {id:'h9',name:'HIX Lower East Side',addr:'150 Delancey St',boro:'Manhattan',keys:227,owner:'Sam Chang',lat:40.719,lng:-73.988,group:'McSam Hotel Group'},
  {id:'h10',name:'Candlewood Suites TS',addr:'339 W 39th St',boro:'Manhattan',keys:188,owner:'Sam Chang',lat:40.756,lng:-73.992,group:'McSam Hotel Group'},
  {id:'h11',name:'HIX Midtown',addr:'343 W 39th St',boro:'Manhattan',keys:210,owner:'Sam Chang',lat:40.756,lng:-73.993,group:'McSam Hotel Group'},
  {id:'h12',name:'Hampton Inn TS',addr:'851 8th Ave',boro:'Manhattan',keys:184,owner:'Sam Chang',lat:40.762,lng:-73.987,group:'McSam Hotel Group'},
  {id:'h13',name:'Even Hotel TS',addr:'321 W 35th St',boro:'Manhattan',keys:230,owner:'Sam Chang',lat:40.753,lng:-73.992,group:'McSam Hotel Group'},
  {id:'h14',name:'Hyatt Place Flushing',addr:'133-42 39th Ave',boro:'Queens',keys:168,owner:'George Xu',lat:40.76,lng:-73.83,group:'George Xu'},
  {id:'h15',name:'HGI JFK',addr:'148-18 134th St',boro:'Queens',keys:218,owner:'Driftwood Capital',lat:40.666,lng:-73.793,group:'Driftwood Capital'},
  {id:'h16',name:'Marriott JFK',addr:'135-30 140th St',boro:'Queens',keys:378,owner:'RLJ Lodging',lat:40.664,lng:-73.785,group:'RLJ Lodging'},
  {id:'h17',name:'Wyndham Garden Rego Park',addr:'61-27 Junction Blvd',boro:'Queens',keys:76,owner:'Gosal Group',lat:40.729,lng:-73.864,group:'Independent'},
  {id:'h18',name:'Fairfield Inn LIC',addr:'52-34 Van Dam St',boro:'Queens',keys:133,owner:'Navneet Soni',lat:40.741,lng:-73.927,group:'Soni Hotel Group'},
  {id:'h19',name:'HIX LIC',addr:'40-36 Crescent St',boro:'Queens',keys:128,owner:'Navneet Soni',lat:40.743,lng:-73.93,group:'Soni Hotel Group'},
  {id:'h20',name:'Aloft Brooklyn',addr:'216 Duffield St',boro:'Brooklyn',keys:176,owner:'Lam Generation',lat:40.691,lng:-73.983,group:'Lam Generation'},
  {id:'h21',name:'Even Hotel Brooklyn',addr:'46 Nevins St',boro:'Brooklyn',keys:200,owner:'Lam Generation',lat:40.687,lng:-73.981,group:'Lam Generation'},
  {id:'h22',name:'Hampton Inn Bushwick',addr:'100 Knickerbocker',boro:'Brooklyn',keys:152,owner:'Keshav Patel',lat:40.699,lng:-73.919,group:'Independent'},
  {id:'h23',name:'HIX Downtown BK',addr:'625 Union St',boro:'Brooklyn',keys:112,owner:'Mike Shah',lat:40.677,lng:-73.979,group:'Independent'},
  {id:'h24',name:'HGI Sunset Park',addr:'5765 3rd Ave',boro:'Brooklyn',keys:134,owner:'Vijay Patel',lat:40.641,lng:-74.008,group:'Independent'},
  {id:'h25',name:'Opera House Hotel',addr:'436 E 149th St',boro:'Bronx',keys:60,owner:'Abe Talassazan',lat:40.818,lng:-73.919,group:'Independent'},
  {id:'h26',name:'Marriott Residence Inn Bronx',addr:'1776 Eastchester',boro:'Bronx',keys:128,owner:'Simone Development',lat:40.852,lng:-73.852,group:'Simone Development'},
  {id:'h27',name:'Hampton Inn SI',addr:'1120 South Ave',boro:'Staten Island',keys:104,owner:'Matrix Hospitality',lat:40.618,lng:-74.165,group:'Matrix Hospitality'},
  {id:'h28',name:'HGI Staten Island',addr:'1100 South Ave',boro:'Staten Island',keys:198,owner:'Matrix Hospitality',lat:40.618,lng:-74.165,group:'Matrix Hospitality'},
  {id:'h29',name:'Comfort Inn SI',addr:'10 North Ave',boro:'Staten Island',keys:76,owner:'Dhiren Patel',lat:40.636,lng:-74.115,group:'Independent'},
  {id:'h30',name:'The Plaza',addr:'768 5th Ave',boro:'Manhattan',keys:282,owner:'Sahara Group',lat:40.765,lng:-73.974,group:'Sahara Group'},
  {id:'h31',name:'1 Hotel Central Park',addr:'1414 6th Ave',boro:'Manhattan',keys:229,owner:'Starwood Capital',lat:40.764,lng:-73.977,group:'Starwood Capital'},
  {id:'h32',name:'Arlo Midtown',addr:'351 W 38th St',boro:'Manhattan',keys:489,owner:'Quadrum Global',lat:40.755,lng:-73.993,group:'Quadrum Global'},
  {id:'h33',name:'citizenM Bowery',addr:'189 Bowery',boro:'Manhattan',keys:315,owner:'citizenM',lat:40.722,lng:-73.993,group:'citizenM'},
  {id:'h34',name:'AC Hotel NoMad',addr:'842 6th Ave',boro:'Manhattan',keys:282,owner:'Fortis Property',lat:40.748,lng:-73.99,group:'Fortis Property'},
  {id:'h35',name:'TownePlace Suites LIC',addr:'38-61 11th St',boro:'Queens',keys:108,owner:'Helix Hospitality',lat:40.744,lng:-73.934,group:'Helix Hospitality'},
]

type Hotel = typeof NYC_HOTELS[number]

const BOROS = ['All NYC', 'Manhattan', 'Brooklyn', 'Queens', 'Bronx', 'Staten Island'] as const

export function MapViewTab() {
  const [boro, setBoro] = useState('All NYC')
  const [ownerFilter, setOwnerFilter] = useState<Record<string, boolean>>({})
  const [selected, setSelected] = useState<Hotel | null>(null)
  const [keyRange, setKeyRange] = useState<[number, number]>([0, 2000])

  // Owner groups with 2+ properties
  const topOwners = [...new Set(NYC_HOTELS.map((h) => h.group))]
    .map((g) => ({
      name: g,
      count: NYC_HOTELS.filter((h) => h.group === g).length,
    }))
    .filter((g) => g.count >= 2)
    .sort((a, b) => b.count - a.count)
    .slice(0, 12)

  const hasOwnerFilter = Object.values(ownerFilter).some((v) => v)

  const filtered = NYC_HOTELS.filter((h) => {
    if (boro !== 'All NYC' && h.boro !== boro) return false
    if (hasOwnerFilter && !ownerFilter[h.group]) return false
    if (h.keys < keyRange[0] || h.keys > keyRange[1]) return false
    return true
  })

  const totalKeys = filtered.reduce((s, h) => s + h.keys, 0)
  const independentCount = filtered.filter(
    (h) => NYC_HOTELS.filter((x) => x.group === h.group).length === 1,
  ).length

  function isIndependent(h: Hotel) {
    return NYC_HOTELS.filter((x) => x.group === h.group).length === 1
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Filter sidebar */}
      <div className="w-52 overflow-auto border-r border-border bg-bg-sidebar p-3">
        {/* Borough */}
        <div className="mb-1 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
          Borough
        </div>
        <div className="mb-4 flex flex-wrap gap-1">
          {BOROS.map((b) => (
            <button
              key={b}
              onClick={() => setBoro(b)}
              className={`rounded px-2 py-0.5 text-2xs transition ${
                boro === b
                  ? 'border border-copper/30 bg-copper/15 text-copper'
                  : 'border border-border text-text-ghost hover:text-text-dim'
              }`}
            >
              {b}
            </button>
          ))}
        </div>

        {/* Key Count Range */}
        <div className="mb-1 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
          Key Count
        </div>
        <div className="mb-4 flex items-center gap-2">
          <input
            type="number"
            value={keyRange[0]}
            onChange={(e) => setKeyRange([+e.target.value, keyRange[1]])}
            className="w-16 rounded border border-border bg-bg-secondary px-1.5 py-1 font-mono text-3xs text-text-dim outline-none focus:border-copper"
            placeholder="Min"
          />
          <span className="text-3xs text-text-invisible">—</span>
          <input
            type="number"
            value={keyRange[1]}
            onChange={(e) => setKeyRange([keyRange[0], +e.target.value])}
            className="w-16 rounded border border-border bg-bg-secondary px-1.5 py-1 font-mono text-3xs text-text-dim outline-none focus:border-copper"
            placeholder="Max"
          />
        </div>

        {/* Top Owners */}
        <div className="mb-1 text-[7px] font-semibold uppercase tracking-wider text-text-invisible">
          Top Owners
        </div>
        {topOwners.map((o) => (
          <button
            key={o.name}
            onClick={() =>
              setOwnerFilter((p) => ({ ...p, [o.name]: !p[o.name] }))
            }
            className={`flex w-full items-center gap-2 rounded px-2 py-1 text-left transition ${
              ownerFilter[o.name]
                ? 'border border-copper/20 bg-copper/8'
                : 'border border-transparent hover:bg-bg-tertiary'
            }`}
          >
            <div
              className="h-2 w-2 flex-shrink-0 rounded-sm border"
              style={{
                borderColor: ownerFilter[o.name] ? '#c17f4e' : '#2a3040',
                background: ownerFilter[o.name] ? '#c17f4e' : 'transparent',
              }}
            />
            <span
              className="flex-1 text-2xs"
              style={{
                color: ownerFilter[o.name] ? '#c8ccd4' : '#4a5060',
              }}
            >
              {o.name}
            </span>
            <span className="font-mono text-3xs text-text-invisible">
              {o.count}
            </span>
          </button>
        ))}

        {hasOwnerFilter && (
          <button
            onClick={() => setOwnerFilter({})}
            className="mt-2 rounded border border-danger/20 px-2 py-0.5 text-3xs text-danger transition hover:bg-danger/10"
          >
            Clear Filters
          </button>
        )}

        {/* Summary */}
        <div className="mt-4 border-t border-border pt-3">
          <div className="text-2xs text-text-ghost">
            {filtered.length} hotels · {totalKeys.toLocaleString()} keys
          </div>
          <div className="text-3xs text-text-invisible">
            {independentCount} independent
          </div>
        </div>
      </div>

      {/* Map area */}
      <div className="flex flex-1 flex-col">
        <div className="relative flex-1 overflow-hidden bg-[#080a0f]" id="map-container">
          {/* Borough label */}
          <div className="absolute right-3 top-2 z-20 font-mono text-2xs text-text-invisible opacity-20">
            {boro}
          </div>

          {/* Leaflet map — dynamically loaded client-side */}
          <LeafletMap
            hotels={filtered}
            selected={selected}
            onSelect={(h) => setSelected(selected?.id === h.id ? null : h)}
          />

          {/* Legend */}
          <div className="absolute bottom-3 left-3 z-20 flex gap-3">
            <div className="flex items-center gap-1">
              <div className="h-2 w-2 rounded-full bg-[#5A9E68]" />
              <span className="text-3xs text-text-invisible">Portfolio</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="h-2 w-2 rounded-full bg-[#E8A838]" />
              <span className="text-3xs text-text-invisible">Independent</span>
            </div>
          </div>
        </div>

        {/* Selected hotel detail bar */}
        {selected && (
          <div className="flex items-center gap-3 border-t border-border bg-bg-secondary px-4 py-2.5">
            <div className="flex-1">
              <div className="text-2xs font-semibold text-text-secondary">
                {selected.name}
              </div>
              <div className="text-3xs text-text-ghost">
                {selected.addr}, {selected.boro} · {selected.keys} keys ·{' '}
                {selected.owner}
              </div>
            </div>
            <a
              href="tel:"
              className="flex items-center gap-1 rounded border border-blue/20 bg-blue/10 px-2 py-1 text-2xs text-blue transition hover:bg-blue/15"
            >
              <Phone size={10} /> Call
            </a>
            <a
              href="mailto:"
              className="flex items-center gap-1 rounded border border-navy/20 bg-navy/10 px-2 py-1 text-2xs text-navy transition hover:bg-navy/15"
            >
              <Mail size={10} /> Email
            </a>
            <button className="flex items-center gap-1 rounded border border-success/20 bg-success/10 px-2 py-1 text-2xs font-semibold text-success transition hover:bg-success/15">
              <Target size={10} /> + Canvas
            </button>
            <button
              onClick={() => setSelected(null)}
              className="text-text-ghost transition hover:text-text-dim"
            >
              <X size={12} />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
