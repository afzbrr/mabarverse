export const GARTIC_WORDS: string[] = [
  // Makanan & Minuman
  'Bakso', 'Sate', 'Nasi Goreng', 'Martabak', 'Pisang', 'Semangka', 'Durian', 'Kelapa',
  'Es Krim', 'Donat', 'Pizza', 'Burger', 'Mie Ayam', 'Telur', 'Roti', 'Keju',
  'Kopi', 'Susu', 'Wortel', 'Cabai', 'Tomat', 'Nanas', 'Mangga', 'Stroberi',
  // Hewan
  'Kucing', 'Anjing', 'Gajah', 'Jerapah', 'Singa', 'Buaya', 'Ular', 'Kupu Kupu',
  'Burung', 'Bebek', 'Ayam', 'Ikan', 'Paus', 'Hiu', 'Gurita', 'Kelinci',
  'Monyet', 'Panda', 'Zebra', 'Kuda', 'Sapi', 'Kambing', 'Kura Kura', 'Katak',
  // Benda Sehari-hari
  'Payung', 'Kacamata', 'Jam Tangan', 'Sepatu', 'Topi', 'Tas', 'Buku', 'Pensil',
  'Gunting', 'Sapu', 'Ember', 'Bantal', 'Kursi', 'Meja', 'Lampu', 'Kipas Angin',
  'Telepon', 'Laptop', 'Kamera', 'Gitar', 'Drum', 'Piano', 'Cermin', 'Kunci',
  'Botol', 'Gelas', 'Piring', 'Sendok', 'Sisir', 'Sikat Gigi', 'Balon', 'Kado',
  // Kendaraan & Tempat
  'Pesawat', 'Helikopter', 'Kapal', 'Perahu', 'Kereta', 'Sepeda', 'Motor', 'Mobil',
  'Truk', 'Roket', 'Rumah', 'Sekolah', 'Masjid', 'Istana', 'Tenda', 'Jembatan',
  // Alam & Langit
  'Matahari', 'Bulan', 'Bintang', 'Pelangi', 'Awan', 'Petir', 'Hujan', 'Gunung',
  'Pohon', 'Bunga', 'Daun', 'Kaktus', 'Ombak', 'Pulau', 'Api', 'Salju',
  // Lainnya yang seru digambar
  'Robot', 'Hantu', 'Naga', 'Mahkota', 'Pedang', 'Perisai', 'Bola', 'Layang Layang',
  'Cincin', 'Koin', 'Piala', 'Bintang Laut', 'Jangkar', 'Kincir Angin', 'Mercusuar',
];

export function pickThreeWords(): string[] {
  const pool = [...GARTIC_WORDS];
  const chosen: string[] = [];
  for (let i = 0; i < 3 && pool.length > 0; i++) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    const idx = arr[0] % pool.length;
    chosen.push(pool.splice(idx, 1)[0]);
  }
  return chosen;
}

export function normalizeGuess(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
