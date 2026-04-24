export type ZoneType = 'Existing Zone' | 'New Discovery Zone';

export interface Coordinates {
  latitude: number;
  longitude: number;
  accuracy?: number;
}

export interface AddressParts {
  fullAddress: string;
  street: string;
  district: string;
  regency: string;
}

export interface PhotoMetadata {
  fileName: string;
  format: string;
  compressedSizeKb: number;
  capturedAtIso: string;
}

export interface FieldRecord {
  id: string;
  userId: string;
  zoneType: ZoneType;
  distanceFromLastKm: number;
  coordinates: Coordinates;
  lastCoordinates?: Coordinates;
  address: AddressParts;
  photoDataUrl?: string;
  photoWebPath?: string;
  photoMetadata: PhotoMetadata;
  synced: boolean;
  createdAtIso: string;
}
