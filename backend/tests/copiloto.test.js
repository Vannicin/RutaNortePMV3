import { afterEach, describe, expect, it } from 'vitest';
import http from 'node:http';
import { crearApp } from '../src/adapters/in/rest/app.js';
import { crearEvaluarRiesgoTramoUseCase } from '../src/application/evaluarRiesgoTramoUseCase.js';
import { crearCompararRutasUseCase } from '../src/application/compararRutasUseCase.js';
import {
  calcularProbabilidadRiesgo,
  nivelRiesgo
} from '../src/domain/services/modeloRiesgo.js';
import { TRAMOS } from '../src/domain/services/tramos.js';

const tramo = TRAMOS[0];
let servidor;

function crearCaso(condiciones) {
  return crearEvaluarRiesgoTramoUseCase(
    { obtener: async () => ({ lluviaMmH: condiciones.lluviaMmH, vientoKmH: condiciones.vientoKmH }) },
    { obtener: async () => ({ derrumbeNivel: condiciones.derrumbeNivel, congestion: condiciones.congestion }) }
  );
}

async function iniciarServidor(opciones = {}) {
  const app = crearApp({
    calcularPresupuesto: async () => ({}),
    recomendarPlatos: async () => ({}),
    listarPreferencias: async () => [],
    guardarItinerario: async () => ({}),
    obtenerItinerario: async () => null,
    ...opciones
  });
  app.locals.tramos = TRAMOS;
  servidor = http.createServer(app);
  await new Promise((resolve) => servidor.listen(0, resolve));
  return `http://localhost:${servidor.address().port}`;
}

afterEach(async () => {
  if (servidor) await new Promise((resolve) => servidor.close(resolve));
  servidor = undefined;
});

describe('HU-IA03 / copiloto de ruta ante imprevistos', () => {
  it('C1 - Given condiciones variables, When se evalúa el tramo, Then devuelve causa, riesgo y retraso', async () => {
    const evaluar = crearCaso({ lluviaMmH: 2, vientoKmH: 20, congestion: 55, derrumbeNivel: 0 });
    const resultado = await evaluar(tramo);

    expect(resultado.riesgo.nivel).toBe('medio');
    expect(resultado.causa).toBe('Condiciones variables en el tramo');
    expect(resultado.retrasoMin).toBeGreaterThan(0);
  });

  it('C2 - Given riesgo alto, When se comparan rutas, Then devuelve alternativa con km y minutos', async () => {
    const evaluar = crearCaso({ lluviaMmH: 6, vientoKmH: 35, congestion: 40, derrumbeNivel: 2 });
    const comparar = crearCompararRutasUseCase(evaluar);
    const resultado = await comparar(tramo);

    expect(resultado).toEqual(expect.objectContaining({ recomendada: true }));
    expect(resultado.principal).toMatchObject({ km: 190, minutos: 190 });
    expect(resultado.alternativa).toEqual({ nombre: 'Por la costa', km: 215, minutos: 225 });
  });

  it('C3 - Given un itinerario en riesgo, When se consulta la alternativa, Then devuelve datos suficientes para actualizarlo', async () => {
    const baseUrl = await iniciarServidor({
      compararRutas: async () => ({
        principal: { km: 190, minutos: 190, retrasoMin: 95 },
        alternativa: { nombre: 'Por la costa', km: 215, minutos: 225 },
        recomendada: true
      })
    });
    const respuesta = await fetch(`${baseUrl}/api/copiloto/alternativa?tramo=${encodeURIComponent(tramo.nombre)}&escenario=alto`);
    const cuerpo = await respuesta.json();

    expect(respuesta.status).toBe(200);
    expect(cuerpo).toEqual(expect.objectContaining({ principal: expect.any(Object), alternativa: expect.any(Object) }));
    expect(cuerpo.principal).toEqual(expect.objectContaining({ km: expect.any(Number), minutos: expect.any(Number) }));
    expect(cuerpo.alternativa).toEqual(expect.objectContaining({ nombre: expect.any(String), km: expect.any(Number), minutos: expect.any(Number) }));
  });

  it('C4 - Given escenario bajo, When se evalúa el tramo, Then el riesgo es bajo sin causa y sin retraso', async () => {
    const evaluar = crearCaso({ lluviaMmH: 0, vientoKmH: 8, congestion: 20, derrumbeNivel: 0 });
    const resultado = await evaluar(tramo);

    expect(resultado.riesgo.nivel).toBe('bajo');
    expect(resultado.causa).toBeNull();
    expect(resultado.retrasoMin).toBe(0);
  });

  it('C5 - Given una fuente caída, When se consulta riesgo, Then responde sin_datos con el mensaje exacto', async () => {
    const baseUrl = await iniciarServidor({
      evaluarRiesgoTramo: async () => {
        throw new Error('fuente no disponible');
      }
    });
    const respuesta = await fetch(`${baseUrl}/api/copiloto/riesgo?tramo=${encodeURIComponent(tramo.nombre)}`);

    expect(respuesta.status).toBe(200);
    expect(await respuesta.json()).toEqual({ estado: 'sin_datos', mensaje: 'No pudimos verificar las condiciones' });
  });
});

describe('Modelo de riesgo logístico', () => {
  const base = { lluviaMmH: 0, vientoKmH: 8, congestion: 20, derrumbeNivel: 0 };

  it('mantiene la monotonía: más lluvia, congestión o derrumbe nunca reduce la probabilidad', () => {
    const probabilidadBase = calcularProbabilidadRiesgo(base);
    expect(calcularProbabilidadRiesgo({ ...base, lluviaMmH: 1 })).toBeGreaterThan(probabilidadBase);
    expect(calcularProbabilidadRiesgo({ ...base, congestion: 40 })).toBeGreaterThan(probabilidadBase);
    expect(calcularProbabilidadRiesgo({ ...base, derrumbeNivel: 1 })).toBeGreaterThan(probabilidadBase);
  });

  it('clasifica los umbrales 0.33 y 0.66 correctamente', () => {
    expect(nivelRiesgo(0.3299)).toBe('bajo');
    expect(nivelRiesgo(0.33)).toBe('medio');
    expect(nivelRiesgo(0.6599)).toBe('medio');
    expect(nivelRiesgo(0.66)).toBe('alto');
  });

  it('clasifica los escenarios bajo, medio y alto y deja retraso cero en bajo', async () => {
    const bajo = await crearCaso({ lluviaMmH: 0, vientoKmH: 8, congestion: 20, derrumbeNivel: 0 })(tramo);
    const medio = await crearCaso({ lluviaMmH: 2, vientoKmH: 20, congestion: 55, derrumbeNivel: 0 })(tramo);
    const alto = await crearCaso({ lluviaMmH: 6, vientoKmH: 35, congestion: 40, derrumbeNivel: 2 })(tramo);

    expect(bajo.riesgo.nivel).toBe('bajo');
    expect(medio.riesgo.nivel).toBe('medio');
    expect(alto.riesgo.nivel).toBe('alto');
    expect(bajo.retrasoMin).toBe(0);
  });
});
