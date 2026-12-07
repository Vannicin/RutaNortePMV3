const URL_OPEN_METEO = 'https://api.open-meteo.com/v1/forecast';
const TIEMPO_ESPERA_MS = 5000;

/** Error común para que la capa REST pueda informar que no hay datos verificables. */
export class DatosFuenteError extends Error {
  constructor(mensaje, opciones = {}) {
    super(mensaje, opciones);
    this.name = 'DatosFuenteError';
  }
}

/** Adaptador de clima para Open-Meteo. Se consulta solo en ejecución real. */
export class OpenMeteoClimaAdapter {
  constructor({ fetchImpl = globalThis.fetch, timeoutMs = TIEMPO_ESPERA_MS } = {}) {
    this.fetchImpl = fetchImpl;
    this.timeoutMs = timeoutMs;
  }

  async obtener(coordenadas) {
    if (typeof this.fetchImpl !== 'function') {
      throw new DatosFuenteError('La plataforma no dispone de fetch para consultar el clima');
    }

    const extremos = [coordenadas?.inicio, coordenadas?.fin];
    if (extremos.some((coordenada) => !coordenada)) {
      throw new DatosFuenteError('El tramo no tiene coordenadas de clima válidas');
    }

    try {
      const respuestas = await Promise.all(extremos.map((coordenada) => this.consultar(coordenada)));
      return {
        lluviaMmH: Math.max(...respuestas.map((actual) => Number(actual.precipitation ?? 0))),
        vientoKmH: Math.max(...respuestas.map((actual) => Number(actual.wind_speed_10m ?? 0)))
      };
    } catch (error) {
      if (error instanceof DatosFuenteError) throw error;
      throw new DatosFuenteError('No se pudo consultar Open-Meteo', { cause: error });
    }
  }

  async consultar(coordenada) {
    const latitud = coordenada.latitud ?? coordenada.latitude ?? coordenada.lat;
    const longitud = coordenada.longitud ?? coordenada.longitude ?? coordenada.lon;
    if (!Number.isFinite(Number(latitud)) || !Number.isFinite(Number(longitud))) {
      throw new DatosFuenteError('Coordenadas inválidas para consultar Open-Meteo');
    }

    const url = new URL(URL_OPEN_METEO);
    url.searchParams.set('latitude', String(latitud));
    url.searchParams.set('longitude', String(longitud));
    url.searchParams.set('current', 'precipitation,wind_speed_10m');
    url.searchParams.set('timezone', 'UTC');

    const controller = new AbortController();
    const temporizador = setTimeout(() => controller.abort(), this.timeoutMs);
    try {
      const respuesta = await this.fetchImpl(url, { signal: controller.signal });
      if (respuesta.ok === false) {
        throw new DatosFuenteError(`Open-Meteo respondió con HTTP ${respuesta.status}`);
      }
      const cuerpo = await respuesta.json();
      if (!cuerpo?.current) throw new DatosFuenteError('Open-Meteo no devolvió condiciones actuales');
      return cuerpo.current;
    } finally {
      clearTimeout(temporizador);
    }
  }
}
