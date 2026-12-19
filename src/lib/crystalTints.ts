export type CrystalTint = 'rose' | 'pearl' | 'champagne';

export const CRYSTAL_TINT_CONFIG: Record<
  CrystalTint,
  {
    label: string;
    swatch: string;
    outerColor: string;
    attenuation: string;
    emissive: string;
    coreColor: string;
    lightColor: string;
  }
> = {
  rose: {
    label: 'Rose Quartz',
    swatch: '#F48FB1',
    outerColor: '#ffe4ef',
    attenuation: '#e95c94',
    emissive: '#e86f9c',
    coreColor: '#ffd1e5',
    lightColor: '#ff9ec2',
  },
  pearl: {
    label: 'Blush Pearl',
    swatch: '#F9ECEF',
    outerColor: '#fff8fb',
    attenuation: '#e6b8cb',
    emissive: '#f4b5cd',
    coreColor: '#fff1f6',
    lightColor: '#ffe6f0',
  },
  champagne: {
    label: 'Champagne Gold',
    swatch: '#E0BA80',
    outerColor: '#fff4df',
    attenuation: '#d9a45c',
    emissive: '#e0aa64',
    coreColor: '#ffe9c6',
    lightColor: '#ffdca8',
  },
};
