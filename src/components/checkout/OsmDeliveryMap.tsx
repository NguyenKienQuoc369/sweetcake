'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DEFAULT_SWEET_STORE_ORIGIN, RouteValidationResult } from '@/lib/osmRouting';
import { getGoogleMapsUrl } from '@/lib/format';

interface Props {
  storeAddress: string;
  maxDeliveryDistanceKm: number;
  routeResult: RouteValidationResult | null;
  interactivePin?: boolean;
  onMapClick?: (lat: number, lng: number) => void;
}

function createPinIcon(fillColor: string) {
  return L.divIcon({
    className: 'sweet-map-pin',
    iconSize: [28, 36],
    iconAnchor: [14, 35],
    popupAnchor: [0, -32],
    html: `
      <svg width="28" height="36" viewBox="0 0 28 36" fill="none" xmlns="http://www.w3.org/2000/svg" style="filter:drop-shadow(0 3px 6px rgba(23,23,23,0.22));">
        <path d="M14 35C14 35 26 22.8 26 13.5C26 6.6 20.6 1.2 14 1.2C7.4 1.2 2 6.6 2 13.5C2 22.8 14 35 14 35Z" fill="${fillColor}" stroke="#FFFFFF" stroke-width="1.8"/>
        <circle cx="14" cy="13.5" r="4.5" fill="#FFFFFF"/>
      </svg>
    `,
  });
}

export default function OsmDeliveryMap({
  storeAddress,
  maxDeliveryDistanceKm,
  routeResult,
  interactivePin = true,
  onMapClick,
}: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);
  const onMapClickRef = useRef(onMapClick);

  useEffect(() => {
    onMapClickRef.current = onMapClick;
  }, [onMapClick]);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [DEFAULT_SWEET_STORE_ORIGIN.latitude, DEFAULT_SWEET_STORE_ORIGIN.longitude],
      zoom: 13,
      scrollWheelZoom: true,
    });

    let switchedToStandardOsm = false;
    const primaryTiles = L.tileLayer(
      'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
      {
        subdomains: ['a', 'b', 'c'],
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }
    );

    primaryTiles.on('tileerror', () => {
      if (switchedToStandardOsm || !mapRef.current) return;
      switchedToStandardOsm = true;
      mapRef.current.removeLayer(primaryTiles);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 19,
      }).addTo(mapRef.current);
    });

    primaryTiles.addTo(map);

    const group = L.layerGroup().addTo(map);
    layerGroupRef.current = group;
    mapRef.current = map;

    map.on('click', (e: L.LeafletMouseEvent) => {
      if (interactivePin && onMapClickRef.current) {
        onMapClickRef.current(e.latlng.lat, e.latlng.lng);
      }
    });

    const resizeTimer = window.setTimeout(() => {
      map.invalidateSize();
    }, 150);

    return () => {
      window.clearTimeout(resizeTimer);
      map.remove();
      mapRef.current = null;
      layerGroupRef.current = null;
    };
  }, [interactivePin]);

  useEffect(() => {
    const map = mapRef.current;
    const group = layerGroupRef.current;
    if (!map || !group) return;

    group.clearLayers();

    const originLat = routeResult?.originLatitude ?? DEFAULT_SWEET_STORE_ORIGIN.latitude;
    const originLng = routeResult?.originLongitude ?? DEFAULT_SWEET_STORE_ORIGIN.longitude;

    L.circle([originLat, originLng], {
      radius: maxDeliveryDistanceKm * 1000,
      color: '#684638',
      weight: 1.2,
      opacity: 0.35,
      dashArray: '5 5',
      fillColor: '#E9B9C2',
      fillOpacity: 0.06,
      interactive: false,
    }).addTo(group);

    L.marker([originLat, originLng], {
      icon: createPinIcon('#684638'),
    })
      .bindPopup(
        `<strong>Tiệm bánh SWEET</strong><br/><a href="${getGoogleMapsUrl(
          storeAddress
        )}" target="_blank" rel="noopener noreferrer" style="color:#684638;text-decoration:underline;">${storeAddress}</a>`
      )
      .addTo(group);

    if (routeResult) {
      const lineColor = routeResult.eligible ? '#296B4B' : '#B43838';
      const coords =
        routeResult.routeCoordinates && routeResult.routeCoordinates.length > 1
          ? routeResult.routeCoordinates
          : ([
              [originLat, originLng],
              [routeResult.latitude, routeResult.longitude],
            ] as [number, number][]);

      const routePolyline = L.polyline(coords, {
        color: lineColor,
        weight: 4,
        opacity: 0.88,
        lineJoin: 'round',
      }).addTo(group);

      L.marker([routeResult.latitude, routeResult.longitude], {
        icon: createPinIcon(lineColor),
      })
        .bindPopup(
          `<strong>Điểm giao (${routeResult.distanceKm} km)</strong><br/>${routeResult.formattedAddress}`
        )
        .addTo(group);

      map.flyToBounds(routePolyline.getBounds(), {
        padding: [42, 42],
        maxZoom: 15,
        duration: 0.65,
      });
    } else {
      map.setView([originLat, originLng], 13, { animate: true });
    }
  }, [routeResult, maxDeliveryDistanceKm, storeAddress]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div
        ref={containerRef}
        style={{
          width: '100%',
          height: 'clamp(215px, 52vw, 280px)',
          borderRadius: '14px',
          overflow: 'hidden',
          border: '1px solid var(--color-border-strong)',
          backgroundColor: 'var(--color-cream-muted)',
          zIndex: 1,
        }}
      />
      {interactivePin && (
        <span style={{ fontSize: '0.78rem', color: 'var(--color-ink-muted)' }}>
          Chạm lên bản đồ để ghim vị trí hoặc nhập địa chỉ ở ô bên dưới.
        </span>
      )}
    </div>
  );
}
