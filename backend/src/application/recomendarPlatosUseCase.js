import { recomendarPlatos } from '../domain/services/recomendarPlatos.js';

export function crearRecomendarPlatosUseCase(platoRepository) {
  return async (datos) => recomendarPlatos(datos, await platoRepository.listar());
}
