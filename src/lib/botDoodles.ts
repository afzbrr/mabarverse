export interface DoodleStroke {
  color: string;
  size: number;
  points: number[]; // flat normalized [x0, y0, x1, y1, ...] in 0..1 range
}

function circlePoints(cx: number, cy: number, rx: number, ry = rx, steps = 20): number[] {
  const pts: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    pts.push(
      Number(Math.max(0.03, Math.min(0.97, cx + Math.cos(a) * rx)).toFixed(3)),
      Number(Math.max(0.03, Math.min(0.97, cy + Math.sin(a) * ry)).toFixed(3))
    );
  }
  return pts;
}

function poly(...coords: Array<[number, number]>): number[] {
  const out: number[] = [];
  for (const [x, y] of coords) {
    out.push(Number(x.toFixed(3)), Number(y.toFixed(3)));
  }
  return out;
}

function starPoints(cx: number, cy: number, rOuter: number, rInner: number, spikes = 5): number[] {
  const pts: number[] = [];
  for (let i = 0; i <= spikes * 2; i++) {
    const r = i % 2 === 0 ? rOuter : rInner;
    const a = -Math.PI / 2 + (i * Math.PI) / spikes;
    pts.push(Number((cx + Math.cos(a) * r).toFixed(3)), Number((cy + Math.sin(a) * r).toFixed(3)));
  }
  return pts;
}

