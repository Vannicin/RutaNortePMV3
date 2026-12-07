import { obtenerTramo } from './tramos.js';

export function calcularPresupuesto({
  tramo: nombreTramo,
  transporte,
  personas,
  dias,
  atractivos,
  presupuestoPorPlato
}) {
  const tramo = obtenerTramo(nombreTramo);
  if (!tramo) throw new Error('Tramo no válido');
  if (!['bus', 'auto propio'].includes(transporte)) {
    throw new Error('Transporte no válido');
  }

  const valores = { personas, dias, atractivos, presupuestoPorPlato };
  for (const [campo, valor] of Object.entries(valores)) {
    if (!Number.isFinite(Number(valor)) || Number(valor) < 0) {
      throw new Error(`${campo} debe ser un número no negativo`);
    }
  }

  const personasNumero = Number(personas);
  const transporteCosto = transporte === 'bus'
    ? tramo.tarifaBus * personasNumero
    : tramo.km * 0.8;
  const entradas = Number(atractivos) * 15 * personasNumero;
  const alimentacion = personasNumero * Number(dias) * 2 * Number(presupuestoPorPlato);
  const total = transporteCosto + entradas + alimentacion;

  return {
    tramo: nombreTramo,
    transporte,
    transporteCosto,
    entradas,
    alimentacion,
    total
  };
}
