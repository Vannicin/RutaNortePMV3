import { obtenerTramo } from './tramos.js';

const SIN_RESULTADOS = 'No encontramos opciones con ese presupuesto';

function similitudCoseno(preferencias, etiquetas, vocabulario) {
  const preferenciasSet = new Set(preferencias);
  const etiquetasSet = new Set(etiquetas);
  const vectorPreferencias = vocabulario.map((etiqueta) => preferenciasSet.has(etiqueta) ? 1 : 0);
  const vectorPlato = vocabulario.map((etiqueta) => etiquetasSet.has(etiqueta) ? 1 : 0);
  const producto = vectorPreferencias.reduce((total, valor, indice) => total + valor * vectorPlato[indice], 0);
  const normaPreferencias = Math.sqrt(vectorPreferencias.reduce((total, valor) => total + valor ** 2, 0));
  const normaPlato = Math.sqrt(vectorPlato.reduce((total, valor) => total + valor ** 2, 0));
  return normaPreferencias && normaPlato ? producto / (normaPreferencias * normaPlato) : 0;
}

export function recomendarPlatos({ tramo: nombreTramo, presupuestoPorPlato, preferencias = [] }, platos) {
  const tramo = obtenerTramo(nombreTramo);
  if (!tramo) throw new Error('Tramo no válido');

  const presupuesto = Number(presupuestoPorPlato);
  if (!Number.isFinite(presupuesto) || presupuesto < 0) {
    throw new Error('presupuestoPorPlato debe ser un número no negativo');
  }

  const preferenciasNormalizadas = preferencias.map((preferencia) => String(preferencia).trim().toLowerCase());
  const vocabulario = [...new Set(platos.flatMap((plato) => plato.etiquetas))].sort();
  const zonas = new Set(tramo.zonas);

  const opciones = platos
    .filter((plato) => zonas.has(plato.zona) && plato.precio <= presupuesto)
    .map((plato) => {
      const coincidentes = plato.etiquetas.filter((etiqueta) => preferenciasNormalizadas.includes(etiqueta));
      const similitud = similitudCoseno(preferenciasNormalizadas, plato.etiquetas, vocabulario);
      const puntaje = 0.7 * similitud + 0.3 * (1 - plato.precio / presupuesto);
      return {
        ...plato,
        puntaje,
        motivo: coincidentes.length
          ? `Coincide con: ${coincidentes.join(', ')}`
          : 'Opción destacada de la zona'
      };
    })
    .sort((a, b) => b.puntaje - a.puntaje || a.precio - b.precio)
    .slice(0, 3)
    .map(({ puntaje, etiquetas, ...opcion }) => ({ ...opcion, etiquetas, puntaje: Number(puntaje.toFixed(6)) }));

  return opciones.length
    ? { opciones }
    : { opciones: [], mensaje: SIN_RESULTADOS };
}

export { SIN_RESULTADOS };
