import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav.jsx';
import LoadingState from '../components/LoadingState.jsx';
import PageHeader from '../components/PageHeader.jsx';
import PlatoIllustration from '../components/PlatoIllustration.jsx';
import { useRutaNorte } from '../context/RutaNorteContext.jsx';

export default function P06Sugerencias() {
  const navigate = useNavigate();
  const { datos, tramos, preferenciasDisponibles, recomendaciones, cargandoRecomendaciones, error, actualizarDato, recomendar, anadirParada, paradas } = useRutaNorte();
  const [editando, setEditando] = useState(false);
  const [avisoPresupuesto, setAvisoPresupuesto] = useState('');
  const tramoActual = tramos.find((tramo) => tramo.nombre === datos.tramo);

  const consultar = async () => {
    try {
      const resultado = await recomendar();
      if (!resultado.opciones?.length) navigate('/sugerencias/sin-resultados');
    } catch { /* El error se comunica en pantalla. */ }
  };

  const cambiarPreferencia = (preferencia) => {
    const activas = datos.preferencias.includes(preferencia)
      ? datos.preferencias.filter((item) => item !== preferencia)
      : [...datos.preferencias, preferencia];
    actualizarDato('preferencias', activas);
  };

  const agregarOpcion = (opcion) => {
    anadirParada(opcion);
    setAvisoPresupuesto(opcion.precio > datos.presupuestoPorPlato ? 'Esta opción supera tu presupuesto por plato' : '');
  };

  return (
    <div className="page">
      <PageHeader />
      <main className="content-stack suggestions-page">
        <section className="selection-card">
          <div className="selection-line"><span className="field-inline-label">Tramo:</span><select aria-label="Tramo" value={datos.tramo} onChange={(event) => actualizarDato('tramo', event.target.value)}>{tramos.map((tramo) => <option key={tramo.nombre} value={tramo.nombre}>{tramo.nombre}</option>)}</select></div>
          <div className="selection-line"><span className="field-inline-label">Presupuesto de comida: S/ {datos.presupuestoPorPlato}</span><button className="text-button" type="button" onClick={() => setEditando((actual) => !actual)}>Editar</button></div>
          {editando ? (
            <div className="edit-panel">
              <label className="field-label" htmlFor="comida-budget">Presupuesto por plato<input id="comida-budget" type="number" min="0" value={datos.presupuestoPorPlato} onChange={(event) => actualizarDato('presupuestoPorPlato', Number(event.target.value))} /></label>
              <div className="preference-list" aria-label="Preferencias gastronómicas">
                {preferenciasDisponibles.filter((preferencia) => preferencia !== 'economico').slice(0, 5).map((preferencia) => <button type="button" key={preferencia} className={`preference-chip ${datos.preferencias.includes(preferencia) ? 'active' : ''}`} onClick={() => cambiarPreferencia(preferencia)}>{preferencia}</button>)}
              </div>
            </div>
          ) : null}
        </section>

        <button className="primary-button button-reset full-button" type="button" onClick={consultar} disabled={cargandoRecomendaciones || !tramoActual}>{cargandoRecomendaciones ? 'Buscando opciones…' : 'Ver sugerencias gastronómicas'}</button>

        {error ? <p className="error-message" role="alert">{error}</p> : null}
        {cargandoRecomendaciones ? <LoadingState>Buscando sabores para tu ruta…</LoadingState> : null}

        <section className="recommendation-section" aria-live="polite">
          <div className="section-heading small-heading"><div><p className="eyebrow">Sabores locales</p><h1>Recomendado para ti</h1></div><span className="mini-count">{recomendaciones.length || 3} opciones</span></div>
          {avisoPresupuesto ? <p className="budget-warning" role="status">{avisoPresupuesto}</p> : null}
          {recomendaciones.length ? <div className="recommendation-list">{recomendaciones.map((opcion, index) => <RecommendationCard key={`${opcion.plato}-${opcion.zona}`} opcion={opcion} index={index} anadirParada={agregarOpcion} anadido={paradas.some((parada) => parada.plato === opcion.plato && parada.zona === opcion.zona)} />)}</div> : <p className="empty-hint">Elige tus preferencias y descubre una parada deliciosa.</p>}
          {paradas.length ? <Link className="secondary-button full-button" to="/itinerario/actualizado">Ver itinerario actualizado <span aria-hidden="true">→</span></Link> : null}
        </section>
      </main>
      <BottomNav />
    </div>
  );
}

function RecommendationCard({ opcion, index, anadirParada, anadido }) {
  return (
    <article className="dish-card">
      <div className="dish-visual"><PlatoIllustration etiquetas={opcion.etiquetas} /></div>
      <div className="dish-content">
        <h2>{index + 1}. {opcion.plato}</h2>
        <p className="dish-meta">{opcion.lugar} · <strong>S/ {opcion.precio}</strong></p>
        <p className="dish-reason"><span aria-hidden="true">ⓘ</span> {opcion.motivo?.replaceAll('economico', 'económico')}</p>
        <button className="add-button" type="button" onClick={() => anadirParada(opcion)} disabled={anadido}>{anadido ? 'Añadido a tu ruta' : '+ Añadir a ruta'}</button>
      </div>
    </article>
  );
}
