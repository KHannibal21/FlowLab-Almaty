/** Геолокация с проверкой permissions и graceful fallback. */

import * as Location from 'expo-location';

export interface CurrentLocation {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export class LocationPermissionError extends Error {
  constructor() {
    super('location_permission');
    this.name = 'LocationPermissionError';
  }
}

export async function requestLocation(): Promise<CurrentLocation> {
  const { status } = await Location.requestForegroundPermissionsAsync();

  if (status !== 'granted') {
    throw new LocationPermissionError();
  }

  const loc = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return {
    latitude: loc.coords.latitude,
    longitude: loc.coords.longitude,
    accuracy: loc.coords.accuracy ?? 50,
  };
}

export async function hasLocationPermission(): Promise<boolean> {
  const { status } = await Location.getForegroundPermissionsAsync();
  return status === 'granted';
}