const DOODLE_LIBRARY: Record<string, () => DoodleStroke[]> = {
  matahari: () => {
    const rays: DoodleStroke[] = [];
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      rays.push({
        color: '#f59e0b',
        size: 6,
        points: poly(
          [0.5 + Math.cos(a) * 0.22, 0.5 + Math.sin(a) * 0.22],
          [0.5 + Math.cos(a) * 0.36, 0.5 + Math.sin(a) * 0.36]
        ),
      });
    }
    return [{ color: '#facc15', size: 8, points: circlePoints(0.5, 0.5, 0.17) }, ...rays];
  },
  bulan: () => [
    {
      color: '#eab308',
      size: 8,
      points: poly(
        [0.58, 0.18],
        [0.42, 0.24],
        [0.32, 0.38],
        [0.32, 0.58],
        [0.42, 0.74],
        [0.60, 0.80],
        [0.52, 0.70],
        [0.48, 0.50],
        [0.52, 0.32],
        [0.58, 0.18]
      ),
    },
    { color: '#38bdf8', size: 5, points: starPoints(0.72, 0.32, 0.08, 0.035) },
  ],
  bintang: () => [{ color: '#facc15', size: 8, points: starPoints(0.5, 0.5, 0.34, 0.14) }],
  rumah: () => [
    { color: '#ef4444', size: 7, points: poly([0.2, 0.48], [0.5, 0.18], [0.8, 0.48], [0.2, 0.48]) },
    { color: '#1e293b', size: 6, points: poly([0.26, 0.48], [0.26, 0.82], [0.74, 0.82], [0.74, 0.48]) },
    { color: '#92400e', size: 6, points: poly([0.44, 0.82], [0.44, 0.60], [0.56, 0.60], [0.56, 0.82]) },
    { color: '#38bdf8', size: 5, points: poly([0.32, 0.56], [0.4, 0.56], [0.4, 0.65], [0.32, 0.65], [0.32, 0.56]) },
  ],
  kucing: () => [
    { color: '#f97316', size: 7, points: circlePoints(0.5, 0.54, 0.24, 0.22) },
    { color: '#f97316', size: 7, points: poly([0.30, 0.40], [0.26, 0.20], [0.43, 0.34]) },
    { color: '#f97316', size: 7, points: poly([0.70, 0.40], [0.74, 0.20], [0.57, 0.34]) },
    { color: '#0f172a', size: 6, points: circlePoints(0.41, 0.50, 0.025) },
    { color: '#0f172a', size: 6, points: circlePoints(0.59, 0.50, 0.025) },
    { color: '#ec4899', size: 5, points: poly([0.47, 0.58], [0.5, 0.62], [0.53, 0.58]) },
    { color: '#1e293b', size: 4, points: poly([0.28, 0.57], [0.16, 0.54]) },
    { color: '#1e293b', size: 4, points: poly([0.28, 0.62], [0.16, 0.64]) },
    { color: '#1e293b', size: 4, points: poly([0.72, 0.57], [0.84, 0.54]) },
    { color: '#1e293b', size: 4, points: poly([0.72, 0.62], [0.84, 0.64]) },
  ],
  ikan: () => [
    { color: '#0ea5e9', size: 7, points: circlePoints(0.45, 0.5, 0.24, 0.14) },
    { color: '#0284c7', size: 7, points: poly([0.67, 0.5], [0.84, 0.34], [0.84, 0.66], [0.67, 0.5]) },
    { color: '#0f172a', size: 6, points: circlePoints(0.32, 0.47, 0.025) },
    { color: '#38bdf8', size: 5, points: poly([0.45, 0.36], [0.52, 0.26], [0.56, 0.37]) },
  ],
  pohon: () => [
    { color: '#78350f', size: 9, points: poly([0.46, 0.85], [0.46, 0.52], [0.54, 0.52], [0.54, 0.85]) },
    { color: '#16a34a', size: 8, points: circlePoints(0.5, 0.36, 0.21, 0.18) },
    { color: '#22c55e', size: 7, points: circlePoints(0.36, 0.44, 0.13) },
    { color: '#22c55e', size: 7, points: circlePoints(0.64, 0.44, 0.13) },
  ],
  bunga: () => [
    { color: '#16a34a', size: 7, points: poly([0.5, 0.52], [0.5, 0.86]) },
    { color: '#16a34a', size: 6, points: poly([0.5, 0.72], [0.36, 0.64], [0.42, 0.74], [0.5, 0.72]) },
    { color: '#ec4899', size: 7, points: circlePoints(0.5, 0.27, 0.09) },
    { color: '#ec4899', size: 7, points: circlePoints(0.62, 0.38, 0.09) },
    { color: '#ec4899', size: 7, points: circlePoints(0.38, 0.38, 0.09) },
    { color: '#ec4899', size: 7, points: circlePoints(0.56, 0.50, 0.09) },
    { color: '#ec4899', size: 7, points: circlePoints(0.44, 0.50, 0.09) },
    { color: '#facc15', size: 8, points: circlePoints(0.5, 0.40, 0.07) },
  ],
  mobil: () => [
    { color: '#ef4444', size: 7, points: poly([0.16, 0.66], [0.16, 0.50], [0.30, 0.50], [0.38, 0.34], [0.66, 0.34], [0.74, 0.50], [0.86, 0.52], [0.86, 0.66], [0.16, 0.66]) },
    { color: '#0f172a', size: 8, points: circlePoints(0.32, 0.68, 0.08) },
    { color: '#0f172a', size: 8, points: circlePoints(0.70, 0.68, 0.08) },
    { color: '#38bdf8', size: 5, points: poly([0.36, 0.48], [0.41, 0.38], [0.62, 0.38], [0.67, 0.48]) },
  ],
  roket: () => [
    { color: '#1e293b', size: 7, points: poly([0.5, 0.14], [0.62, 0.36], [0.62, 0.68], [0.38, 0.68], [0.38, 0.36], [0.5, 0.14]) },
    { color: '#ef4444', size: 6, points: poly([0.38, 0.54], [0.26, 0.72], [0.38, 0.68]) },
    { color: '#ef4444', size: 6, points: poly([0.62, 0.54], [0.74, 0.72], [0.62, 0.68]) },
    { color: '#38bdf8', size: 6, points: circlePoints(0.5, 0.43, 0.06) },
    { color: '#f97316', size: 7, points: poly([0.42, 0.70], [0.5, 0.88], [0.58, 0.70]) },
  ],
  gunung: () => [
    { color: '#475569', size: 7, points: poly([0.12, 0.78], [0.38, 0.28], [0.60, 0.78]) },
    { color: '#334155', size: 7, points: poly([0.42, 0.78], [0.66, 0.36], [0.88, 0.78]) },
    { color: '#16a34a', size: 6, points: poly([0.08, 0.78], [0.92, 0.78]) },
    { color: '#facc15', size: 7, points: circlePoints(0.76, 0.22, 0.08) },
  ],
  awan: () => [
    { color: '#0ea5e9', size: 7, points: poly([0.22, 0.60], [0.78, 0.60]) },
    { color: '#0ea5e9', size: 7, points: circlePoints(0.32, 0.50, 0.12) },
    { color: '#0ea5e9', size: 7, points: circlePoints(0.50, 0.40, 0.15) },
    { color: '#0ea5e9', size: 7, points: circlePoints(0.68, 0.50, 0.11) },
  ],
  hujan: () => [
    ...DOODLE_LIBRARY.awan(),
    { color: '#3b82f6', size: 5, points: poly([0.32, 0.68], [0.28, 0.80]) },
    { color: '#3b82f6', size: 5, points: poly([0.48, 0.68], [0.44, 0.82]) },
    { color: '#3b82f6', size: 5, points: poly([0.64, 0.68], [0.60, 0.80]) },
  ],
  petir: () => [
    { color: '#eab308', size: 9, points: poly([0.58, 0.14], [0.36, 0.52], [0.52, 0.52], [0.42, 0.86], [0.68, 0.44], [0.50, 0.44], [0.58, 0.14]) },
  ],
  payung: () => [
    { color: '#ec4899', size: 7, points: poly([0.18, 0.48], [0.28, 0.28], [0.50, 0.22], [0.72, 0.28], [0.82, 0.48], [0.18, 0.48]) },
    { color: '#1e293b', size: 6, points: poly([0.50, 0.48], [0.50, 0.80], [0.42, 0.84], [0.36, 0.78]) },
  ],
  balon: () => [
    { color: '#ec4899', size: 7, points: circlePoints(0.5, 0.36, 0.18, 0.22) },
    { color: '#1e293b', size: 4, points: poly([0.5, 0.58], [0.46, 0.70], [0.54, 0.78], [0.5, 0.88]) },
  ],
  donat: () => [
    { color: '#d97706', size: 10, points: circlePoints(0.5, 0.5, 0.26) },
    { color: '#ec4899', size: 7, points: circlePoints(0.5, 0.5, 0.22) },
    { color: '#0f172a', size: 6, points: circlePoints(0.5, 0.5, 0.09) },
  ],
  pizza: () => [
    { color: '#eab308', size: 8, points: poly([0.5, 0.18], [0.22, 0.80], [0.78, 0.80], [0.5, 0.18]) },
    { color: '#ef4444', size: 7, points: circlePoints(0.45, 0.56, 0.04) },
    { color: '#ef4444', size: 7, points: circlePoints(0.57, 0.64, 0.04) },
    { color: '#ef4444', size: 7, points: circlePoints(0.50, 0.40, 0.035) },
  ],
  kacamata: () => [
    { color: '#1e293b', size: 7, points: circlePoints(0.32, 0.52, 0.14) },
    { color: '#1e293b', size: 7, points: circlePoints(0.68, 0.52, 0.14) },
    { color: '#1e293b', size: 6, points: poly([0.46, 0.52], [0.54, 0.52]) },
    { color: '#1e293b', size: 6, points: poly([0.18, 0.48], [0.10, 0.44]) },
    { color: '#1e293b', size: 6, points: poly([0.82, 0.48], [0.90, 0.44]) },
  ],
  bola: () => [
    { color: '#1e293b', size: 7, points: circlePoints(0.5, 0.5, 0.28) },
    { color: '#1e293b', size: 6, points: starPoints(0.5, 0.5, 0.12, 0.09, 5) },
    { color: '#1e293b', size: 4, points: poly([0.5, 0.38], [0.5, 0.22]) },
    { color: '#1e293b', size: 4, points: poly([0.39, 0.55], [0.24, 0.60]) },
    { color: '#1e293b', size: 4, points: poly([0.61, 0.55], [0.76, 0.60]) },
  ],
  mahkota: () => [
    { color: '#eab308', size: 8, points: poly([0.18, 0.72], [0.16, 0.34], [0.36, 0.52], [0.50, 0.26], [0.64, 0.52], [0.84, 0.34], [0.82, 0.72], [0.18, 0.72]) },
    { color: '#ec4899', size: 7, points: circlePoints(0.50, 0.60, 0.04) },
  ],
  robot: () => [
    { color: '#64748b', size: 7, points: poly([0.30, 0.28], [0.70, 0.28], [0.70, 0.62], [0.30, 0.62], [0.30, 0.28]) },
    { color: '#0ea5e9', size: 6, points: circlePoints(0.41, 0.43, 0.04) },
    { color: '#0ea5e9', size: 6, points: circlePoints(0.59, 0.43, 0.04) },
    { color: '#1e293b', size: 5, points: poly([0.40, 0.54], [0.60, 0.54]) },
    { color: '#ef4444', size: 6, points: poly([0.5, 0.28], [0.5, 0.14]) },
    { color: '#ef4444', size: 7, points: circlePoints(0.5, 0.12, 0.03) },
    { color: '#64748b', size: 7, points: poly([0.34, 0.62], [0.34, 0.84], [0.66, 0.84], [0.66, 0.62]) },
  ],
  hantu: () => [
    { color: '#334155', size: 7, points: poly([0.30, 0.80], [0.30, 0.40], [0.38, 0.24], [0.50, 0.20], [0.62, 0.24], [0.70, 0.40], [0.70, 0.80], [0.60, 0.72], [0.50, 0.80], [0.40, 0.72], [0.30, 0.80]) },
    { color: '#0f172a', size: 7, points: circlePoints(0.42, 0.44, 0.035) },
    { color: '#0f172a', size: 7, points: circlePoints(0.58, 0.44, 0.035) },
    { color: '#0f172a', size: 5, points: circlePoints(0.50, 0.57, 0.045, 0.055) },
  ],
  gelas: () => [
    { color: '#0ea5e9', size: 7, points: poly([0.30, 0.24], [0.36, 0.80], [0.64, 0.80], [0.70, 0.24], [0.30, 0.24]) },
    { color: '#38bdf8', size: 6, points: poly([0.34, 0.48], [0.66, 0.48]) },
  ],
  buku: () => [
    { color: '#2563eb', size: 7, points: poly([0.16, 0.28], [0.50, 0.34], [0.84, 0.28], [0.84, 0.76], [0.50, 0.82], [0.16, 0.76], [0.16, 0.28]) },
    { color: '#1e293b', size: 6, points: poly([0.50, 0.34], [0.50, 0.82]) },
    { color: '#94a3b8', size: 4, points: poly([0.24, 0.46], [0.42, 0.48]) },
    { color: '#94a3b8', size: 4, points: poly([0.58, 0.48], [0.76, 0.46]) },
  ],
  api: () => [
    { color: '#ef4444', size: 8, points: poly([0.5, 0.16], [0.32, 0.48], [0.34, 0.72], [0.5, 0.84], [0.66, 0.72], [0.68, 0.48], [0.5, 0.16]) },
    { color: '#facc15', size: 7, points: poly([0.5, 0.38], [0.41, 0.60], [0.5, 0.74], [0.59, 0.60], [0.5, 0.38]) },
  ],
  pelangi: () => [
    { color: '#ef4444', size: 8, points: poly([0.14, 0.72], [0.24, 0.40], [0.50, 0.26], [0.76, 0.40], [0.86, 0.72]) },
    { color: '#facc15', size: 8, points: poly([0.22, 0.72], [0.30, 0.46], [0.50, 0.35], [0.70, 0.46], [0.78, 0.72]) },
    { color: '#22c55e', size: 8, points: poly([0.30, 0.72], [0.36, 0.52], [0.50, 0.44], [0.64, 0.52], [0.70, 0.72]) },
    { color: '#3b82f6', size: 8, points: poly([0.38, 0.72], [0.42, 0.58], [0.50, 0.53], [0.58, 0.58], [0.62, 0.72]) },
  ],
  pedang: () => [
    { color: '#64748b', size: 8, points: poly([0.5, 0.14], [0.5, 0.68]) },
    { color: '#eab308', size: 8, points: poly([0.32, 0.64], [0.68, 0.64]) },
    { color: '#78350f', size: 9, points: poly([0.5, 0.64], [0.5, 0.86]) },
  ],
  telur: () => [{ color: '#f59e0b', size: 8, points: circlePoints(0.5, 0.52, 0.20, 0.28) }],
  koin: () => [
    { color: '#eab308', size: 9, points: circlePoints(0.5, 0.5, 0.26) },
    { color: '#ca8a04', size: 6, points: poly([0.5, 0.36], [0.44, 0.44], [0.56, 0.56], [0.5, 0.64]) },
  ],
  lampu: () => [
    { color: '#facc15', size: 8, points: circlePoints(0.5, 0.38, 0.18) },
    { color: '#64748b', size: 7, points: poly([0.42, 0.56], [0.42, 0.76], [0.58, 0.76], [0.58, 0.56]) },
    { color: '#64748b', size: 6, points: poly([0.44, 0.82], [0.56, 0.82]) },
  ],
};

