import { UnoCard, UnoColor, UnoValue } from '../types/game';

export const UNO_COLORS: Array<Exclude<UnoColor, 'wild'>> = ['red', 'yellow', 'green', 'blue'];

export const UNO_COLOR_META: Record<
  Exclude<UnoColor, 'wild'>,
  { name: string; bg: string; dark: string; glow: string; light: string }
> = {
  red: { name: 'Merah', bg: '#ef4444', dark: '#991b1b', glow: '#f87171', light: '#fecaca' },
  yellow: { name: 'Kuning', bg: '#eab308', dark: '#854d0e', glow: '#fde047', light: '#fef08a' },
  green: { name: 'Hijau', bg: '#22c55e', dark: '#14532d', glow: '#4ade80', light: '#bbf7d0' },
  blue: { name: 'Biru', bg: '#3b82f6', dark: '#1e3a8a', glow: '#60a5fa', light: '#bfdbfe' },
};

export function createUnoDeck(): UnoCard[] {
  const deck: UnoCard[] = [];
  let seq = 0;

  for (const color of UNO_COLORS) {
    deck.push({ id: `u_${seq++}_${color}_0`, color, value: '0' });
    const doubles: UnoValue[] = [
      '1', '2', '3', '4', '5', '6', '7', '8', '9',
      'skip', 'reverse', 'draw2',
    ];
    for (const val of doubles) {
      deck.push({ id: `u_${seq++}_${color}_${val}`, color, value: val });
      deck.push({ id: `u_${seq++}_${color}_${val}`, color, value: val });
    }
  }
  for (let i = 0; i < 4; i++) {
    deck.push({ id: `u_${seq++}_wild`, color: 'wild', value: 'wild' });
    deck.push({ id: `u_${seq++}_wild4`, color: 'wild', value: 'wild4' });
  }
  return shuffleCards(deck);
}

export function shuffleCards<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const arr = new Uint32Array(1);
    crypto.getRandomValues(arr);
    const j = arr[0] % (i + 1);
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function canPlayUnoCard(
  card: UnoCard,
  topCard: UnoCard,
  activeColor: Exclude<UnoColor, 'wild'>
): boolean {
  if (card.color === 'wild') return true;
  if (card.color === activeColor) return true;
  if (card.value === topCard.value) return true;
  return false;
}

export function nextTurnIndex(
  current: number,
  length: number,
  direction: 1 | -1,
  steps = 1
): number {
  let idx = current;
  for (let i = 0; i < steps; i++) {
    idx = (idx + direction + length) % length;
  }
  return idx;
}

export function drawFromPiles(
  drawPile: UnoCard[],
  discardPile: UnoCard[],
  count: number
): { drawn: UnoCard[]; drawPile: UnoCard[]; discardPile: UnoCard[] } {
  let draw = [...drawPile];
  let discard = [...discardPile];
  const drawn: UnoCard[] = [];

  for (let i = 0; i < count; i++) {
    if (draw.length === 0) {
      if (discard.length <= 1) break;
      const top = discard[discard.length - 1];
      draw = shuffleCards(discard.slice(0, -1));
      discard = [top];
    }
    const card = draw.pop();
    if (card) drawn.push(card);
  }
  return { drawn, drawPile: draw, discardPile: discard };
}

export function formatUnoCardLabel(card: UnoCard): string {
  switch (card.value) {
    case 'skip':
      return 'Skip';
    case 'reverse':
      return 'Reverse';
    case 'draw2':
      return '+2';
    case 'wild':
      return 'Wild';
    case 'wild4':
      return '+4';
    default:
      return card.value;
  }
}
