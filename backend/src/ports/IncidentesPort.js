/** Puerto de salida para consultar incidentes y congestión de un tramo. */
export class IncidentesPort {
  async obtener() {
    throw new Error('IncidentesPort.obtener debe ser implementado por un adaptador');
  }
}
