/**
 * Entidad de dominio. No conoce Express, CSV ni PostgreSQL.
 */
export function crearPlato({ plato, lugar, zona, precio, etiquetas }) {
  const precioNumerico = Number(precio);
  const etiquetasNormalizadas = [...new Set(
    etiquetas.map((etiqueta) => etiqueta.trim().toLowerCase()).filter(Boolean)
  )];

  if (precioNumerico <= 20 && !etiquetasNormalizadas.includes('economico')) {
    etiquetasNormalizadas.push('economico');
  }

  return Object.freeze({
    plato: String(plato).trim(),
    lugar: String(lugar).trim(),
    zona: String(zona).trim(),
    precio: precioNumerico,
    etiquetas: Object.freeze(etiquetasNormalizadas)
  });
}
