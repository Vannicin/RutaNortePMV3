import { compararRutas as compararRutasDelDominio } from '../domain/services/compararRutas.js';

export function crearCompararRutasUseCase(evaluarRiesgoTramo) {
  return async (tramo) => {
    const riesgo = await evaluarRiesgoTramo(tramo);
    return compararRutasDelDominio(tramo, riesgo.retrasoMin);
  };
}
