import { afterEach, describe, expect, it } from 'vitest';
import http from 'node:http';
import { crearApp } from '../src/adapters/in/rest/app.js';
import { MemoryItinerarioRepository } from '../src/adapters/out/MemoryItinerarioRepository.js';
import { crearGuardarItinerarioUseCase } from '../src/application/guardarItinerarioUseCase.js';
import { crearObtenerItinerarioUseCase } from '../src/application/obtenerItinerarioUseCase.js';
import { TRAMOS } from '../src/domain/services/tramos.js';

const itinerarioValido = {
  tramo: 'Piura → Máncora',
  personas: 2,
  dias: 3,
  transporte: 'bus',
  presupuestoPorPlato: 30,
  preferencias: ['marino', 'economico'],
  paradas: [{ plato: 'Ceviche de pescado', lugar: 'Máncora', precio: 25 }],
  presupuesto: { transporteCosto: 50, entradas: 60, alimentacion: 360, total: 470 },
  rutaElegida: { tipo: 'alternativa', nombre: 'Por la costa', km: 215, minutos: 225 }
};

let server;

async function iniciarServidor() {
  const repository = new MemoryItinerarioRepository();
  const app = crearApp({
    calcularPresupuesto: async () => ({}),
    recomendarPlatos: async () => ({}),
    listarPreferencias: async () => [],
    guardarItinerario: crearGuardarItinerarioUseCase(repository),
    obtenerItinerario: crearObtenerItinerarioUseCase(repository)
  });
  app.locals.tramos = TRAMOS;
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  return `http://localhost:${server.address().port}`;
}

afterEach(async () => {
  if (server) await new Promise((resolve) => server.close(resolve));
  server = undefined;
});

describe('HU06 / itinerarios públicos', () => {
  it('Given un itinerario válido, When se guarda y consulta por id, Then se recupera con enlace público', async () => {
    const baseUrl = await iniciarServidor();
    const guardado = await fetch(`${baseUrl}/api/itinerarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(itinerarioValido)
    });
    const creado = await guardado.json();
    const respuestaPublica = await fetch(`${baseUrl}/api/itinerarios/${creado.id}`);
    const recuperado = await respuestaPublica.json();

    expect(guardado.status).toBe(201);
    expect(creado.id).toEqual(expect.any(String));
    expect(creado.enlacePublico).toBe(`/i/${creado.id}`);
    expect(creado.fechaCreacion).toEqual(expect.any(String));
    expect(creado.rutaElegida).toEqual(itinerarioValido.rutaElegida);
    expect(respuestaPublica.status).toBe(200);
    expect(recuperado).toMatchObject(itinerarioValido);
    expect(recuperado.rutaElegida).toEqual(itinerarioValido.rutaElegida);
  });

  it('Given un id inexistente, When se consulta, Then devuelve 404 con mensaje claro', async () => {
    const baseUrl = await iniciarServidor();
    const respuesta = await fetch(`${baseUrl}/api/itinerarios/id-inexistente`);
    expect(respuesta.status).toBe(404);
    expect(await respuesta.json()).toEqual({ mensaje: 'Itinerario no encontrado' });
  });

  it('Given personas menores que 1, When se intenta guardar, Then rechaza los datos con 400', async () => {
    const baseUrl = await iniciarServidor();
    const respuesta = await fetch(`${baseUrl}/api/itinerarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...itinerarioValido, personas: 0 })
    });
    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toEqual({ mensaje: 'personas debe ser un entero mayor o igual a 1' });
  });

  it('Given un tipo de ruta inválido, When se intenta guardar, Then rechaza rutaElegida con 400', async () => {
    const baseUrl = await iniciarServidor();
    const respuesta = await fetch(`${baseUrl}/api/itinerarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...itinerarioValido, rutaElegida: { ...itinerarioValido.rutaElegida, tipo: 'desconocida' } })
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toEqual({ mensaje: 'rutaElegida.tipo debe ser principal o alternativa' });
  });

  it('Given minutos inválidos, When se intenta guardar, Then rechaza rutaElegida con 400', async () => {
    const baseUrl = await iniciarServidor();
    const respuesta = await fetch(`${baseUrl}/api/itinerarios`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...itinerarioValido, rutaElegida: { ...itinerarioValido.rutaElegida, minutos: 0 } })
    });

    expect(respuesta.status).toBe(400);
    expect(await respuesta.json()).toEqual({ mensaje: 'rutaElegida.minutos debe ser un número mayor que 0' });
  });
});
