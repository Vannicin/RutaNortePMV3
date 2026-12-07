import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useRutaNorte } from '../context/RutaNorteContext.jsx';

const escenarios = [
  ['real', 'Real'],
  ['alto', 'Riesgo alto'],
  ['medio', 'Riesgo medio'],
  ['bajo', 'Despejado'],
  ['sin_datos', 'Sin conexión']
];

export default function P08Copiloto() {
  const { datos, resultadoCopiloto, error, consultarCopiloto } = useRutaNorte();
  const [parametros, setParametros] = useSearchParams();
  const demoVisible = parametros.get('demo') === '1';
  const escenarioInicial = escenarios.some(([valor]) => valor === parametros.get('escenario')) ? parametros.get('escenario') : 'real';
  const [escenario, setEscenario] = useState(escenarioInicial);
  const [cargando, setCargando] = useState(true);
  const [errorLocal, setErrorLocal] = useState('');

  const consultar = useCallback(async () => {
    setCargando(true);
    setErrorLocal('');
    try {
      await consultarCopiloto(escenario);
    } catch (consultaError) {
      setErrorLocal(consultaError.message || 'No pudimos consultar las condiciones.');
    } finally {
      setCargando(false);
    }
  }, [consultarCopiloto, escenario]);

  useEffect(() => {
    consultar();
  }, [consultar, datos.tramo]);

  const resultado = resultadoCopiloto?.tramo === datos.tramo || resultadoCopiloto?.estado === 'sin_datos'
    ? resultadoCopiloto
    : null;
  const minutos = useMemo(() => minutosDesde(resultado?.actualizadoEn), [resultado?.actualizadoEn]);

  const cambiarEscenario = (valor) => {
    setEscenario(valor);
    setParametros((actuales) => {
      actuales.set('demo', '1');
      actuales.set('escenario', valor);
      return actuales;
    });
  };

  return (
    <div className="page">
      <PageHeader />
      <main className="content-stack copilot-page">
        <section className="section-heading compact-heading">
          <div><p className="eyebrow">Copiloto de ruta</p><h1>Condiciones del tramo</h1></div>
          <span className="route-km" aria-label="Tramo actual">Ruta</span>
        </section>

        <section className="copilot-route-summary">
          <span className="field-inline-label">Tramo:</span>
          <strong>{datos.tramo}</strong>
          {resultado?.actualizadoEn ? <span>Actualizado hace {minutos} min</span> : null}
        </section>

        {demoVisible ? (
          <label className="demo-panel" htmlFor="copilot-scenario">
            <span>Datos de demostración</span>
            <select id="copilot-scenario" value={escenario} onChange={(event) => cambiarEscenario(event.target.value)}>
              {escenarios.map(([valor, etiqueta]) => <option key={valor} value={valor}>{etiqueta}</option>)}
            </select>
          </label>
        ) : <p className="demo-badge">Datos de demostración</p>}

        {cargando ? <LoadingState>Consultando condiciones…</LoadingState> : null}
        {errorLocal || error ? <p className="error-message" role="alert">{errorLocal || error}</p> : null}
        {!cargando && resultado?.estado === 'sin_datos' ? <SinDatos onRetry={consultar} /> : null}
        {!cargando && resultado?.estado === 'ok' ? <ResultadoRiesgo resultado={resultado} onRefresh={consultar} escenario={escenario} /> : null}
        {!cargando && resultado?.estado === 'ok' ? <Pausa /> : null}
      </main>
      <BottomNav />
    </div>
  );
}

function ResultadoRiesgo({ resultado, onRefresh, escenario }) {
  const nivel = resultado.riesgo?.nivel || 'bajo';
  if (nivel === 'bajo') {
    return (
      <section className="clear-route-card" aria-live="polite">
        <div className="clear-route-icon" aria-hidden="true">✓</div>
        <h2>Tu ruta está despejada</h2>
        <p>Sin alertas en este tramo</p>
        <button className="secondary-button button-reset" type="button" onClick={onRefresh}>Actualizar</button>
      </section>
    );
  }

  const alto = nivel === 'alto';
  return (
    <section className={`risk-card risk-${nivel}`} role={alto ? 'alert' : 'status'} aria-live="polite">
      <div className="risk-heading">
        <WarningIcon />
        <div><p className="eyebrow">Evaluación del tramo</p><h2>Riesgo {capitalizar(nivel)}</h2></div>
      </div>
      <p className="risk-cause">{resultado.causa}</p>
      <p className="risk-delay">Retraso estimado: {formatearDuracion(resultado.retrasoMin)}</p>
      <div className="risk-labels" aria-label="Niveles de riesgo por variable">
        <span>Clima: {capitalizar(resultado.variables?.clima?.nivel)}</span>
        <span>Derrumbe: {capitalizar(resultado.variables?.derrumbe?.nivel)}</span>
        <span>Tráfico: {capitalizar(resultado.variables?.trafico?.nivel)}</span>
      </div>
      <Link className="primary-button button-reset" to={{ pathname: '/copiloto/alternativa', search: `?escenario=${encodeURIComponent(escenario)}` }}>Ver alternativa</Link>
      <button className="secondary-button button-reset" type="button" onClick={onRefresh}>Actualizar</button>
    </section>
  );
}

function SinDatos({ onRetry }) {
  return (
    <section className="no-data-card" role="status">
      <h2>No pudimos verificar las condiciones</h2>
      <p>Se mantiene tu ruta original</p>
      <button className="primary-button button-reset" type="button" onClick={onRetry}>Reintentar</button>
    </section>
  );
}

function Pausa() {
  return (
    <section className="pause-card">
      <h2>¿Necesitas una pausa?</h2>
      <p>Encuentra una parada gastronómica cerca de tu tramo.</p>
      <Link className="secondary-button button-reset" to="/sugerencias">Buscar parada cerca</Link>
    </section>
  );
}

function WarningIcon() {
  return (
    <svg className="warning-icon" viewBox="0 0 48 48" role="img" aria-label="Advertencia">
      <path d="M24 5 44 41H4L24 5Z" />
      <path d="M24 17v11M24 34v1" />
    </svg>
  );
}

function minutosDesde(actualizadoEn) {
  if (!actualizadoEn) return 0;
  const diferencia = Date.now() - new Date(actualizadoEn).getTime();
  return Math.max(0, Math.floor(diferencia / 60000));
}

export function formatearDuracion(minutos) {
  const valor = Math.max(0, Number(minutos) || 0);
  const horas = Math.floor(valor / 60);
  const restantes = valor % 60;
  return horas ? `+${horas} h ${restantes} min` : `+${restantes} min`;
}

function capitalizar(valor = '') {
  return valor ? `${valor.charAt(0).toUpperCase()}${valor.slice(1)}` : 'Bajo';
}
