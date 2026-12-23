import { Gender } from '../types/game';

export type MaleHairStyle =
  | 'spiky'
  | 'swept'
  | 'curly'
  | 'fluffy'
  | 'undercut'
  | 'messy'
  | 'slick'
  | 'bobboy';

export type FemaleHairStyle =
  | 'long'
  | 'bob'
  | 'twintails'
  | 'bun'
  | 'ponytail'
  | 'wavy'
  | 'hime'
  | 'doublebun';

export type EyeStyle = 'normal' | 'wink' | 'happy' | 'star' | 'cool' | 'sparkle';
export type MouthStyle = 'smile' | 'grin' | 'cat' | 'open' | 'smirk' | 'shy';

export type AvatarAccessory =
  | 'none'
  | 'cap'
  | 'beanie'
  | 'headphones'
  | 'glasses'
  | 'sunglasses'
  | 'headband'
  | 'visor'
  | 'bandana'
  | 'catEars'
  | 'bow'
  | 'flower'
  | 'starClip'
  | 'bunnyEars'
  | 'sparkleRibbon'
  | 'beret';

export interface AvatarPreset {
  id: string;
  gender: Gender;
  label: string;
  skin: string;
  skinShadow: string;
  cheek: string;
  hairColor: string;
  hairHighlight: string;
  hairStyle: MaleHairStyle | FemaleHairStyle;
  outfitColor: string;
  outfitAccent: string;
  outfitStyle: 'hoodie' | 'jacket' | 'tee' | 'sweater';
  eyeStyle: EyeStyle;
  mouthStyle: MouthStyle;
  accessory: AvatarAccessory;
  accessoryColor: string;
  accessoryAccent: string;
}