// Build fallback doodle strokes tailored to word length/first letter cue if not in template dict
export function getBotDoodleForWord(word: string): DoodleStroke[] {
  const key = word.toLowerCase().trim();
  if (DOODLE_LIBRARY[key]) {
    return DOODLE_LIBRARY[key]();
  }
  // Fuzzy keyword matching for composite Indonesian words
  for (const [tplKey, fn] of Object.entries(DOODLE_LIBRARY)) {
    if (key.includes(tplKey)) return fn();
  }
  if (key.includes('es ') || key.includes('salju')) {
    return [
      { color: '#38bdf8', size: 7, points: poly([0.5, 0.18], [0.5, 0.82]) },
      { color: '#38bdf8', size: 7, points: poly([0.2, 0.5], [0.8, 0.5]) },
      { color: '#38bdf8', size: 6, points: poly([0.28, 0.28], [0.72, 0.72]) },
      { color: '#38bdf8', size: 6, points: poly([0.72, 0.28], [0.28, 0.72]) },
    ];
  }
  if (key.includes('kupu') || key.includes('burung') || key.includes('pesawat') || key.includes('heli')) {
    return [
      { color: '#8b5cf6', size: 7, points: poly([0.5, 0.24], [0.5, 0.76]) },
      { color: '#ec4899', size: 7, points: circlePoints(0.32, 0.44, 0.16, 0.18) },
      { color: '#ec4899', size: 7, points: circlePoints(0.68, 0.44, 0.16, 0.18) },
    ];
  }
  // Playful abstract clue sketch + big question mark
  return [
    { color: '#6366f1', size: 7, points: circlePoints(0.5, 0.5, 0.24) },
    { color: '#ec4899', size: 7, points: poly([0.42, 0.36], [0.50, 0.30], [0.58, 0.38], [0.54, 0.48], [0.50, 0.54], [0.50, 0.60]) },
    { color: '#ec4899', size: 8, points: circlePoints(0.50, 0.68, 0.025) },
  ];
}
