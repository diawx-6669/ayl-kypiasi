// The six clear patches in the original Blender terrain. Coordinates are in Three's Y-up world.
export const PLOTS = [
  { x: -3.2, z: 8.55, name: 'У родника', kk: 'Бұлақ басы' },
  { x: -0.6, z: 8.7, name: 'За рекой', kk: 'Арғы бет' },
  { x: 4.85, z: 7.95, name: 'У тракта', kk: 'Жол бойы' },
  { x: -7.15, z: 4.0, name: 'У остановки', kk: 'Аялдама маңы' },
  { x: -0.85, z: 3.05, name: 'На берегу', kk: 'Жағалау' },
  { x: 2.75, z: -3.48, name: 'У школы', kk: 'Мектеп маңы' },
] as const;

export const DESIGNS = {
  yurt: { name: 'Юрта', kk: 'Киіз үй', cost: 60, cases: 0 },
  cottage: { name: 'Дом', kk: 'Үй', cost: 90, cases: 0 },
  garden: { name: 'Сад', kk: 'Бақ', cost: 75, cases: 1 },
  studio: { name: 'Мастерская', kk: 'Шеберхана', cost: 120, cases: 2 },
} as const;
export type Design = keyof typeof DESIGNS;
export const KINDS = Object.keys(DESIGNS) as Design[];
export type Building = { kind: Design; turn: number; upgraded: boolean };
export type Layout = Partial<Record<number, Building>>;
export type Village = { structures: Layout; leads: string[] };
export const POIS: Record<string, string> = {
  school: 'poi_school', bridge: 'poi_bridge', spring: 'poi_spring',
  bus_stop: 'poi_bus', library: 'poi_library', akimat: 'poi_akimat',
  club: 'poi_club', shop: 'poi_shop', sports_ground: 'poi_sports',
};