export const MALE_AVATARS: AvatarPreset[] = [
  {
    id: 'm1',
    gender: 'male',
    label: 'Raka',
    skin: '#ffe0c7',
    skinShadow: '#f0b892',
    cheek: '#fb7185',
    hairColor: '#1e1b4b',
    hairHighlight: '#4f46e5',
    hairStyle: 'spiky',
    outfitColor: '#0ea5e9',
    outfitAccent: '#e0f2fe',
    outfitStyle: 'hoodie',
    eyeStyle: 'normal',
    mouthStyle: 'grin',
    accessory: 'headphones',
    accessoryColor: '#f43f5e',
    accessoryAccent: '#fda4af',
  },
  {
    id: 'm2',
    gender: 'male',
    label: 'Dito',
    skin: '#f3c6a5',
    skinShadow: '#d99e76',
    cheek: '#f97316',
    hairColor: '#3b1d0f',
    hairHighlight: '#92400e',
    hairStyle: 'swept',
    outfitColor: '#f97316',
    outfitAccent: '#ffedd5',
    outfitStyle: 'jacket',
    eyeStyle: 'cool',
    mouthStyle: 'smirk',
    accessory: 'sunglasses',
    accessoryColor: '#0f172a',
    accessoryAccent: '#38bdf8',
  },
  {
    id: 'm3',
    gender: 'male',
    label: 'Kiki',
    skin: '#ffe5d0',
    skinShadow: '#eec0a0',
    cheek: '#fb7185',
    hairColor: '#312e81',
    hairHighlight: '#818cf8',
    hairStyle: 'fluffy',
    outfitColor: '#8b5cf6',
    outfitAccent: '#fde047',
    outfitStyle: 'sweater',
    eyeStyle: 'star',
    mouthStyle: 'open',
    accessory: 'cap',
    accessoryColor: '#ec4899',
    accessoryAccent: '#fef08a',
  },
  {
    id: 'm4',
    gender: 'male',
    label: 'Zaki',
    skin: '#d99c72',
    skinShadow: '#b3744d',
    cheek: '#e11d48',
    hairColor: '#18181b',
    hairHighlight: '#52525b',
    hairStyle: 'curly',
    outfitColor: '#10b981',
    outfitAccent: '#d1fae5',
    outfitStyle: 'hoodie',
    eyeStyle: 'wink',
    mouthStyle: 'grin',
    accessory: 'headband',
    accessoryColor: '#facc15',
    accessoryAccent: '#ffffff',
  },
  {
    id: 'm5',
    gender: 'male',
    label: 'Bimo',
    skin: '#f9d4b4',
    skinShadow: '#dda882',
    cheek: '#fb7185',
    hairColor: '#5c2d16',
    hairHighlight: '#c2692e',
    hairStyle: 'messy',
    outfitColor: '#f43f5e',
    outfitAccent: '#ffe4e6',
    outfitStyle: 'tee',
    eyeStyle: 'normal',
    mouthStyle: 'smile',
    accessory: 'glasses',
    accessoryColor: '#1e1b4b',
    accessoryAccent: '#bae6fd',
  },
  {
    id: 'm6',
    gender: 'male',
    label: 'Leo',
    skin: '#ffe2cb',
    skinShadow: '#eabb96',
    cheek: '#f472b6',
    hairColor: '#d97706',
    hairHighlight: '#fde68a',
    hairStyle: 'undercut',
    outfitColor: '#3b82f6',
    outfitAccent: '#fef08a',
    outfitStyle: 'jacket',
    eyeStyle: 'happy',
    mouthStyle: 'open',
    accessory: 'beanie',
    accessoryColor: '#7c3aed',
    accessoryAccent: '#c4b5fd',
  },
  {
    id: 'm7',
    gender: 'male',
    label: 'Aji',
    skin: '#c6865c',
    skinShadow: '#9e623d',
    cheek: '#f43f5e',
    hairColor: '#1f2937',
    hairHighlight: '#6b7280',
    hairStyle: 'slick',
    outfitColor: '#eab308',
    outfitAccent: '#fef9c3',
    outfitStyle: 'hoodie',
    eyeStyle: 'wink',
    mouthStyle: 'smirk',
    accessory: 'visor',
    accessoryColor: '#06b6d4',
    accessoryAccent: '#a5f3fc',
  },
  {
    id: 'm8',
    gender: 'male',
    label: 'Tama',
    skin: '#f6d1b6',
    skinShadow: '#dbab8a',
    cheek: '#fb7185',
    hairColor: '#0f766e',
    hairHighlight: '#2dd4bf',
    hairStyle: 'bobboy',
    outfitColor: '#6366f1',
    outfitAccent: '#e0e7ff',
    outfitStyle: 'sweater',
    eyeStyle: 'sparkle',
    mouthStyle: 'cat',
    accessory: 'bandana',
    accessoryColor: '#ef4444',
    accessoryAccent: '#ffffff',
  },
];

