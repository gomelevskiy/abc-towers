const WEATHER = {
  mild: { icon: '🌤️', label: 'Тепло' },
  warm: { icon: '☀️', label: 'Солнечно' },
  snowy: { icon: '❄️', label: 'Идёт снег' },
  cool: { icon: '🌙', label: 'Прохладная ночь' },
  rainy: { icon: '🌧️', label: 'Моросит дождь' },
} as const;

type Weather = keyof typeof WEATHER;
type Effect = 'rainbow' | 'birds' | 'petals' | 'snow' | 'stars' | 'sparkles' | 'sun' | 'rain';

/** Порядок соответствует backgroundOf, включая четыре переставленных файла в конце карты. */
const SCENES: readonly { effect: Effect; weather: Weather }[] = [
  { effect: 'rainbow', weather: 'mild' }, // облачный замок
  { effect: 'birds', weather: 'mild' },   // яблоневый сад
  { effect: 'petals', weather: 'mild' },  // цветы
  { effect: 'snow', weather: 'snowy' },  // лёд
  { effect: 'stars', weather: 'cool' },   // ночь
  { effect: 'sparkles', weather: 'warm' }, // цветные кубики
  { effect: 'birds', weather: 'warm' },   // башни с буквами
  { effect: 'petals', weather: 'mild' },  // поляна
  { effect: 'sun', weather: 'warm' },    // золотой замок
  { effect: 'sun', weather: 'warm' },    // счёты
  { effect: 'rainbow', weather: 'mild' }, // спиральная башня
  { effect: 'sparkles', weather: 'mild' }, // подарки
  { effect: 'rain', weather: 'rainy' },   // река и мосты
];

export const districtEffect = (district: number) => SCENES[district - 1]?.effect;
export const districtWeather = (district: number) => WEATHER[SCENES[district - 1]?.weather ?? 'mild'];
