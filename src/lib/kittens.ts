import { KittenAvatarId } from '../types';

export interface KittenMeta {
  id: KittenAvatarId;
  label: string;
  src: string;
  bgTint: string;
}

export const MICHIAULA_LOGO = '/src/assets/images/michiau_logo_backpack_1797968657142.jpg';

export const KITTEN_HERO_BANNER = '/src/assets/images/kitten_hero_banner_1797967468324.jpg';

export const KITTEN_AVATARS: KittenMeta[] = [
  {
    id: 'white',
    label: 'Blanco con lentes',
    src: '/src/assets/images/kitten_white_avatar_1797967469530.jpg',
    bgTint: '#FAF8F5',
  },
  {
    id: 'calico',
    label: 'Calicó con crayón',
    src: '/src/assets/images/kitten_calico_avatar_1797967468849.jpg',
    bgTint: '#FDF4F6',
  },
  {
    id: 'ginger',
    label: 'Naranja atigrado',
    src: '/src/assets/images/kitten_ginger_avatar_1797967470897.jpg',
    bgTint: '#FDF8EE',
  },
  {
    id: 'black',
    label: 'Negrito con lazo',
    src: '/src/assets/images/kitten_black_avatar_1797967469731.jpg',
    bgTint: '#F2F1F4',
  },
  {
    id: 'grey',
    label: 'Gris con cuaderno',
    src: '/src/assets/images/kitten_grey_avatar_1797967470813.jpg',
    bgTint: '#F2F6F3',
  },
];

export const KITTEN_MAP: Record<KittenAvatarId, KittenMeta> = KITTEN_AVATARS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<KittenAvatarId, KittenMeta>
);

export function pickKittenAvatar(index: number): KittenAvatarId {
  return KITTEN_AVATARS[Math.abs(index) % KITTEN_AVATARS.length].id;
}
