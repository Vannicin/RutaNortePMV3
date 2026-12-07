import { obtenerTramo } from '../domain/services/tramos.js';

export function crearGuardarItinerarioUseCase(itinerarioRepository) {
  return async (itinerario) => {
    const itinerarioValidado = validarItinerario(itinerario);
    return itinerarioRepository.guardar(itinerarioValidado);
  };
}

function validarItinerario(itinerario) {
  if (!itinerario || typeof itinerario !== 'object') {
    throw errorDeValidacion('El itinerario debe ser un objeto válido');
  }

  const personas = Number(itinerario.personas);
  const dias = Number(itinerario.dias);
  if (!Number.isInteger(personas) || personas < 1) {
    throw errorDeValidacion('personas debe ser un entero mayor o igual a 1');
  }
  if (!Number.isInteger(dias) || dias < 1) {
    throw errorDeValidacion('dias debe ser un entero mayor o igual a 1');
  }
  if (!itinerario.tramo || typeof itinerario.tramo !== 'string') {
    throw errorDeValidacion('tramo es obligatorio');
  }
  if (!['bus', 'auto propio'].includes(itinerario.transporte)) {
    throw errorDeValidacion('transporte no válido');
  }
  if (!Array.isArray(itinerario.preferencias) || !Array.isArray(itinerario.paradas)) {
    throw errorDeValidacion('preferencias y paradas deben ser arreglos');
  }

  const rutaElegida = validarRutaElegida(itinerario.rutaElegida, itinerario.tramo);
  return rutaElegida ? { ...itinerario, rutaElegida } : itinerario;
}

function validarRutaElegida(rutaElegida, nombreTramo) {
  if (rutaElegida === undefined) {
    const tramo = obtenerTramo(nombreTramo);
    if (!tramo?.rutaPrincipal) return undefined;
    return {
      tipo: 'principal',
      nombre: 'Ruta principal',
      km: tramo.rutaPrincipal.km,
      minutos: tramo.rutaPrincipal.minutos
    };
  }

  if (!rutaElegida || typeof rutaElegida !== 'object') {
    throw errorDeValidacion('rutaElegida debe ser un objeto válido');
  }
  if (!['principal', 'alternativa'].includes(rutaElegida.tipo)) {
    throw errorDeValidacion('rutaElegida.tipo debe ser principal o alternativa');
  }
  if (typeof rutaElegida.nombre !== 'string' || !rutaElegida.nombre.trim()) {
    throw errorDeValidacion('rutaElegida.nombre es obligatorio');
  }

  const km = Number(rutaElegida.km);
  const minutos = Number(rutaElegida.minutos);
  if (!Number.isFinite(km) || km <= 0) {
    throw errorDeValidacion('rutaElegida.km debe ser un número mayor que 0');
  }
  if (!Number.isFinite(minutos) || minutos <= 0) {
    throw errorDeValidacion('rutaElegida.minutos debe ser un número mayor que 0');
  }
  return { tipo: rutaElegida.tipo, nombre: rutaElegida.nombre.trim(), km, minutos };
}

function errorDeValidacion(mensaje) {
  const error = new Error(mensaje);
  error.statusCode = 400;
  return error;
}
