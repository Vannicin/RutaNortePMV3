/** Compara la ruta principal con la alternativa usando el retraso estimado. */
export function compararRutas(tramo, retrasoMin) {
  const principal = {
    km: tramo.rutaPrincipal.km,
    minutos: tramo.rutaPrincipal.minutos,
    retrasoMin: Number(retrasoMin)
  };
  const alternativa = { ...tramo.rutaAlternativa };

  return {
    principal,
    alternativa,
    recomendada: alternativa.minutos < principal.minutos + principal.retrasoMin
  };
}
