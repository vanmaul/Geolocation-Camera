import axios from 'axios';
import { Geolocation, type Position } from '@capacitor/geolocation';
import type { AddressParts, Coordinates, ZoneType } from '@/types/field';
import { storageService } from '@/services/StorageService';

const GEO_THRESHOLD_KM = 2;

class LocationService {
  async getCurrentLocationWithFallback(): Promise<Coordinates> {
    try {
      const primary = await Geolocation.getCurrentPosition({
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 0
      });

      return this.toCoordinates(primary);
    } catch {
      const fallback = await Geolocation.getCurrentPosition({
        enableHighAccuracy: false,
        timeout: 10000,
        maximumAge: 60000
      });

      return this.toCoordinates(fallback);
    }
  }

  calculateHaversineKm(origin: Coordinates, destination: Coordinates): number {
    const toRadians = (degrees: number) => (degrees * Math.PI) / 180;
    const earthRadiusKm = 6371;

    const dLat = toRadians(destination.latitude - origin.latitude);
    const dLon = toRadians(destination.longitude - origin.longitude);

    const lat1 = toRadians(origin.latitude);
    const lat2 = toRadians(destination.latitude);

    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.sin(dLon / 2) * Math.sin(dLon / 2) * Math.cos(lat1) * Math.cos(lat2);

    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((earthRadiusKm * c).toFixed(3));
  }

  async resolveZone(current: Coordinates): Promise<{
    zoneType: ZoneType;
    distanceFromLastKm: number;
    lastCoordinates: Coordinates | null;
  }> {
    const lastCoordinates = await storageService.getLastCoordinates();

    if (!lastCoordinates) {
      return {
        zoneType: 'New Discovery Zone',
        distanceFromLastKm: 0,
        lastCoordinates: null
      };
    }

    const distanceFromLastKm = this.calculateHaversineKm(lastCoordinates, current);
    const zoneType: ZoneType = distanceFromLastKm < GEO_THRESHOLD_KM ? 'Existing Zone' : 'New Discovery Zone';

    return {
      zoneType,
      distanceFromLastKm,
      lastCoordinates
    };
  }

  async reverseGeocode(coords: Coordinates): Promise<AddressParts> {
    const apiKey = import.meta.env.VITE_GOOGLE_GEOCODING_API_KEY;
    const endpoint = 'https://maps.googleapis.com/maps/api/geocode/json';

    const response = await axios.get(endpoint, {
      params: {
        latlng: `${coords.latitude},${coords.longitude}`,
        key: apiKey,
        language: 'id'
      },
      timeout: 10000
    });

    const result = response.data?.results?.[0];
    if (!result) {
      throw new Error('Alamat tidak ditemukan dari Google Geocoding API.');
    }

    const readComponent = (type: string) =>
      result.address_components?.find((component: { types: string[] }) => component.types.includes(type))
        ?.long_name || '-';

    return {
      fullAddress: result.formatted_address || '-',
      street: readComponent('route'),
      district: readComponent('administrative_area_level_3'),
      regency: readComponent('administrative_area_level_2')
    };
  }

  private toCoordinates(position: Position): Coordinates {
    return {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy
    };
  }
}

export const locationService = new LocationService();
