import { describe, expect, it } from 'vitest';
import { isGoogleMapsLink, isMapEmbedUrl, mapEmbedPlace } from '../index';

const PLACE = '!3m3!1m2!1s0x3397b7006db9b0db%3A0xbdd952c642e4450c!2sPlace';
const embed = (lng: string, lat: string, place = PLACE) =>
  `https://www.google.com/maps/embed?pb=!1m${place ? 18 : 14}!1m12!1m3!1d3862.0!2d${lng}!3d${lat}!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1${place}!5e0!3m2!1sen!2sph`;
const CUT_OFF = 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3960.096010633119!2d125.0654247!3d6.997974!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x32f8f99c36848f13%3A0x999f4f6db6cdf8ef!2sYam';

describe('Google Maps addresses', () => {
  it('tells embed addresses from links', () => {
    expect(isMapEmbedUrl(embed('121.07', '14.63'))).toBe(true);
    expect(isGoogleMapsLink(embed('121.07', '14.63'))).toBe(false);
    for (const link of [
      'https://maps.app.goo.gl/abc',
      'https://goo.gl/maps/abc',
      'https://www.google.com/maps/place/X/@14.6,121.0,17z',
      'https://www.google.com/maps?cid=1',
      'https://maps.google.com/?q=x',
    ]) {
      expect(isGoogleMapsLink(link)).toBe(true);
      expect(isMapEmbedUrl(link)).toBe(false);
    }
    for (const other of ['http://abc.com', 'https://www.google.com.evil.com/maps/embed?pb=1', 'javascript:alert(1)', '', null, undefined]) {
      expect(isGoogleMapsLink(other)).toBe(false);
      expect(isMapEmbedUrl(other)).toBe(false);
    }
  });

  it('refuses a cut-off or malformed map description', () => {
    expect(isMapEmbedUrl(embed('121.07', '14.63', ''))).toBe(true);
    expect(isMapEmbedUrl('https://www.google.com/maps/embed/v1/place?q=x')).toBe(false);
    expect(isMapEmbedUrl('https://www.google.com/maps/embed?q=x&key=k')).toBe(true);
    for (const broken of [
      CUT_OFF,
      'https://www.google.com/maps/embed?pb=!1m18',
      'https://www.google.com/maps/embed?pb=!1m1!1m2!1s!2s',
      'https://www.google.com/maps/embed?pb=abc',
      'https://www.google.com/maps/embed?pb=',
      'https://www.google.com/maps/embed?pb=!1mx',
    ]) {
      expect(isMapEmbedUrl(broken)).toBe(false);
      expect(isGoogleMapsLink(broken)).toBe(false);
    }
    expect(mapEmbedPlace(CUT_OFF).placeUrl).toBe('https://www.google.com/maps?cid=11069653741736949999');
  });

  it('reads the place link and coordinates', () => {
    expect(mapEmbedPlace(embed('121.0739279', '14.6335923'))).toEqual({
      placeUrl: 'https://www.google.com/maps?cid=13680056354593850636',
      coordinates: { latitude: 14.6335923, longitude: 121.0739279 },
    });
  });

  it('ignores floating point noise in a pin', () => {
    expect(mapEmbedPlace(embed('121.00813589999998', '14.576153800000004')).coordinates).toEqual({
      latitude: 14.5761538,
      longitude: 121.0081359,
    });
  });

  it('gives no coordinates for a map dragged off its pin', () => {
    const place = mapEmbedPlace(embed('125.61321522581866', '7.109074516079976'));
    expect(place.coordinates).toBeNull();
    expect(place.placeUrl).toContain('cid=');
  });

  it('falls back to the coordinates, then to nothing', () => {
    expect(mapEmbedPlace(embed('121.07', '14.63', '')).placeUrl).toBe(
      'https://www.google.com/maps/search/?api=1&query=14.63,121.07'
    );
    expect(mapEmbedPlace('https://maps.app.goo.gl/abc')).toEqual({ placeUrl: null, coordinates: null });
  });
});
