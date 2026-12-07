import fs from 'node:fs/promises';

/** Adaptador de incidentes simulados para el PMV; no representa una fuente oficial. */
export class JsonIncidentesAdapter {
  constructor(rutaArchivo) {
    this.rutaArchivo = rutaArchivo;
    this.datos = null;
  }

  async obtener(tramo) {
    if (!this.datos) {
      const contenido = await fs.readFile(this.rutaArchivo, 'utf8');
      this.datos = JSON.parse(contenido);
    }

    const nombre = typeof tramo === 'string' ? tramo : tramo?.nombre;
    const incidente = this.datos?.incidentes?.[nombre];
    if (!incidente) throw new Error(`No hay incidentes registrados para el tramo ${nombre}`);
    return { derrumbeNivel: incidente.derrumbeNivel, congestion: incidente.congestion };
  }
}
