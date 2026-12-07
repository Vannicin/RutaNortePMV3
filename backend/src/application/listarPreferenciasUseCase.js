export function crearListarPreferenciasUseCase(platoRepository) {
  return async () => [...new Set((await platoRepository.listar()).flatMap((plato) => plato.etiquetas))].sort();
}
