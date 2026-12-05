import { expect, it } from 'vitest';
import { estimateApartmentCost } from './apartmentCost';

it('uses the model area band as a range without inventing a single apartment price', () => {
  expect(estimateApartmentCost('68–80', 7700)).toEqual({
    minAreaM2:68, maxAreaM2:80, minPriceNis:523600, maxPriceNis:616000,
  });
  expect(estimateApartmentCost('unknown', 7700)).toBeNull();
  expect(estimateApartmentCost('68–80', 0)).toBeNull();
});
