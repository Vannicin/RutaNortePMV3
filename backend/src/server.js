import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { crearApp } from './adapters/in/rest/app.js';
import { crearCalcularPresupuestoUseCase } from './application/calcularPresupuestoUseCase.js';
import { crearGuardarItinerarioUseCase } from './application/guardarItinerarioUseCase.js';
import { crearListarPreferenciasUseCase } from './application/listarPreferenciasUseCase.js';
import { crearObtenerItinerarioUseCase } from './application/obtenerItinerarioUseCase.js';
import { crearRecomendarPlatosUseCase } from './application/recomendarPlatosUseCase.js';
import { crearEvaluarRiesgoTramoUseCase } from './application/evaluarRiesgoTramoUseCase.js';
import { crearCompararRutasUseCase } from './application/compararRutasUseCase.js';
import { CsvPlatoRepository } from './adapters/out/CsvPlatoRepository.js';
import { MemoryItinerarioRepository } from './adapters/out/MemoryItinerarioRepository.js';
import { OpenMeteoClimaAdapter } from './adapters/out/OpenMeteoClimaAdapter.js';
import { JsonIncidentesAdapter } from './adapters/out/JsonIncidentesAdapter.js';
import { EscenarioClimaAdapter, EscenarioIncidentesAdapter } from './adapters/out/EscenarioCondicionesAdapter.js';
import { TRAMOS } from './domain/services/tramos.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const platos = new CsvPlatoRepository(path.resolve(__dirname, '../../data/platos_norte.csv'));
const itinerarios = new MemoryItinerarioRepository();
const clima = new OpenMeteoClimaAdapter();
const incidentes = new JsonIncidentesAdapter(path.resolve(__dirname, '../../data/incidentes_demo.json'));

function crearEvaluarRiesgoTramo(escenario = 'real') {
  return crearEvaluarRiesgoTramoUseCase(
    new EscenarioClimaAdapter(clima, escenario),
    new EscenarioIncidentesAdapter(incidentes, escenario)
  );
}

function crearCompararRutas(escenario = 'real') {
  return crearCompararRutasUseCase(crearEvaluarRiesgoTramo(escenario));
}

const app = crearApp({
  calcularPresupuesto: crearCalcularPresupuestoUseCase(),
  recomendarPlatos: crearRecomendarPlatosUseCase(platos),
  listarPreferencias: crearListarPreferenciasUseCase(platos),
  guardarItinerario: crearGuardarItinerarioUseCase(itinerarios),
  obtenerItinerario: crearObtenerItinerarioUseCase(itinerarios),
  crearEvaluarRiesgoTramo,
  crearCompararRutas
});
app.locals.tramos = TRAMOS;

const puerto = Number(process.env.PORT || 3000);
app.listen(puerto, () => console.log(`RutaNorte API escuchando en http://localhost:${puerto}`));
