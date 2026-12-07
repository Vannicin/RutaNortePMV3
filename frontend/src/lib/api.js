async function request(endpoint, options = {}) {
  const response = await fetch(endpoint, {
    headers: { 'Content-Type': 'application/json', ...options.headers },
    ...options
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.mensaje || 'No pudimos completar la solicitud. Inténtalo nuevamente.');
  }
  return data;
}

export const api = {
  obtenerTramos: () => request('/api/tramos'),
  obtenerPreferencias: () => request('/api/preferencias'),
  calcularPresupuesto: (datos) => request('/api/presupuesto', {
    method: 'POST',
    body: JSON.stringify(datos)
  }),
  recomendarPlatos: (datos) => request('/api/recomendaciones', {
    method: 'POST',
    body: JSON.stringify(datos)
  }),
  guardarItinerario: (itinerario) => request('/api/itinerarios', {
    method: 'POST',
    body: JSON.stringify(itinerario)
  }),
  obtenerItinerario: (id) => request(`/api/itinerarios/${encodeURIComponent(id)}`),
  obtenerRiesgoCopiloto: (tramo, escenario = 'real') => request(`/api/copiloto/riesgo?tramo=${encodeURIComponent(tramo)}&escenario=${encodeURIComponent(escenario)}`),
  obtenerAlternativaCopiloto: (tramo, escenario = 'real') => request(`/api/copiloto/alternativa?tramo=${encodeURIComponent(tramo)}&escenario=${encodeURIComponent(escenario)}`)
};
