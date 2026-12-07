import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api.js';

const RutaNorteContext = createContext(null);

const estadoInicial = {
  tramo: 'Piura → Máncora',
  personas: 2,
  dias: 3,
  transporte: 'bus',
  atractivos: 2,
  presupuestoPorPlato: 30,
  preferencias: ['marino', 'economico']
};

export function RutaNorteProvider({ children }) {
  const [datos, setDatos] = useState(estadoInicial);
  const [tramos, setTramos] = useState([]);
  const [preferenciasDisponibles, setPreferenciasDisponibles] = useState([]);
  const [presupuesto, setPresupuesto] = useState(null);
  const [recomendaciones, setRecomendaciones] = useState([]);
  const [mensajeRecomendaciones, setMensajeRecomendaciones] = useState('');
  const [paradas, setParadas] = useState([]);
  const [rutaElegida, setRutaElegida] = useState({ tipo: 'principal' });
  const [resultadoCopiloto, setResultadoCopiloto] = useState(null);
  const [cargandoCatalogo, setCargandoCatalogo] = useState(true);
  const [cargandoPresupuesto, setCargandoPresupuesto] = useState(false);
  const [cargandoRecomendaciones, setCargandoRecomendaciones] = useState(false);
  const [guardandoItinerario, setGuardandoItinerario] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let activo = true;
    Promise.all([api.obtenerTramos(), api.obtenerPreferencias()])
      .then(([tramosData, preferenciasData]) => {
        if (!activo) return;
        setTramos(tramosData.tramos || []);
        setPreferenciasDisponibles(preferenciasData.preferencias || []);
      })
      .catch(() => {
        if (activo) setError('No pudimos cargar los tramos y preferencias. Verifica que el backend esté activo.');
      })
      .finally(() => {
        if (activo) setCargandoCatalogo(false);
      });

    return () => { activo = false; };
  }, []);

  const actualizarDato = useCallback((campo, valor) => {
    setDatos((actuales) => ({ ...actuales, [campo]: valor }));
    if (campo === 'tramo') {
      setRutaElegida({ tipo: 'principal' });
      setResultadoCopiloto(null);
    }
    setError('');
  }, []);

  const consultarCopiloto = useCallback(async (escenario = 'real') => {
    setError('');
    try {
      const resultado = await api.obtenerRiesgoCopiloto(datos.tramo, escenario);
      setResultadoCopiloto(resultado);
      return resultado;
    } catch (consultaError) {
      setError(consultaError.message || 'No pudimos consultar las condiciones del tramo.');
      throw consultaError;
    }
  }, [datos.tramo]);

  const consultarAlternativa = useCallback(async (escenario = 'real') => {
    setError('');
    try {
      return await api.obtenerAlternativaCopiloto(datos.tramo, escenario);
    } catch (consultaError) {
      setError(consultaError.message || 'No pudimos comparar las rutas.');
      throw consultaError;
    }
  }, [datos.tramo]);

  const seleccionarRuta = useCallback((ruta) => {
    setRutaElegida(ruta?.tipo === 'alternativa'
      ? { tipo: 'alternativa', ...ruta }
      : { tipo: 'principal' });
  }, []);

  const calcular = useCallback(async () => {
    setCargandoPresupuesto(true);
    setError('');
    try {
      const resultado = await api.calcularPresupuesto(datos);
      setPresupuesto(resultado);
      return resultado;
    } catch (calculoError) {
      setError(calculoError.message);
      throw calculoError;
    } finally {
      setCargandoPresupuesto(false);
    }
  }, [datos]);

  const recomendar = useCallback(async () => {
    setCargandoRecomendaciones(true);
    setError('');
    try {
      const resultado = await api.recomendarPlatos({
        tramo: datos.tramo,
        presupuestoPorPlato: datos.presupuestoPorPlato,
        preferencias: datos.preferencias
      });
      setRecomendaciones(resultado.opciones || []);
      setMensajeRecomendaciones(resultado.mensaje || '');
      return resultado;
    } catch (recomendacionError) {
      setError(recomendacionError.message);
      throw recomendacionError;
    } finally {
      setCargandoRecomendaciones(false);
    }
  }, [datos]);

  const anadirParada = useCallback((plato) => {
    setParadas((actuales) => {
      const yaExiste = actuales.some((parada) => parada.plato === plato.plato && parada.zona === plato.zona);
      return yaExiste ? actuales : [...actuales, plato];
    });
  }, []);

  const guardarItinerario = useCallback(async () => {
    setGuardandoItinerario(true);
    setError('');
    try {
      const presupuestoActual = await api.calcularPresupuesto(datos);
      setPresupuesto(presupuestoActual);
      const rutaGuardada = construirRutaElegida(rutaElegida, datos.tramo, tramos);
      const itinerario = {
        ...datos,
        paradas,
        presupuesto: presupuestoActual
      };
      if (rutaGuardada) itinerario.rutaElegida = rutaGuardada;
      return await api.guardarItinerario(itinerario);
    } catch (guardadoError) {
      setError(guardadoError.message);
      throw guardadoError;
    } finally {
      setGuardandoItinerario(false);
    }
  }, [datos, paradas, rutaElegida, tramos]);

  const valor = useMemo(() => ({
    datos,
    tramos,
    preferenciasDisponibles,
    presupuesto,
    recomendaciones,
    mensajeRecomendaciones,
    paradas,
    rutaElegida,
    resultadoCopiloto,
    cargandoCatalogo,
    cargandoPresupuesto,
    cargandoRecomendaciones,
    guardandoItinerario,
    error,
    actualizarDato,
    calcular,
    recomendar,
    anadirParada,
    guardarItinerario,
    consultarCopiloto,
    consultarAlternativa,
    seleccionarRuta
  }), [datos, tramos, preferenciasDisponibles, presupuesto, recomendaciones, mensajeRecomendaciones, paradas, rutaElegida, resultadoCopiloto, cargandoCatalogo, cargandoPresupuesto, cargandoRecomendaciones, guardandoItinerario, error, actualizarDato, calcular, recomendar, anadirParada, guardarItinerario, consultarCopiloto, consultarAlternativa, seleccionarRuta]);

  return <RutaNorteContext.Provider value={valor}>{children}</RutaNorteContext.Provider>;
}

export function useRutaNorte() {
  const context = useContext(RutaNorteContext);
  if (!context) throw new Error('useRutaNorte debe usarse dentro de RutaNorteProvider');
  return context;
}

function construirRutaElegida(rutaElegida, nombreTramo, tramos) {
  if (rutaElegida?.tipo === 'alternativa') {
    return {
      tipo: 'alternativa',
      nombre: rutaElegida.nombre,
      km: rutaElegida.km,
      minutos: rutaElegida.minutos
    };
  }

  const tramo = tramos.find((item) => item.nombre === nombreTramo);
  const rutaPrincipal = tramo?.rutaPrincipal;
  if (!rutaPrincipal) return undefined;
  return {
    tipo: 'principal',
    nombre: 'Ruta principal',
    km: rutaPrincipal.km,
    minutos: rutaPrincipal.minutos
  };
}
