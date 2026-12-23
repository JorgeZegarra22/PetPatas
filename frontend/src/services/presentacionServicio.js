import { LuBath, LuPawPrint, LuScissors, LuStethoscope } from 'react-icons/lu';
import corte from '../assets/servicio-corte.webp';
import cepillado from '../assets/servicio-cepillado.webp';
import consulta from '../assets/servicio-consulta.webp';
const ilustraciones = [
  [/corte/i, corte, LuScissors, '#ffded0', 'corte'],
  [/consulta|desparasitación/i, consulta, LuStethoscope, '#e8e4ff', 'consulta'],
  [/baño|cepillado/i, cepillado, LuBath, '#ccf2e7', 'cepillado'],
];

export function presentacionServicio(servicio) {
  const { nombre, descripcion } = servicio;
  const [, ilustracion, icono, fondo, tipo] = ilustraciones.find(([tipo]) => tipo.test(nombre))
    ?? [null, servicio.imagenAntes, LuPawPrint, '#ffebcf'];
  const foto = servicio.imagenDespues && !servicio.imagenDespues.startsWith('https://images.unsplash.com/')
    ? servicio.imagenDespues : ilustracion || servicio.imagenDespues;
  const precio = descripcion?.match(/S\/\s*\d+(?:[.,]\d{1,2})?/i)?.[0];
  const duracion = descripcion?.match(/\d+\s*min\b/i)?.[0];
  return { foto, icono, fondo, precio, duracion, tipo };
}
