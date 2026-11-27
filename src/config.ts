import { AIEngineId } from './types/studio';

export const BRAND_CONFIG = {
  names: {
    ar: 'نور كات ستوديو',
    en: 'NoorCut Studio',
    pt: 'NoorCut Studio',
    fr: 'NoorCut Studio',
  },
  shortName: 'NoorCut',
  domain: 'noorcut.studio',
  colors: {
    accent: '#0D9488',
    primary: '#1E293B',
    surface: '#FFFFFF',
  },
  defaultLanguage: 'ar' as const,
  defaultEngine: 'birefnet' as AIEngineId,
  maxBatchFiles: 60,
  monetization: {
    enabled: true,
    // Replace with your real Google AdSense publisher ID (e.g. 'ca-pub-xxxxxxxxxxxxxxxx')
    adSenseClientId: '',
    slots: {
      topBanner: '1111111111',
      bottomBanner: '2222222222',
    },
  },
};
