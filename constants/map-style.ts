export const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#1A3444' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#1A3444' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#C0D0D6' }] },
  { featureType: 'administrative', elementType: 'geometry', stylers: [{ color: '#23404F' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  {
    featureType: 'transit',
    elementType: 'geometry',
    stylers: [{ color: '#2BB3A8' }, { visibility: 'simplified' }],
  },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#16303F' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#23404F' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0E1A24' }] },
  { featureType: 'landscape', elementType: 'geometry', stylers: [{ color: '#142B3B' }] },
];
