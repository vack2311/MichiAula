import {
  KittenAccessories,
  KittenAvatarId,
  KittenExtraId,
  KittenGlassesId,
  KittenHatId,
} from '../types';

export interface KittenMeta {
  id: KittenAvatarId;
  label: string;
  src: string;
  bgTint: string;
}

export interface MonthlyKittenTheme {
  month: number; // 1..12
  avatar: KittenAvatarId;
  name: string;
  phrase: string;
  seasonTag: string;
  tint: string;
  accessories: KittenAccessories;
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
  {
    id: 'siamese',
    label: 'Siamés dulce',
    src: '/src/assets/images/kitten_siamese_avatar_1797969342659.jpg',
    bgTint: '#FAF5EE',
  },
  {
    id: 'tuxedo',
    label: 'Esmoquin',
    src: '/src/assets/images/kitten_tuxedo_avatar_1797969344210.jpg',
    bgTint: '#F1F5F4',
  },
  {
    id: 'cream',
    label: 'Crema atigrado',
    src: '/src/assets/images/kitten_cream_avatar_1797969342526.jpg',
    bgTint: '#FCF5EE',
  },
  {
    id: 'blue',
    label: 'Azul británico',
    src: '/src/assets/images/kitten_blue_avatar_1797969343556.jpg',
    bgTint: '#F4F2F9',
  },
  {
    id: 'ragdoll',
    label: 'Ragdoll cascabel',
    src: '/src/assets/images/kitten_ragdoll_avatar_1797969353289.jpg',
    bgTint: '#F3F6FA',
  },
  {
    id: 'cinnamon',
    label: 'Canelita',
    src: '/src/assets/images/kitten_cinnamon_avatar_1797969353567.jpg',
    bgTint: '#F9F4EE',
  },
  {
    id: 'spotted',
    label: 'Caramelito moteado',
    src: '/src/assets/images/kitten_spotted_avatar_1797969354565.jpg',
    bgTint: '#F3F7F2',
  },
];

export const KITTEN_MAP: Record<KittenAvatarId, KittenMeta> = KITTEN_AVATARS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<KittenAvatarId, KittenMeta>
);

export const GLASSES_OPTIONS: Array<{ id: KittenGlassesId; label: string }> = [
  { id: 'none', label: 'Sin lentes' },
  { id: 'round', label: 'Redondos' },
  { id: 'square', label: 'Cuadrados' },
  { id: 'heart', label: 'Corazón' },
  { id: 'sun', label: 'De sol' },
];

export const HAT_OPTIONS: Array<{ id: KittenHatId; label: string }> = [
  { id: 'none', label: 'Sin gorro' },
  { id: 'beanie', label: 'Gorrito' },
  { id: 'beret', label: 'Boina' },
  { id: 'straw', label: 'Sombrero' },
  { id: 'cap', label: 'Gorra' },
  { id: 'party', label: 'Fiesta' },
  { id: 'crown', label: 'Corona' },
  { id: 'grad', label: 'Birrete' },
];

export const EXTRA_OPTIONS: Array<{ id: KittenExtraId; label: string }> = [
  { id: 'none', label: 'Ninguno' },
  { id: 'bow', label: 'Moñito' },
  { id: 'flower', label: 'Flor' },
  { id: 'scarf', label: 'Bufanda' },
  { id: 'bowtie', label: 'Corbatín' },
];

/**
 * 12 completely unique monthly kitten characters for the Calendario view.
 */
export const MONTHLY_KITTENS: MonthlyKittenTheme[] = [
  {
    month: 1,
    avatar: 'ragdoll',
    name: 'Michi Copito',
    phrase: 'Nuevos comienzos, sueños y cuadernos listos',
    seasonTag: 'Enero · Año nuevo',
    tint: '#EEF3F9',
    accessories: { hat: 'beanie', extra: 'scarf' },
  },
  {
    month: 2,
    avatar: 'calico',
    name: 'Michi Corazón',
    phrase: 'Amistad, abrazos y cariño en cada ronda',
    seasonTag: 'Febrero · Amistad',
    tint: '#FBECEF',
    accessories: { glasses: 'heart', extra: 'bow' },
  },
  {
    month: 3,
    avatar: 'spotted',
    name: 'Michi Primavera',
    phrase: 'Flores de colores y crayones para imaginar',
    seasonTag: 'Marzo · Flores',
    tint: '#EEF5ED',
    accessories: { extra: 'flower', hat: 'straw' },
  },
  {
    month: 4,
    avatar: 'blue',
    name: 'Michi Nube',
    phrase: 'Cuentos calientitos y risas bajo la lluvia',
    seasonTag: 'Abril · Cuentos',
    tint: '#F0EEF8',
    accessories: { glasses: 'round', extra: 'bowtie' },
  },
  {
    month: 5,
    avatar: 'cinnamon',
    name: 'Michi Florecita',
    phrase: 'Celebrando a mamá y a las familias del aula',
    seasonTag: 'Mayo · Familia',
    tint: '#F8EFE8',
    accessories: { extra: 'flower', hat: 'beret' },
  },
  {
    month: 6,
    avatar: 'ginger',
    name: 'Michi Solecito',
    phrase: 'Días alegres de música, patio y juegos',
    seasonTag: 'Junio · Sol',
    tint: '#FCF4E2',
    accessories: { glasses: 'sun', hat: 'straw' },
  },
  {
    month: 7,
    avatar: 'siamese',
    name: 'Michi Verano',
    phrase: 'Aventuras creativas y pintura al aire libre',
    seasonTag: 'Julio · Juegos',
    tint: '#F7F0E6',
    accessories: { glasses: 'sun', hat: 'cap' },
  },
  {
    month: 8,
    avatar: 'white',
    name: 'Michi Mochila',
    phrase: '¡De vuelta a aprender con mucha emoción!',
    seasonTag: 'Agosto · Clases',
    tint: '#F5F2EC',
    accessories: { hat: 'cap', extra: 'bowtie' },
  },
  {
    month: 9,
    avatar: 'cream',
    name: 'Michi Otoño',
    phrase: 'Hojitas doradas, lecturas y lindas tareas',
    seasonTag: 'Septiembre · Lectura',
    tint: '#FAF0E4',
    accessories: { glasses: 'round', hat: 'beret' },
  },
  {
    month: 10,
    avatar: 'black',
    name: 'Michi Calabaza',
    phrase: 'Mes de disfraces, colores y sorpresas',
    seasonTag: 'Octubre · Magia',
    tint: '#F1EFF4',
    accessories: { hat: 'party', extra: 'bow' },
  },
  {
    month: 11,
    avatar: 'grey',
    name: 'Michi Gratitud',
    phrase: 'Compartiendo logros y pequeñas victorias',
    seasonTag: 'Noviembre · Logros',
    tint: '#ECF2EE',
    accessories: { glasses: 'square', extra: 'scarf' },
  },
  {
    month: 12,
    avatar: 'tuxedo',
    name: 'Michi Estrella',
    phrase: 'Fiestas, villancicos y un hermoso cierre de año',
    seasonTag: 'Diciembre · Fiesta',
    tint: '#EDF3F2',
    accessories: { hat: 'crown', extra: 'bowtie' },
  },
];

export function getMonthlyKitten(monthNum: number): MonthlyKittenTheme {
  const idx = ((monthNum - 1) % 12 + 12) % 12;
  return MONTHLY_KITTENS[idx];
}

export function pickKittenAvatar(index: number): KittenAvatarId {
  return KITTEN_AVATARS[Math.abs(index) % KITTEN_AVATARS.length].id;
}
