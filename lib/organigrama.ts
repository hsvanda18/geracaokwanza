import type { Membro } from "./content";

export type NoOrganigrama = { membro: Membro; subordinados: NoOrganigrama[] };

/**
 * Turns the flat team list (already sorted by `ordem`) into the org-chart
 * tree, using each member's `superiorId`. A member whose superior isn't
 * published goes to the top. If members point at each other in a loop
 * (A → B → A), the first of them by `ordem` is moved to the top so nobody
 * disappears, and everyone below keeps their place.
 */
export function montarOrganigrama(equipa: Membro[]): NoOrganigrama[] {
  const ids = new Set(equipa.map((m) => m.id));
  const colocados = new Set<string>();

  function construir(membro: Membro): NoOrganigrama {
    colocados.add(membro.id);
    const subordinados = equipa
      .filter((m) => m.superiorId === membro.id && !colocados.has(m.id))
      .map(construir);
    return { membro, subordinados };
  }

  const topo = equipa
    .filter((m) => !m.superiorId || !ids.has(m.superiorId))
    .map(construir);

  // Whatever is still unplaced sits in a reporting loop.
  for (const membro of equipa) {
    if (!colocados.has(membro.id)) topo.push(construir(membro));
  }
  return topo;
}
