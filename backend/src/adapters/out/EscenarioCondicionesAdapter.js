import { DatosFuenteError } from './OpenMeteoClimaAdapter.js';

export const ESCENARIOS = Object.freeze(['real', 'alto', 'medio', 'bajo', 'sin_datos']);

const CLIMA_ESCENARIOS = Object.freeze({
  alto: Object.freeze({ lluviaMmH: 6, vientoKmH: 35 }),
  medio: Object.freeze({ lluviaMmH: 2, vientoKmH: 20 }),
  bajo: Object.freeze({ lluviaMmH: 0, vientoKmH: 8 })
});

const INCIDENTES_ESCENARIOS = Object.freeze({
  alto: Object.freeze({ derrumbeNivel: 2, congestion: 40 }),
  medio: Object.freeze({ derrumbeNivel: 0, congestion: 55 }),
  bajo: Object.freeze({ derrumbeNivel: 0, congestion: 20 })
});

/** Decorador que inyecta escenarios reproducibles sin contaminar el dominio. */
export class EscenarioClimaAdapter {
  constructor(adaptadorReal, escenario = 'real') {
    this.adaptadorReal = adaptadorReal;
    this.escenario = escenario;
  }

  async obtener(coordenadas) {
    if (this.escenario === 'sin_datos') {
      throw new DatosFuenteError('El escenario simula una caída de la fuente de clima');
    }
    if (this.escenario === 'real') return this.adaptadorReal.obtener(coordenadas);
    return { ...CLIMA_ESCENARIOS[this.escenario] };
  }
}

export class EscenarioIncidentesAdapter {
  constructor(adaptadorReal, escenario = 'real') {
    this.adaptadorReal = adaptadorReal;
    this.escenario = escenario;
  }

  async obtener(tramo) {
    if (this.escenario === 'sin_datos') {
      throw new DatosFuenteError('El escenario simula una caída de la fuente de incidentes');
    }
    if (this.escenario === 'real') return this.adaptadorReal.obtener(tramo);
    return { ...INCIDENTES_ESCENARIOS[this.escenario] };
  }
}

export function validarEscenario(escenario) {
  return ESCENARIOS.includes(escenario);
}
