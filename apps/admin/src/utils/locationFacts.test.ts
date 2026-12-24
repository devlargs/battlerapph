import { describe, expect, it } from 'vitest';
import { locationFactsSummary } from './locationFacts';

const location = {
  name: 'Tondo Covered Court',
  region: 'NCR',
  province: 'Metro Manila',
  address: '12 Rizal St, Tondo',
  email: null,
  phone: '0917 000 0000',
  image: 'https://example.com/venue.jpg',
  imageSource: null,
  googleEmbedUrl: 'https://maps.example.com/embed',
};

describe('locationFactsSummary', () => {
  it('lists the venue facts', () => {
    expect(locationFactsSummary(location).split('\n')).toEqual([
      'Venue name: Tondo Covered Court',
      'Region: NCR',
      'Province: Metro Manila',
      'Address: 12 Rizal St, Tondo',
      'Email: Not recorded',
      'Phone: 0917 000 0000',
      'Picture: Yes',
      'Map: Yes',
    ]);
  });

  it('says what is missing', () => {
    const summary = locationFactsSummary({
      ...location,
      region: null,
      address: '',
      image: null,
      googleEmbedUrl: null,
    });
    expect(summary).toContain('Region: Not recorded');
    expect(summary).toContain('Address: Not recorded');
    expect(summary).toContain('Picture: No picture');
    expect(summary).toContain('Map: No map');
  });
});
