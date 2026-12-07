import modeloInicial from '../modelo_riesgo.json' with { type: 'json' };

const NIVELES = Object.freeze({ bajo: 'bajo', medio: 'medio', alto: 'alto' });

/** Calcula la sigmoide usada por la regresión logística. */
export function sigmoide(valor) {
  return 1 / (1 + Math.exp(-valor));
}

/** Convierte las condiciones observadas en una probabilidad explicable. */
export function calcularProbabilidadRiesgo(entradas, coeficientes = modeloInicial) {
  const lluviaMmH = Number(entradas.lluviaMmH ?? 0);
  const vientoKmH = Number(entradas.vientoKmH ?? 0);
  const congestion = Number(entradas.congestion ?? 0);
  const derrumbeNivel = Number(entradas.derrumbeNivel ?? 0);
  const lineal = coeficientes.intercepto
    + coeficientes.lluvia * lluviaMmH
    + coeficientes.viento * vientoKmH
    + coeficientes.congestion * (congestion / 100)
    + coeficientes.derrumbe * derrumbeNivel;

  return sigmoide(lineal);
}

export function nivelClima({ lluviaMmH, vientoKmH }) {
  if (Number(lluviaMmH) >= 4 || Number(vientoKmH) >= 50) return NIVELES.alto;
  if (Number(lluviaMmH) >= 1 || Number(vientoKmH) >= 30) return NIVELES.medio;
  return NIVELES.bajo;
}

export function nivelDerrumbe(derrumbeNivel) {
  if (Number(derrumbeNivel) >= 2) return NIVELES.alto;
  if (Number(derrumbeNivel) === 1) return NIVELES.medio;
  return NIVELES.bajo;
}

export function nivelTrafico(congestion) {
  if (Number(congestion) >= 70) return NIVELES.alto;
  if (Number(congestion) >= 40) return NIVELES.medio;
  return NIVELES.bajo;
}

export function nivelRiesgo(probabilidad) {
  if (probabilidad < 0.33) return NIVELES.bajo;
  if (probabilidad < 0.66) return NIVELES.medio;
  return NIVELES.alto;
}

export function calcularCausa({ clima, derrumbe, trafico, riesgo }) {
  if (derrumbe === NIVELES.alto && clima === NIVELES.alto) {
    return 'Derrumbe reportado y lluvia fuerte en el tramo';
  }
  if (derrumbe === NIVELES.alto) return 'Derrumbe reportado en el tramo';
  if (clima === NIVELES.alto) return 'Lluvia fuerte en el tramo';
  if (trafico === NIVELES.alto) return 'Congestión fuerte en el tramo';
  if (riesgo === NIVELES.medio) return 'Condiciones variables en el tramo';
  return null;
}

export function calcularRetrasoMinutos(probabilidad, nivel, minutosRutaPrincipal) {
  if (nivel === NIVELES.bajo) return 0;
  return Math.round(probabilidad * Number(minutosRutaPrincipal) * 0.5);
}

/** Evalúa riesgo, explicación y retraso sin depender de adaptadores externos. */
export function evaluarRiesgo(tramo, condiciones) {
  const clima = nivelClima(condiciones);
  const derrumbe = nivelDerrumbe(condiciones.derrumbeNivel);
  const trafico = nivelTrafico(condiciones.congestion);
  const probabilidad = calcularProbabilidadRiesgo(condiciones);
  const nivel = nivelRiesgo(probabilidad);
  const riesgo = { nivel, probabilidad };

  return {
    riesgo,
    causa: calcularCausa({ clima, derrumbe, trafico, riesgo: nivel }),
    retrasoMin: calcularRetrasoMinutos(probabilidad, nivel, tramo.rutaPrincipal.minutos),
    variables: {
      clima: { nivel: clima },
      derrumbe: { nivel: derrumbe },
      trafico: { nivel: trafico }
    }
  };
}

export { modeloInicial };
