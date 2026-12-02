// Copied from the retired NestJS API (apps/api/src/constants/regions.ts).
export const REGIONS: {
  [key: string]: {
    name: string;
    label: string;
    id: string;
  };
} = {
  NCR: { name: 'NCR', label: 'National Capital Region', id: 'NCR' },
  CAR: { name: 'CAR', label: 'Cordillera Administrative Region', id: 'CAR' },
  I: { name: 'Region I', label: 'Ilocos Region', id: 'I' },
  II: { name: 'Region II', label: 'Cagayan Valley', id: 'II' },
  III: { name: 'Region III', label: 'Central Luzon', id: 'III' },
  IVA: { name: 'Region IV-A', label: 'CALABARZON', id: 'IV-A' },
  IVB: { name: 'Region IV-B', label: 'MIMAROPA', id: 'IV-B' },
  V: { name: 'Region V', label: 'Bicol Region', id: 'V' },
  VI: { name: 'Region VI', label: 'Western Visayas', id: 'VI' },
  VII: { name: 'Region VII', label: 'Central Visayas', id: 'VII' },
  VIII: { name: 'Region VIII', label: 'Eastern Visayas', id: 'VIII' },
  IX: { name: 'Region IX', label: 'Zamboanga Peninsula', id: 'IX' },
  X: { name: 'Region X', label: 'Northern Mindanao', id: 'X' },
  XI: { name: 'Region XI', label: 'Davao Region', id: 'XI' },
  XII: { name: 'Region XII', label: 'SOCCSKARGEN', id: 'XII' },
  XIII: { name: 'Region XIII', label: 'Caraga', id: 'XIII' },
  ARMM: {
    name: 'ARMM',
    label: 'Autonomous Region in Muslim Mindanao',
    id: 'ARMM',
  },
};
