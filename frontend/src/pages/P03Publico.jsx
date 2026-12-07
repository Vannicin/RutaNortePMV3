import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Greca from '../components/Greca.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import PlatoIllustration from '../components/PlatoIllustration.jsx';
import { api } from '../lib/api.js';

const dinero = (valor) => `S/ ${Number(valor || 0).toFixed(2)}`;

export default function P03Publico() {
  const { id } = useParams();
  const [itinerario, setItinerario] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    api.obtenerItinerario(id)
      .then((resultado) => {
        if (activo) setItinerario(resultado);
      })
      .catch(() => {
        if (activo) setError('No encontramos este itinerario compartido. Puede que el enlace haya caducado o no exista.');
      })
      .finally(() => {
        if (activo) setCargando(false);
      });
    return () => { activo = false; };
  }, [id]);

  return (
    <div className="page">
      <PageHeader backTo={null} />
      <main className="content-stack public-page">
        {cargando ? <LoadingState>Cargando itinerario compartido…</LoadingState> : null}
        {error ? (
          <section className="public-error">
            <div className="empty-illustration" aria-hidden="true"><span>?</span></div>
            <h1>Itinerario no disponible</h1>
            <p className="empty-copy">{error}</p>
            <Link className="primary-button" to="/itinerario">Volver al inicio</Link>
          </section>
        ) : null}
        {itinerario ? <ItinerarioSoloLectura itinerario={itinerario} /> : null}
      </main>
    </div>
  );
}

function ItinerarioSoloLectura({ itinerario }) {
  const presupuesto = itinerario.presupuesto || {};
  const paradas = Array.isArray(itinerario.paradas) ? itinerario.paradas : [];
  const rutaElegida = itinerario.rutaElegida;

  return (
    <>
      <section className="section-heading compact-heading">
        <div><p className="eyebrow">Itinerario compartido</p><h1>Tu ruta por el norte</h1></div>
        <span className="success-pill">Solo lectura</span>
      </section>
      <div className="updated-route-banner"><span className="sun-token" aria-hidden="true" /><div><strong>{itinerario.tramo}</strong><span>{itinerario.personas} personas · {itinerario.dias} días · {itinerario.transporte} · S/ {itinerario.presupuestoPorPlato} por plato</span></div></div>
      {rutaElegida ? (
        <section className="selected-route-card public-card" aria-label="Ruta elegida">
          <div className="card-topline"><span>Ruta elegida</span><span className="tag-chip">Solo lectura</span></div>
          <h2>{rutaElegida.tipo === 'alternativa' ? `Alternativa ${nombreAlternativa(rutaElegida.nombre)}` : 'Ruta principal'}</h2>
          <p>{rutaElegida.km} km · {formatearDuracion(rutaElegida.minutos)}</p>
        </section>
      ) : null}
      <Greca className="divider-greca" />
      <section className="public-card">
        <div className="card-topline"><span>Desglose del presupuesto</span><span className="tag-chip">Estimado</span></div>
        <div className="budget-lines">
          <div><span>Transporte</span><strong>{dinero(presupuesto.transporteCosto)}</strong></div>
          <div><span>Entradas</span><strong>{dinero(presupuesto.entradas)}</strong></div>
          <div><span>Alimentación</span><strong>{dinero(presupuesto.alimentacion)}</strong></div>
          <div className="public-total"><span>Total estimado</span><strong>{dinero(presupuesto.total)}</strong></div>
        </div>
      </section>
      <section className="added-stops-section public-card">
        <div className="card-topline"><span>Paradas gastronómicas</span><span className="tag-chip">{paradas.length}</span></div>
        {paradas.length ? paradas.map((parada) => <article className="added-dish" key={`${parada.plato}-${parada.zona}`}><PlatoIllustration etiquetas={parada.etiquetas} /><div><h2>{parada.plato}</h2><p>{parada.lugar || parada.zona} · {dinero(parada.precio)}</p></div></article>) : <p className="empty-hint">No hay paradas gastronómicas añadidas todavía.</p>}
      </section>
      <p className="public-date">Creado el {new Date(itinerario.fechaCreacion).toLocaleString('es-PE')}</p>
      <Link className="primary-button full-button" to="/itinerario">Crear mi propio itinerario <span aria-hidden="true">→</span></Link>
    </>
  );
}

function formatearDuracion(minutos) {
  const valor = Math.max(0, Number(minutos) || 0);
  const horas = Math.floor(valor / 60);
  const restantes = valor % 60;
  return horas ? `${horas} h ${restantes} min` : `${restantes} min`;
}

function nombreAlternativa(nombre) {
  return String(nombre || '').replace(/^./, (letra) => letra.toLowerCase());
}
