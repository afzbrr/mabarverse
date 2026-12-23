import { MonopolyCardView, MonopolyPropertyState } from '../types/game';

export type MonopolyTileType =
  | 'start'
  | 'city'
  | 'chance'
  | 'chest'
  | 'tax'
  | 'station'
  | 'utility'
  | 'jail'
  | 'free_parking'
  | 'go_to_jail';

export interface MonopolyTile {
  index: number;
  name: string;
  shortName: string;
  type: MonopolyTileType;
  group?: string;
  groupColor?: string;
  price?: number;
  houseCost?: number;
  rent?: number[]; // [base, 1h, 2h, 3h, 4h, hotel]
  taxAmount?: number;
}

export const MONOPOLY_START_CASH = 15000;
export const MONOPOLY_PASS_START = 2000;
export const MONOPOLY_JAIL_BAIL = 500;

export const MONOPOLY_TILES: MonopolyTile[] = [
  { index: 0, name: 'START', shortName: 'START', type: 'start' },
  { index: 1, name: 'Aceh', shortName: 'Aceh', type: 'city', group: 'brown', groupColor: '#854d0e', price: 600, houseCost: 500, rent: [40, 200, 500, 1200, 2000, 2800] },
  { index: 2, name: 'Dana Umum', shortName: 'Dana', type: 'chest' },
  { index: 3, name: 'Medan', shortName: 'Medan', type: 'city', group: 'brown', groupColor: '#854d0e', price: 700, houseCost: 500, rent: [60, 260, 650, 1500, 2400, 3200] },
  { index: 4, name: 'Pajak Penghasilan', shortName: 'Pajak', type: 'tax', taxAmount: 1500 },
  { index: 5, name: 'Stasiun Gambir', shortName: 'Gambir', type: 'station', price: 2000, rent: [300, 600, 1200, 2400] },
  { index: 6, name: 'Padang', shortName: 'Padang', type: 'city', group: 'sky', groupColor: '#38bdf8', price: 1000, houseCost: 500, rent: [80, 320, 900, 1900, 2800, 3800] },
  { index: 7, name: 'Kesempatan', shortName: 'Chance', type: 'chance' },
  { index: 8, name: 'Palembang', shortName: 'Plbng', type: 'city', group: 'sky', groupColor: '#38bdf8', price: 1000, houseCost: 500, rent: [80, 320, 900, 1900, 2800, 3800] },
  { index: 9, name: 'Lampung', shortName: 'Lampung', type: 'city', group: 'sky', groupColor: '#38bdf8', price: 1200, houseCost: 500, rent: [100, 400, 1000, 2200, 3200, 4200] },

  { index: 10, name: 'Penjara', shortName: 'Penjara', type: 'jail' },
  { index: 11, name: 'Bogor', shortName: 'Bogor', type: 'city', group: 'pink', groupColor: '#ec4899', price: 1400, houseCost: 1000, rent: [120, 500, 1400, 2800, 4000, 5200] },
  { index: 12, name: 'PLN', shortName: 'PLN', type: 'utility', price: 1500, rent: [400, 1000] },
  { index: 13, name: 'Bekasi', shortName: 'Bekasi', type: 'city', group: 'pink', groupColor: '#ec4899', price: 1400, houseCost: 1000, rent: [120, 500, 1400, 2800, 4000, 5200] },
  { index: 14, name: 'Depok', shortName: 'Depok', type: 'city', group: 'pink', groupColor: '#ec4899', price: 1600, houseCost: 1000, rent: [140, 600, 1600, 3200, 4500, 5800] },
  { index: 15, name: 'Stasiun Bandung', shortName: 'Bdg St', type: 'station', price: 2000, rent: [300, 600, 1200, 2400] },
  { index: 16, name: 'Bandung', shortName: 'Bandung', type: 'city', group: 'orange', groupColor: '#f97316', price: 1800, houseCost: 1000, rent: [160, 700, 1800, 3600, 5000, 6500] },
  { index: 17, name: 'Dana Umum', shortName: 'Dana', type: 'chest' },
  { index: 18, name: 'Cirebon', shortName: 'Cirebon', type: 'city', group: 'orange', groupColor: '#f97316', price: 1800, houseCost: 1000, rent: [160, 700, 1800, 3600, 5000, 6500] },
  { index: 19, name: 'Semarang', shortName: 'Smrng', type: 'city', group: 'orange', groupColor: '#f97316', price: 2000, houseCost: 1000, rent: [180, 800, 2000, 4000, 5500, 7000] },

  { index: 20, name: 'Parkir Bebas', shortName: 'Parkir', type: 'free_parking' },
  { index: 21, name: 'Solo', shortName: 'Solo', type: 'city', group: 'red', groupColor: '#ef4444', price: 2200, houseCost: 1500, rent: [200, 900, 2300, 4500, 6200, 7800] },
  { index: 22, name: 'Kesempatan', shortName: 'Chance', type: 'chance' },
  { index: 23, name: 'Yogyakarta', shortName: 'Jogja', type: 'city', group: 'red', groupColor: '#ef4444', price: 2200, houseCost: 1500, rent: [200, 900, 2300, 4500, 6200, 7800] },
  { index: 24, name: 'Malang', shortName: 'Malang', type: 'city', group: 'red', groupColor: '#ef4444', price: 2400, houseCost: 1500, rent: [220, 1000, 2600, 5000, 6800, 8500] },
  { index: 25, name: 'Stasiun Tugu', shortName: 'Tugu St', type: 'station', price: 2000, rent: [300, 600, 1200, 2400] },
  { index: 26, name: 'Surabaya', shortName: 'Sby', type: 'city', group: 'yellow', groupColor: '#eab308', price: 2600, houseCost: 1500, rent: [240, 1100, 2800, 5400, 7200, 9200] },
  { index: 27, name: 'Denpasar', shortName: 'Bali', type: 'city', group: 'yellow', groupColor: '#eab308', price: 2600, houseCost: 1500, rent: [240, 1100, 2800, 5400, 7200, 9200] },
  { index: 28, name: 'PDAM', shortName: 'PDAM', type: 'utility', price: 1500, rent: [400, 1000] },
  { index: 29, name: 'Mataram', shortName: 'Mataram', type: 'city', group: 'yellow', groupColor: '#eab308', price: 2800, houseCost: 1500, rent: [260, 1200, 3000, 5800, 7600, 9600] },

  { index: 30, name: 'Masuk Penjara', shortName: 'Masuk!', type: 'go_to_jail' },
  { index: 31, name: 'Makassar', shortName: 'Mksr', type: 'city', group: 'green', groupColor: '#22c55e', price: 3000, houseCost: 2000, rent: [300, 1300, 3400, 6500, 8500, 10800] },
  { index: 32, name: 'Manado', shortName: 'Manado', type: 'city', group: 'green', groupColor: '#22c55e', price: 3000, houseCost: 2000, rent: [300, 1300, 3400, 6500, 8500, 10800] },
  { index: 33, name: 'Dana Umum', shortName: 'Dana', type: 'chest' },
  { index: 34, name: 'Balikpapan', shortName: 'Bpn', type: 'city', group: 'green', groupColor: '#22c55e', price: 3200, houseCost: 2000, rent: [320, 1500, 3800, 7000, 9200, 11500] },
  { index: 35, name: 'Stasiun Gubeng', shortName: 'Gubeng', type: 'station', price: 2000, rent: [300, 600, 1200, 2400] },
  { index: 36, name: 'Kesempatan', shortName: 'Chance', type: 'chance' },
  { index: 37, name: 'IKN Nusantara', shortName: 'IKN', type: 'city', group: 'blue', groupColor: '#2563eb', price: 3500, houseCost: 2000, rent: [400, 1800, 4500, 8000, 10500, 13000] },
  { index: 38, name: 'Pajak Mewah', shortName: 'Pajak', type: 'tax', taxAmount: 1000 },
  { index: 39, name: 'Jakarta', shortName: 'Jakarta', type: 'city', group: 'blue', groupColor: '#2563eb', price: 4000, houseCost: 2000, rent: [500, 2000, 5000, 9500, 12000, 15000] },
];