export const FEMALE_AVATARS: AvatarPreset[] = [
  {
    id: 'f1',
    gender: 'female',
    label: 'Salsa',
    skin: '#ffe5d4',
    skinShadow: '#f0c0a2',
    cheek: '#fb7185',
    hairColor: '#3b0764',
    hairHighlight: '#a855f7',
    hairStyle: 'long',
    outfitColor: '#ec4899',
    outfitAccent: '#fce7f3',
    outfitStyle: 'sweater',
    eyeStyle: 'sparkle',
    mouthStyle: 'smile',
    accessory: 'catEars',
    accessoryColor: '#ec4899',
    accessoryAccent: '#fde68a',
  },
  {
    id: 'f2',
    gender: 'female',
    label: 'Nia',
    skin: '#f5ccb0',
    skinShadow: '#dca380',
    cheek: '#fb7185',
    hairColor: '#451a03',
    hairHighlight: '#b45309',
    hairStyle: 'bob',
    outfitColor: '#06b6d4',
    outfitAccent: '#cffafe',
    outfitStyle: 'hoodie',
    eyeStyle: 'wink',
    mouthStyle: 'grin',
    accessory: 'headphones',
    accessoryColor: '#a855f7',
    accessoryAccent: '#f5d0fe',
  },
  {
    id: 'f3',
    gender: 'female',
    label: 'Caca',
    skin: '#ffe6d8',
    skinShadow: '#eec2a7',
    cheek: '#f472b6',
    hairColor: '#9d174d',
    hairHighlight: '#f472b6',
    hairStyle: 'twintails',
    outfitColor: '#8b5cf6',
    outfitAccent: '#ede9fe',
    outfitStyle: 'tee',
    eyeStyle: 'star',
    mouthStyle: 'open',
    accessory: 'bow',
    accessoryColor: '#facc15',
    accessoryAccent: '#fef9c3',
  },
  {
    id: 'f4',
    gender: 'female',
    label: 'Mila',
    skin: '#e0a984',
    skinShadow: '#bc7f5c',
    cheek: '#fb7185',
    hairColor: '#18181b',
    hairHighlight: '#52525b',
    hairStyle: 'ponytail',
    outfitColor: '#10b981',
    outfitAccent: '#d1fae5',
    outfitStyle: 'jacket',
    eyeStyle: 'happy',
    mouthStyle: 'smile',
    accessory: 'flower',
    accessoryColor: '#f472b6',
    accessoryAccent: '#fde047',
  },
  {
    id: 'f5',
    gender: 'female',
    label: 'Vivi',
    skin: '#ffe0cc',
    skinShadow: '#edb998',
    cheek: '#fb7185',
    hairColor: '#b45309',
    hairHighlight: '#fcd34d',
    hairStyle: 'wavy',
    outfitColor: '#f59e0b',
    outfitAccent: '#fef3c7',
    outfitStyle: 'sweater',
    eyeStyle: 'normal',
    mouthStyle: 'shy',
    accessory: 'glasses',
    accessoryColor: '#ec4899',
    accessoryAccent: '#fbcfe8',
  },
  {
    id: 'f6',
    gender: 'female',
    label: 'Kyla',
    skin: '#f9d7bf',
    skinShadow: '#dfa986',
    cheek: '#f472b6',
    hairColor: '#1e3a8a',
    hairHighlight: '#38bdf8',
    hairStyle: 'hime',
    outfitColor: '#3b82f6',
    outfitAccent: '#dbeafe',
    outfitStyle: 'hoodie',
    eyeStyle: 'cool',
    mouthStyle: 'smirk',
    accessory: 'starClip',
    accessoryColor: '#fde047',
    accessoryAccent: '#ffffff',
  },
  {
    id: 'f7',
    gender: 'female',
    label: 'Lulu',
    skin: '#ffeadc',
    skinShadow: '#efc5aa',
    cheek: '#fb7185',
    hairColor: '#be185d',
    hairHighlight: '#f9a8d4',
    hairStyle: 'doublebun',
    outfitColor: '#f43f5e',
    outfitAccent: '#ffe4e6',
    outfitStyle: 'tee',
    eyeStyle: 'sparkle',
    mouthStyle: 'cat',
    accessory: 'bunnyEars',
    accessoryColor: '#f9a8d4',
    accessoryAccent: '#fef08a',
  },
  {
    id: 'f8',
    gender: 'female',
    label: 'Riri',
    skin: '#d2966f',
    skinShadow: '#a86e4a',
    cheek: '#fb7185',
    hairColor: '#4c1d95',
    hairHighlight: '#c084fc',
    hairStyle: 'bun',
    outfitColor: '#f97316',
    outfitAccent: '#ffedd5',
    outfitStyle: 'jacket',
    eyeStyle: 'wink',
    mouthStyle: 'smile',
    accessory: 'beret',
    accessoryColor: '#ec4899',
    accessoryAccent: '#fde047',
  },
];

export const ALL_AVATARS: AvatarPreset[] = [...MALE_AVATARS, ...FEMALE_AVATARS];

export function getAvatarsByGender(gender: Gender): AvatarPreset[] {
  return gender === 'female' ? FEMALE_AVATARS : MALE_AVATARS;
}

export function getDefaultAvatarId(gender: Gender): string {
  return gender === 'female' ? 'f1' : 'm1';
}

export function getAvatarPreset(avatarId: string | undefined | null, gender: Gender): AvatarPreset {
  if (avatarId) {
    const found = ALL_AVATARS.find((a) => a.id === avatarId);
    if (found) return found;
  }
  return gender === 'female' ? FEMALE_AVATARS[0] : MALE_AVATARS[0];
}
