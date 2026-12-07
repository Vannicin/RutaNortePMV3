import { evaluarRiesgo } from '../domain/services/modeloRiesgo.js';

/** Orquesta puertos de clima e incidentes y entrega el resultado al dominio. */
export function crearEvaluarRiesgoTramoUseCase(climaPort, incidentesPort) {
  const puertos = incidentesPort
    ? { climaPort, incidentesPort }
    : climaPort;
  const clima = puertos.climaPort || puertos.condicionesClima;
  const incidentes = puertos.incidentesPort || puertos.incidentes;

  return async (tramo) => {
    const [condicionesClima, condicionesIncidentes] = await Promise.all([
      clima.obtener(tramo.coordenadas),
      incidentes.obtener(tramo)
    ]);
    return evaluarRiesgo(tramo, { ...condicionesClima, ...condicionesIncidentes });
  };
}
