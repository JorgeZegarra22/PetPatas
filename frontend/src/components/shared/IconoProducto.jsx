import { LuPawPrint, LuBone, LuFeather, LuFish, LuCat, LuDog, LuBird, LuRabbit, LuRat, LuMilk, LuScissors, LuHeartPulse } from 'react-icons/lu';
import s from './styles/IconoProducto.module.css';

const dibujos = {
  pelota: <><circle cx="12" cy="12" r="9" fill="#e3f3b7" /><path d="M3 12a9 9 0 0 0 9-9m0 18a9 9 0 0 1 9-9" /></>,
  cuerda: <g transform="rotate(-40 12 12)">
    <path d="M2 9l3 2v2l-3 2m20-6-3 2v2l3 2M1 12h3m16 0h3" />
    <rect x="5" y="9" width="14" height="6" rx="3" fill="#ffcfad" />
    <path d="M10 9l-2 6m6-6-2 6m6-6-2 6" />
  </g>,
  correa: <><path d="M8 9C-1 4 9-1 10 5c.2 1.1-.5 2.5-2 4Zm0 0 9 9m-2-7 2-2a3 3 0 0 0-4-4l-1 1" />
    <path d="m15 18 3-3 2 2a2.1 2.1 0 0 1-3 3Z" fill="#ffb28e" /><path d="m9 13 4-4" /></>,
  cepillo: <g transform="rotate(38 12 12)">
    <rect x="6" y="2" width="12" height="12" rx="4" fill="#c4e9eb" />
    <path d="M10 14v6a2 2 0 0 0 4 0v-6M9 6h.1m2.9 0h.1m2.9 0h.1M9 10h.1m2.9 0h.1m2.9 0h.1" />
  </g>,
  cama: <><path d="M5 14V9a4 4 0 0 1 4-4h6a4 4 0 0 1 4 4v5M6 14q6-4 12 0" />
    <path d="M2 12a2.5 2.5 0 0 1 5 0v2h10v-2a2.5 2.5 0 0 1 5 0v4a3 3 0 0 1-3 3H5a3 3 0 0 1-3-3Z" fill="#ffd4cb" /></>,
  alimento: <><path d="M5 10a3 3 0 0 1 3-4 4.4 4.4 0 0 1 8 0 3 3 0 0 1 3 4" fill="#ffd799" />
    <path d="M10 8h.2M14 7h.2M5 10h14l3 9H2Z" /><path d="M9 14h6" /></>,
  plato: <><path d="M5 9h14l3 9H2Z" fill="#b7e7e2" /><ellipse cx="12" cy="9" rx="7" ry="2.7" fill="white" /><path d="M10 15h4" /></>,
};

// Las reglas específicas van antes que las categorías y especies.
const reglas = [
  [/pelota|balon|bolita/, 'pelota'],
  [/mordedor.*cuerda|cuerda|soga/, 'cuerda'],
  [/correa|arnes|collar/, 'correa'],
  [/cepillo|peine|carda/, 'cepillo'],
  [/cama|cojin|colchon/, 'cama'],
  [/comedero|bebedero|plato/, 'plato'],
  [/croqueta|alimento|pienso|crujiente|comida|snack|galleta|premio|pate/, 'alimento'],
  [/pluma|varita/, LuFeather],
  [/mordedor|hueso|juguete/, LuBone],
  [/champu|shampoo|acondicionador/, LuMilk],
  [/cortaunas|tijera|peluqueria/, LuScissors],
  [/salud|veterinari|medicina/, LuHeartPulse],
  [/gato|gatito|felino/, LuCat],
  [/perro|canino|cachorro/, LuDog],
  [/peces|pez|acuario/, LuFish],
  [/conejo/, LuRabbit],
  [/hamster/, LuRat],
  [/pajaro|aves?\b|loro/, LuBird],
];

export default function IconoProducto({ nombre = '', categoria = '' }) {
  const texto = (nombre + ' ' + categoria).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const Icono = reglas.find(([patron]) => patron.test(texto))?.[1] ?? LuPawPrint;
  return <span className={s.icono} aria-hidden="true">
    {typeof Icono === 'string'
      ? <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{dibujos[Icono]}</svg>
      : <Icono />}
  </span>;
}
