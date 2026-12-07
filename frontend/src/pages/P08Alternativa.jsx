import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import BottomNav from '../components/BottomNav.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import { useRutaNorte } from '../context/RutaNorteContext.jsx';
import { api } from '../lib/api.js';
import { formatearDuracion } from './P08Copiloto.jsx';

export default function P08Alternativa() {
  const navigate = useNavigate();
  const [parametros] = useSearchParams();
  const { datos, consultarCopiloto, seleccionarRuta, error } = useRutaNorte();
  const escenario = parametros.get('escenario') || 'real';
  const [comparacion, setComparacion] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [errorLocal, setErrorLocal] = useState('');

  useEffect(() => {
    let activo = true;
    async function cargar() {
      setCargando(true);
      setErrorLocal('');
      try {
        const riesgo = await consultarCopiloto(escenario);
        if (riesgo.estado === 'sin_datos') {
          if (activo) setComparacion(riesgo);
          return;
        }
        const resultado = await api.obtenerAlternativaCopiloto(datos.tramo, escenario);
        if (activo) setComparacion(resultado);
      } catch (consultaError) {
        if (activo) setErrorLocal(consultaError.message || 'No pudimos comparar las rutas.');
      } finally {
        if (activo) setCargando(false);
      }
    }
    cargar();
    return () => { activo = false; };
  }, [consultarCopiloto, datos.tramo, escenario]);

  const aceptar = () => {
    seleccionarRuta({ tipo: 'alternativa', ...comparacion.alternativa });
    navigate('/itinerario/actualizado');
  };

  const mantener = () => {
    seleccionarRuta({ tipo: 'principal' });
    navigate('/itinerario');
  };

  const sinDatos = comparacion?.estado === 'sin_datos';

  return (
    <div className="page">
      <PageHeader backTo="/copiloto" backLabel="← Volver al copiloto" />
      <main className="content-stack alternative-page">
        <section className="section-heading compact-heading">
          <div><p className="eyebrow">Copiloto de ruta</p><h1>Comparar rutas</h1></div>
        </section>
        <p className="copilot-route-line"><span>Tramo:</span> {datos.tramo}</p>
        {cargando ? <LoadingState>Comparando rutas…</LoadingState> : null}
        {errorLocal || error ? <p className="error-message" role="alert">{errorLocal || error}</p> : null}
        {!cargando && sinDatos ? (
          <section className="no-data-card" role="status">
            <h2>No pudimos verificar las condiciones</h2>
            <p>Se mantiene tu ruta original</p>
            <button className="primary-button button-reset" type="button" onClick={() => window.location.reload()}>Reintentar</button>
          </section>
        ) : null}
        {!cargando && !sinDatos && comparacion ? (
          <>
            <RouteOption className="route-option-main" title="Ruta principal" route={comparacion.principal} delay />
            <RouteOption className="route-option-alternative" title="Ruta alternativa" route={comparacion.alternativa} recommended={comparacion.recomendada} />
            <div className="alternative-actions">
              <button className="primary-button button-reset" type="button" onClick={aceptar}>Aceptar cambio</button>
              <button className="secondary-button button-reset" type="button" onClick={mantener}>Mantener ruta</button>
            </div>
          </>
        ) : null}
      </main>
      <BottomNav />
    </div>
  );
}

function RouteOption({ title, route, delay = false, recommended = false, className = '' }) {
  return (
    <section className={`route-option ${className}`}>
      <div className="card-topline"><span>{title}</span>{recommended ? <span className="recommended-pill">Recomendada</span> : null}</div>
      {route?.nombre ? <h2>{route.nombre}</h2> : null}
      <div className="route-metrics"><strong>{route?.km} km</strong><span>{formatearDuracion(route?.minutos).replace('+', '')}</span></div>
      {delay ? <p className="route-delay">{formatearDuracion(route?.retrasoMin)} por riesgo</p> : null}
    </section>
  );
}
