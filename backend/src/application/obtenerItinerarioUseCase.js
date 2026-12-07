export function crearObtenerItinerarioUseCase(itinerarioRepository) {
  return async (id) => itinerarioRepository.obtenerPorId(id);
}
