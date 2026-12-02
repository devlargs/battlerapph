// Copied from the retired NestJS API (apps/api/src/constants/province.ts).
export const PROVINCES: Record<string, { name: string; region: string; id: string }> = {
  'Metro Manila': { name: 'Metro Manila', region: 'NCR', id: 'MM' },

  Abra: { name: 'Abra', region: 'CAR', id: 'ABR' },
  Apayao: { name: 'Apayao', region: 'CAR', id: 'APA' },
  Benguet: { name: 'Benguet', region: 'CAR', id: 'BEN' },
  Ifugao: { name: 'Ifugao', region: 'CAR', id: 'IFU' },
  Kalinga: { name: 'Kalinga', region: 'CAR', id: 'KAL' },
  'Mountain Province': { name: 'Mountain Province', region: 'CAR', id: 'MOU' },

  'Ilocos Norte': { name: 'Ilocos Norte', region: 'I', id: 'ILN' },
  'Ilocos Sur': { name: 'Ilocos Sur', region: 'I', id: 'ILS' },
  'La Union': { name: 'La Union', region: 'I', id: 'LUN' },
  Pangasinan: { name: 'Pangasinan', region: 'I', id: 'PAN' },

  Batanes: { name: 'Batanes', region: 'II', id: 'BTN' },
  Cagayan: { name: 'Cagayan', region: 'II', id: 'CAG' },
  Isabela: { name: 'Isabela', region: 'II', id: 'ISA' },
  'Nueva Vizcaya': { name: 'Nueva Vizcaya', region: 'II', id: 'NUV' },
  Quirino: { name: 'Quirino', region: 'II', id: 'QUI' },

  Aurora: { name: 'Aurora', region: 'III', id: 'AUR' },
  Bataan: { name: 'Bataan', region: 'III', id: 'BAN' },
  Bulacan: { name: 'Bulacan', region: 'III', id: 'BUL' },
  'Nueva Ecija': { name: 'Nueva Ecija', region: 'III', id: 'NUE' },
  Pampanga: { name: 'Pampanga', region: 'III', id: 'PAM' },
  Tarlac: { name: 'Tarlac', region: 'III', id: 'TAR' },
  Zambales: { name: 'Zambales', region: 'III', id: 'ZMB' },

  Batangas: { name: 'Batangas', region: 'IV-A', id: 'BTG' },
  Cavite: { name: 'Cavite', region: 'IV-A', id: 'CAV' },
  Laguna: { name: 'Laguna', region: 'IV-A', id: 'LAG' },
  Quezon: { name: 'Quezon', region: 'IV-A', id: 'QUE' },
  Rizal: { name: 'Rizal', region: 'IV-A', id: 'RIZ' },

  Marinduque: { name: 'Marinduque', region: 'IV-B', id: 'MAD' },
  'Occidental Mindoro': {
    name: 'Occidental Mindoro',
    region: 'IV-B',
    id: 'MDC',
  },
  'Oriental Mindoro': { name: 'Oriental Mindoro', region: 'IV-B', id: 'MDR' },
  Palawan: { name: 'Palawan', region: 'IV-B', id: 'PLW' },
  Romblon: { name: 'Romblon', region: 'IV-B', id: 'ROM' },

  Albay: { name: 'Albay', region: 'V', id: 'ALB' },
  'Camarines Norte': { name: 'Camarines Norte', region: 'V', id: 'CAN' },
  'Camarines Sur': { name: 'Camarines Sur', region: 'V', id: 'CAS' },
  Catanduanes: { name: 'Catanduanes', region: 'V', id: 'CAT' },
  Masbate: { name: 'Masbate', region: 'V', id: 'MAS' },
  Sorsogon: { name: 'Sorsogon', region: 'V', id: 'SOR' },

  Aklan: { name: 'Aklan', region: 'VI', id: 'AKL' },
  Antique: { name: 'Antique', region: 'VI', id: 'ANT' },
  Capiz: { name: 'Capiz', region: 'VI', id: 'CAP' },
  Guimaras: { name: 'Guimaras', region: 'VI', id: 'GUI' },
  Iloilo: { name: 'Iloilo', region: 'VI', id: 'ILI' },
  'Negros Occidental': { name: 'Negros Occidental', region: 'VI', id: 'NEC' },

  Bohol: { name: 'Bohol', region: 'VII', id: 'BOH' },
  Cebu: { name: 'Cebu', region: 'VII', id: 'CEB' },
  'Negros Oriental': { name: 'Negros Oriental', region: 'VII', id: 'NER' },
  Siquijor: { name: 'Siquijor', region: 'VII', id: 'SIG' },

  Biliran: { name: 'Biliran', region: 'VIII', id: 'BIL' },
  'Eastern Samar': { name: 'Eastern Samar', region: 'VIII', id: 'EAS' },
  Leyte: { name: 'Leyte', region: 'VIII', id: 'LEY' },
  'Northern Samar': { name: 'Northern Samar', region: 'VIII', id: 'NSA' },
  Samar: { name: 'Samar', region: 'VIII', id: 'WSA' },
  'Southern Leyte': { name: 'Southern Leyte', region: 'VIII', id: 'SLE' },

  'Zamboanga del Norte': {
    name: 'Zamboanga del Norte',
    region: 'IX',
    id: 'ZAN',
  },
  'Zamboanga del Sur': { name: 'Zamboanga del Sur', region: 'IX', id: 'ZAS' },
  'Zamboanga Sibugay': { name: 'Zamboanga Sibugay', region: 'IX', id: 'ZSI' },

  Bukidnon: { name: 'Bukidnon', region: 'X', id: 'BUK' },
  Camiguin: { name: 'Camiguin', region: 'X', id: 'CAM' },
  'Lanao del Norte': { name: 'Lanao del Norte', region: 'X', id: 'LAN' },
  'Misamis Occidental': { name: 'Misamis Occidental', region: 'X', id: 'MSC' },
  'Misamis Oriental': { name: 'Misamis Oriental', region: 'X', id: 'MSR' },

  'Compostela Valley': { name: 'Compostela Valley', region: 'XI', id: 'COM' },
  'Davao del Norte': { name: 'Davao del Norte', region: 'XI', id: 'DAV' },
  'Davao del Sur': { name: 'Davao del Sur', region: 'XI', id: 'DAS' },
  'Davao Occidental': { name: 'Davao Occidental', region: 'XI', id: 'DAC' },
  'Davao Oriental': { name: 'Davao Oriental', region: 'XI', id: 'DAO' },

  Cotabato: { name: 'Cotabato', region: 'XII', id: 'NCO' },
  Sarangani: { name: 'Sarangani', region: 'XII', id: 'SAR' },
  'South Cotabato': { name: 'South Cotabato', region: 'XII', id: 'SCO' },
  'Sultan Kudarat': { name: 'Sultan Kudarat', region: 'XII', id: 'SUK' },

  'Agusan del Norte': { name: 'Agusan del Norte', region: 'XIII', id: 'AGN' },
  'Agusan del Sur': { name: 'Agusan del Sur', region: 'XIII', id: 'AGS' },
  'Dinagat Islands': { name: 'Dinagat Islands', region: 'XIII', id: 'DIN' },
  'Surigao del Norte': { name: 'Surigao del Norte', region: 'XIII', id: 'SUN' },
  'Surigao del Sur': { name: 'Surigao del Sur', region: 'XIII', id: 'SUR' },

  Basilan: { name: 'Basilan', region: 'ARMM', id: 'BAS' },
  'Lanao del Sur': { name: 'Lanao del Sur', region: 'ARMM', id: 'LAS' },
  Maguindanao: { name: 'Maguindanao', region: 'ARMM', id: 'MAG' },
  Sulu: { name: 'Sulu', region: 'ARMM', id: 'SLU' },
  'Tawi-tawi': { name: 'Tawi-tawi', region: 'ARMM', id: 'TAW' },
};