export const COLOR_GROUP_TILES: Record<string, number[]> = {
  brown: [1, 3],
  sky: [6, 8, 9],
  pink: [11, 13, 14],
  orange: [16, 18, 19],
  red: [21, 23, 24],
  yellow: [26, 27, 29],
  green: [31, 32, 34],
  blue: [37, 39],
};

export const CHANCE_CARDS: MonopolyCardView[] = [
  { kind: 'kesempatan', title: 'Maju ke START!', description: 'Langsung maju ke petak START dan terima 2.000.', effect: 'move', targetTile: 0 },
  { kind: 'kesempatan', title: 'Liburan ke Jakarta', description: 'Maju ke kota Jakarta.', effect: 'move', targetTile: 39 },
  { kind: 'kesempatan', title: 'Roadtrip Bandung', description: 'Maju ke kota Bandung.', effect: 'move', targetTile: 16 },
  { kind: 'kesempatan', title: 'Bonus Proyek!', description: 'Kamu terima bonus 1.500 dari bank.', effect: 'gain', amount: 1500 },
  { kind: 'kesempatan', title: 'Kena Tilang', description: 'Bayar denda lalu lintas 600 ke bank.', effect: 'pay', amount: 600 },
  { kind: 'kesempatan', title: 'Masuk Penjara!', description: 'Langsung masuk penjara tanpa lewat START.', effect: 'jail' },
  { kind: 'kesempatan', title: 'Bebas Penjara', description: 'Simpan kartu ini untuk keluar penjara gratis.', effect: 'jail_free' },
];

