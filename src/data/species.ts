import type { WoodSpecie } from '@/types/board';

export const DEFAULT_SPECIES: WoodSpecie[] = [
  {
    id: 'cherry',
    name: 'Cherry',
    color: '#6f0011',
    jankaHardness: 950,
    density: 35,
    pricePerBF: 7.5,
  },
  {
    id: 'ebony',
    name: 'Ebony',
    color: '#292117',
    jankaHardness: 3220,
    density: 63,
    pricePerBF: 25,
  },
  {
    id: 'jatoba',
    name: 'Jatoba',
    color: '#b56816',
    jankaHardness: 2350,
    density: 57,
    pricePerBF: 10,
  },
  {
    id: 'maple',
    name: 'Maple',
    color: '#fde96d',
    jankaHardness: 1450,
    density: 44,
    pricePerBF: 5,
  },
  {
    id: 'purpleheart',
    name: 'Purpleheart',
    color: '#af0b7b',
    jankaHardness: 2520,
    density: 56,
    pricePerBF: 12,
  },
  {
    id: 'walnut',
    name: 'Walnut',
    color: '#4b351a',
    jankaHardness: 1010,
    density: 38,
    pricePerBF: 9,
  },
];

export function getSpecieById(id: string): WoodSpecie | undefined {
  return DEFAULT_SPECIES.find(s => s.id === id);
}

export function getSpecieColor(id: string): string {
  return getSpecieById(id)?.color ?? '#cccccc';
}
