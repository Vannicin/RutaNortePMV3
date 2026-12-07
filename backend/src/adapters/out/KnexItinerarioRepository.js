import { randomUUID } from 'node:crypto';

/**
 * Adaptador preparado para PostgreSQL. Recibe una instancia Knex por inyección.
 */
export class KnexItinerarioRepository {
  constructor(knex) {
    this.knex = knex;
  }

  async guardar(itinerario) {
    const id = randomUUID();
    const fechaCreacion = new Date().toISOString();
    await this.knex('itinerarios').insert({ id, contenido: JSON.stringify(itinerario), creado_en: fechaCreacion });
    return { id, ...itinerario, fechaCreacion, enlacePublico: `/i/${id}` };
  }

  async obtenerPorId(id) {
    const registro = await this.knex('itinerarios').where({ id }).first();
    if (!registro) return null;
    return { id: registro.id, ...JSON.parse(registro.contenido), fechaCreacion: registro.creado_en, enlacePublico: `/i/${registro.id}` };
  }
}
