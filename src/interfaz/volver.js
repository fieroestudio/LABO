// LABO — a dónde lleva VOLVER en los juegos de crear.
// A donde se vino (`desde`, que viaja en `estado`).
// Sin `desde` se vino del área Crear.
export function destinoAlVolver(desde) {
  if (desde === 'primeraVez') return ['casa', {}];
  if (desde === 'nevera') return ['nevera', {}];
  return ['area', { area: 'crear' }];
}
