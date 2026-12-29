import { correctedEventDate } from './eventDate';

describe('correctedEventDate', () => {
  it.each([
    'Date: June 26, 2022',
    'Date: It was June 26, 2022, see the poster on Facebook',
    'Date: 26th of the month: 26 June 2022.',
    'Date: 2022-06-26',
    'Date: Jun 26 2022 (June 26, 2022 on the poster)',
  ])('reads the one date in "%s"', (content) => {
    expect(correctedEventDate(content)).toBe('2022-06-26');
  });

  it.each([
    'Venue: moved on June 26, 2022',
    'Date: June 26-27, 2022',
    'Date: June 26 - June 27, 2022',
    'Date: 26-27 June 2022',
    'Date: 26 and 27 June 2022',
    'Date: not May 20, 2020 but June 26, 2022',
    'Date: 06/07/2022',
    'Date: June 31, 2022',
    'Date: sometime in June 2022',
    'Date: ',
  ])('offers no date for "%s"', (content) => {
    expect(correctedEventDate(content)).toBeNull();
  });
});
