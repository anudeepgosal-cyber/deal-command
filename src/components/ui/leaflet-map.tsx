'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

interface Hotel {
  id: string
  name: string
  lat: number
  lng: number
  keys: number
  owner: string
  boro: string
  addr: string
  group: string
  brand?: string
  type?: string
}

interface LeafletMapProps {
  hotels: Hotel[]
  selected: Hotel | null
  onSelect: (hotel: Hotel) => void
}

export default function LeafletMapComponent({ hotels, selected, onSelect }: LeafletMapProps) {
  const mapRef = useRef<L.Map | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const markersRef = useRef<L.CircleMarker[]>([])

  // Initialize map
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: [40.73, -73.94],
      zoom: 11,
      zoomControl: false,
      attributionControl: false,
    })

    // Dark tile layer (CartoDB Dark Matter)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
    }).addTo(map)

    // Zoom control — top right
    L.control.zoom({ position: 'topright' }).addTo(map)

    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [])

  // Update markers when hotels change
  useEffect(() => {
    if (!mapRef.current) return

    // Clear old markers
    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    hotels.forEach(h => {
      const isIndependent = h.group === 'Independent' || !h.group
      const isSel = selected?.id === h.id
      const color = isIndependent ? '#E8A838' : '#5A9E68'

      const marker = L.circleMarker([h.lat, h.lng], {
        radius: isSel ? 9 : 5,
        fillColor: color,
        color: isSel ? '#ffffff' : 'rgba(255,255,255,0.15)',
        weight: isSel ? 2 : 1,
        fillOpacity: isSel ? 1 : 0.75,
      })

      marker.bindTooltip(
        `<strong>${h.name}</strong><br/>${h.keys} keys · ${h.owner}`,
        { className: 'leaflet-dark-tooltip', direction: 'top', offset: [0, -8] }
      )

      marker.on('click', () => onSelect(h))
      marker.addTo(mapRef.current!)
      markersRef.current.push(marker)
    })
  }, [hotels, selected, onSelect])

  // Pan to selected
  useEffect(() => {
    if (selected && mapRef.current) {
      mapRef.current.panTo([selected.lat, selected.lng], { animate: true, duration: 0.3 })
    }
  }, [selected])

  return (
    <>
      <div ref={containerRef} className="h-full w-full" />
    </>
  )
}
