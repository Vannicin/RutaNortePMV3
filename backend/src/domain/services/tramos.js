export const TRAMOS = Object.freeze([
  Object.freeze({
    nombre: 'Piura → Máncora',
    zonas: Object.freeze(['Piura', 'Catacaos', 'Paita', 'Los Órganos', 'Máncora']),
    km: 190,
    tarifaBus: 25,
    coordenadas: Object.freeze({
      inicio: Object.freeze({ latitud: -5.1945, longitud: -80.6328 }),
      fin: Object.freeze({ latitud: -4.1039, longitud: -81.0451 })
    }),
    rutaPrincipal: Object.freeze({ km: 190, minutos: 190 }),
    rutaAlternativa: Object.freeze({ nombre: 'Por la costa', km: 215, minutos: 225 })
  }),
  Object.freeze({
    nombre: 'Máncora → Tumbes',
    zonas: Object.freeze(['Máncora', 'Punta Sal', 'Zorritos', 'Tumbes']),
    km: 120,
    tarifaBus: 15,
    coordenadas: Object.freeze({
      inicio: Object.freeze({ latitud: -4.1039, longitud: -81.0451 }),
      fin: Object.freeze({ latitud: -3.5669, longitud: -80.4515 })
    }),
    rutaPrincipal: Object.freeze({ km: 120, minutos: 120 }),
    rutaAlternativa: Object.freeze({ nombre: 'Por vía secundaria', km: 140, minutos: 150 })
  }),
  Object.freeze({
    nombre: 'Chiclayo → Trujillo',
    zonas: Object.freeze(['Chiclayo', 'Lambayeque', 'Pimentel', 'Trujillo', 'Huanchaco']),
    km: 210,
    tarifaBus: 20,
    coordenadas: Object.freeze({
      inicio: Object.freeze({ latitud: -6.7714, longitud: -79.8409 }),
      fin: Object.freeze({ latitud: -8.1116, longitud: -79.0288 })
    }),
    rutaPrincipal: Object.freeze({ km: 210, minutos: 180 }),
    rutaAlternativa: Object.freeze({ nombre: 'Por vía secundaria', km: 235, minutos: 215 })
  }),
  Object.freeze({
    nombre: 'Trujillo → Cajamarca',
    zonas: Object.freeze(['Trujillo', 'Cajamarca']),
    km: 290,
    tarifaBus: 35,
    coordenadas: Object.freeze({
      inicio: Object.freeze({ latitud: -8.1116, longitud: -79.0288 }),
      fin: Object.freeze({ latitud: -7.1638, longitud: -78.5003 })
    }),
    rutaPrincipal: Object.freeze({ km: 290, minutos: 360 }),
    rutaAlternativa: Object.freeze({ nombre: 'Por vía secundaria', km: 330, minutos: 420 })
  }),
  Object.freeze({
    nombre: 'Cajamarca → Chachapoyas',
    zonas: Object.freeze(['Cajamarca', 'Chachapoyas']),
    km: 350,
    tarifaBus: 60,
    coordenadas: Object.freeze({
      inicio: Object.freeze({ latitud: -7.1638, longitud: -78.5003 }),
      fin: Object.freeze({ latitud: -6.2317, longitud: -77.869 })
    }),
    rutaPrincipal: Object.freeze({ km: 350, minutos: 480 }),
    rutaAlternativa: Object.freeze({ nombre: 'Por vía secundaria', km: 400, minutos: 560 })
  })
]);

export function obtenerTramo(nombre) {
  return TRAMOS.find((tramo) => tramo.nombre === nombre);
}
