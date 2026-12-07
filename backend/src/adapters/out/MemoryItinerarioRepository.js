import { randomUUID } from 'node:crypto';

function clonar(valor) {
  return JSON.parse(JSON.stringify(valor));
}

export class MemoryItinerarioRepository {
  constructor() {
    this.itinerarios = new Map();
  }

  async guardar(itinerario) {
    const id = randomUUID();
    const registro = {
      ...clonar(itinerario),
      id,
      fechaCreacion: new Date().toISOString(),
      enlacePublico: `/i/${id}`
    };
    this.itinerarios.set(id, registro);
    return clonar(registro);
  }

  async obtenerPorId(id) {
    const itinerario = this.itinerarios.get(id);
    return itinerario ? clonar(itinerario) : null;
  }
}
