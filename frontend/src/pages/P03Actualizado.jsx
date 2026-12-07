import { useState } from 'react';
import { Link } from 'react-router-dom';
import BottomNav from '../components/BottomNav.jsx';
import Greca from '../components/Greca.jsx';
import PageHeader from '../components/PageHeader.jsx';
import PlatoIllustration from '../components/PlatoIllustration.jsx';
import { useRutaNorte } from '../context/RutaNorteContext.jsx';
import { descargarPdfItinerario } from '../lib/pdf.js';

export default function P03Actualizado() {
  const { datos, presupuesto, paradas, rutaElegida, error, guardarItinerario, guardandoItinerario } = useRutaNorte();
  const [enlace, setEnlace] = useState('');
  const [mostrarFallback, setMostrarFallback] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [errorLocal, setErrorLocal] = useState('');
  const [generandoPdf, setGenerandoPdf] = useState(false);

  const guardarParaCompartir = async () => {
    setErrorLocal('');
    const guardado = await guardarItinerario();
    const enlaceCompleto = `${window.location.origin}${guardado.enlacePublico}`;
    setEnlace(enlaceCompleto);
    return { guardado, enlaceCompleto };
  };

  const copiarEnlace = async () => {
    setMensaje('');
    setMostrarFallback(false);
    let enlaceCreado = '';
    try {
      const { enlaceCompleto } = await guardarParaCompartir();
      enlaceCreado = enlaceCompleto;
      if (!navigator.clipboard?.writeText) throw new Error('Portapapeles no disponible');
      await navigator.clipboard.writeText(enlaceCompleto);
      setMensaje('Enlace copiado');
    } catch (shareError) {
      setMostrarFallback(Boolean(enlaceCreado || enlace));
      setErrorLocal(shareError.message === 'Portapapeles no disponible' ? 'No pudimos copiar el enlace. Selecciónalo y cópialo manualmente.' : shareError.message);
    }
  };

  const descargarPdf = async () => {
    setMensaje('');
    setErrorLocal('');
    setGenerandoPdf(true);
    try {
      const { guardado, enlaceCompleto } = await guardarParaCompartir();
      await descargarPdfItinerario(guardado, enlaceCompleto);
      setMensaje('PDF descargado');
    } catch (pdfError) {
      setErrorLocal(pdfError.message);
    } finally {
      setGenerandoPdf(false);
    }
  };

  return (
    <div className="page">
      <PageHeader backLabel="← Mi itinerario" />
      <main className="content-stack updated-page">
        <section className="section-heading compact-heading">
          <div><p className="eyebrow">Tu ruta actualizada</p><h1>Itinerario actualizado</h1></div>
          <span className="success-pill">Guardado</span>
        </section>
        <div className="updated-route-banner"><span className="sun-token" aria-hidden="true" /><div><strong>{datos.tramo}</strong><span>Tu nueva parada ya forma parte del viaje.</span></div></div>
        {rutaElegida?.tipo === 'alternativa' ? (
          <>
            <p className="route-update-notice" role="status"><strong>Ruta actualizada</strong><span>Elegiste una alternativa para este tramo.</span></p>
            <section className="selected-route-card" aria-label="Ruta alternativa elegida">
              <div className="card-topline"><span>Ruta alternativa elegida</span><span className="success-pill">Activa</span></div>
              <h2>{rutaElegida.nombre}</h2>
              <p>{rutaElegida.km} km · {rutaElegida.minutos} min</p>
            </section>
          </>
        ) : null}
        <Greca className="divider-greca" />
        <section className="added-stops-section">
          <div className="card-topline"><span>Paradas gastronómicas</span><span className="tag-chip">{paradas.length}</span></div>
          {paradas.length ? paradas.map((parada) => <article className="added-dish" key={`${parada.plato}-${parada.zona}`}><PlatoIllustration etiquetas={parada.etiquetas} /><div><h2>{parada.plato}</h2><p>{parada.lugar} · S/ {parada.precio}</p></div><span className="check-circle" aria-label="Añadida">✓</span></article>) : <p className="empty-hint">Todavía no has añadido una parada gastronómica.</p>}
        </section>
        <div className="share-actions">
          <button className="primary-button button-reset" type="button" onClick={descargarPdf} disabled={generandoPdf || guardandoItinerario}>{generandoPdf ? 'Generando PDF…' : 'Descargar PDF'}</button>
          <button className="secondary-button button-reset" type="button" onClick={copiarEnlace} disabled={guardandoItinerario}>{guardandoItinerario ? 'Guardando itinerario…' : 'Copiar enlace'}</button>
        </div>
        {mensaje ? <p className="success-message" role="status">{mensaje}</p> : null}
        {error || errorLocal ? <p className="error-message" role="alert">{errorLocal || error}</p> : null}
        {mostrarFallback ? <label className="share-fallback">Enlace compartible<input value={enlace} readOnly onFocus={(event) => event.currentTarget.select()} /></label> : null}
        <Link className="secondary-button full-button" to="/sugerencias">Añadir otra sugerencia</Link>
      </main>
      <BottomNav />
    </div>
  );
}