export const CHEST_CARDS: MonopolyCardView[] = [
  { kind: 'dana_umum', title: 'Dividen Saham', description: 'Terima keuntungan investasi 1.200.', effect: 'gain', amount: 1200 },
  { kind: 'dana_umum', title: 'Hadiah Ulang Tahun', description: 'Dapat kado tunai 800 dari bank.', effect: 'gain', amount: 800 },
  { kind: 'dana_umum', title: 'Biaya Rumah Sakit', description: 'Bayar biaya berobat 900.', effect: 'pay', amount: 900 },
  { kind: 'dana_umum', title: 'THR Cair!', description: 'Yeay! Terima THR 2.000.', effect: 'gain', amount: 2000 },
  { kind: 'dana_umum', title: 'Renovasi Rumah', description: 'Bayar perawatan properti 700.', effect: 'pay', amount: 700 },
  { kind: 'dana_umum', title: 'Bebas Penjara', description: 'Kartu sakti keluar penjara gratis.', effect: 'jail_free' },
  { kind: 'dana_umum', title: 'Masuk Penjara!', description: 'Ups! Kamu harus masuk penjara.', effect: 'jail' },
];

export function hasFullColorGroup(
  ownerId: string,
  group: string,
  properties: Record<string, MonopolyPropertyState>
): boolean {
  const tiles = COLOR_GROUP_TILES[group];
  if (!tiles) return false;
  return tiles.every((t) => properties[String(t)]?.ownerId === ownerId);
}

export function calculateTileRent(
  tile: MonopolyTile,
  properties: Record<string, MonopolyPropertyState>
): number {
  const prop = properties[String(tile.index)];
  if (!prop || !tile.rent) return 0;

  if (tile.type === 'station') {
    const ownedCount = [5, 15, 25, 35].filter(
      (idx) => properties[String(idx)]?.ownerId === prop.ownerId
    ).length;
    return tile.rent[Math.max(0, Math.min(3, ownedCount - 1))] ?? 300;
  }

  if (tile.type === 'utility') {
    const ownedCount = [12, 28].filter(
      (idx) => properties[String(idx)]?.ownerId === prop.ownerId
    ).length;
    return ownedCount >= 2 ? 1000 : 400;
  }

  if (tile.type === 'city' && tile.group) {
    if (prop.houses > 0) {
      return tile.rent[Math.min(5, prop.houses)] ?? tile.rent[0];
    }
    const monopoly = hasFullColorGroup(prop.ownerId, tile.group, properties);
    return monopoly ? tile.rent[0] * 2 : tile.rent[0];
  }

  return 0;
}

/** Returns grid { row, col } on an 11x11 perimeter Monopoly board (0..10) */
export function getMonopolyGridPos(tileIndex: number): { row: number; col: number } {
  const idx = ((tileIndex % 40) + 40) % 40;
  if (idx <= 10) return { row: 10, col: 10 - idx }; // bottom right -> left
  if (idx <= 20) return { row: 20 - idx, col: 0 }; // left bottom -> top
  if (idx <= 30) return { row: 0, col: idx - 20 }; // top left -> right
  return { row: idx - 30, col: 10 }; // right top -> bottom
}
