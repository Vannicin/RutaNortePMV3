/** Puerto de salida para consultar platos. */
export class PlatoRepository {
  async listar() {
    throw new Error('PlatoRepository.listar debe ser implementado por un adaptador');
  }
}
