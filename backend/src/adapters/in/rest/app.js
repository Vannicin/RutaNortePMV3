import cors from 'cors';
import express from 'express';
import { obtenerTramo } from '../../../domain/services/tramos.js';
import { ESCENARIOS, validarEscenario } from '../../out/EscenarioCondicionesAdapter.js';

export function crearApp({
  calcularPresupuesto,
  recomendarPlatos,
  listarPreferencias,
  guardarItinerario,
  obtenerItinerario,
  evaluarRiesgoTramo,
  compararRutas,
  crearEvaluarRiesgoTramo,
  crearCompararRutas
}) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  app.get('/api/tramos', (_req, res) => res.json({ tramos: app.locals.tramos }));
  app.get('/api/preferencias', asyncHandler(async (_req, res) => res.json({ preferencias: await listarPreferencias() })));
  app.post('/api/presupuesto', asyncHandler(async (req, res) => res.json(await calcularPresupuesto(req.body))));
  app.post('/api/recomendaciones', asyncHandler(async (req, res) => res.json(await recomendarPlatos(req.body))));
  app.post('/api/itinerarios', asyncHandler(async (req, res) => res.status(201).json(await guardarItinerario(req.body))));

  app.get('/api/copiloto/riesgo', asyncHandler(async (req, res) => {
    const { tramo, escenario } = validarConsultaCopiloto(req);
    const casoDeUso = crearEvaluarRiesgoTramo
      ? crearEvaluarRiesgoTramo(escenario)
      : evaluarRiesgoTramo;
    try {
      const resultado = await casoDeUso(tramo);
      return res.json({
        tramo: tramo.nombre,
        estado: 'ok',
        riesgo: resultado.riesgo,
        causa: resultado.causa,
        retrasoMin: resultado.retrasoMin,
        variables: resultado.variables,
        actualizadoEn: new Date().toISOString(),
        datosDemostracion: true
      });
    } catch (_error) {
      return res.status(200).json({ estado: 'sin_datos', mensaje: 'No pudimos verificar las condiciones' });
    }
  }));

  app.get('/api/copiloto/alternativa', asyncHandler(async (req, res) => {
    const { tramo, escenario } = validarConsultaCopiloto(req);
    const casoDeUso = crearCompararRutas
      ? crearCompararRutas(escenario)
      : compararRutas;
    try {
      return res.json(await casoDeUso(tramo));
    } catch (_error) {
      return res.status(200).json({ estado: 'sin_datos', mensaje: 'No pudimos verificar las condiciones' });
    }
  }));

  const obtener = asyncHandler(async (req, res) => {
    const itinerario = await obtenerItinerario(req.params.id);
    if (!itinerario) return res.status(404).json({ mensaje: 'Itinerario no encontrado' });
    return res.json(itinerario);
  });
  app.get('/api/itinerarios/:id', obtener);
  app.get('/i/:id', obtener);

  app.use((error, _req, res, _next) => {
    const status = error.statusCode || (/no válido|debe ser|no encontrado/i.test(error.message) ? 400 : 500);
    res.status(status).json({ mensaje: error.message });
  });

  return app;
}

function asyncHandler(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

function validarConsultaCopiloto(req) {
  const nombreTramo = Array.isArray(req.query.tramo) ? req.query.tramo[0] : req.query.tramo;
  const escenario = Array.isArray(req.query.escenario) ? req.query.escenario[0] : (req.query.escenario || 'real');
  const tramo = obtenerTramo(nombreTramo);

  if (!tramo) {
    throw errorDeConsulta('tramo no válido. Debe ser uno de los tramos registrados');
  }
  if (!validarEscenario(escenario)) {
    throw errorDeConsulta(`escenario no válido. Valores permitidos: ${ESCENARIOS.join(', ')}`);
  }
  return { tramo, escenario };
}

function errorDeConsulta(mensaje) {
  const error = new Error(mensaje);
  error.statusCode = 400;
  return error;
}
