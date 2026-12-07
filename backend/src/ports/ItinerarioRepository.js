/** Puerto de salida para persistir itinerarios. */
export class ItinerarioRepository {
  async guardar() {
    throw new Error('ItinerarioRepository.guardar debe ser implementado por un adaptador');
  }

  async obtenerPorId() {
    throw new Error('ItinerarioRepository.obtenerPorId debe ser implementado por un adaptador');
  }
}
