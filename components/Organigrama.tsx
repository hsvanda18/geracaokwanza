import Image from "next/image";
import type { Membro } from "@/lib/content";
import { montarOrganigrama, type NoOrganigrama } from "@/lib/organigrama";
import { Pensador } from "./icons/Pensador";

/**
 * The team as an org chart: a top-down tree on desktop, an indented ladder
 * on phones. Connector lines are drawn in CSS (`.organigrama` in
 * globals.css), so this stays a plain server component.
 */
export function Organigrama({ equipa }: { equipa: Membro[] }) {
  const arvore = montarOrganigrama(equipa);

  return (
    <div className="organigrama overflow-x-auto pb-2">
      <ul>
        {arvore.map((no) => (
          <Ramo key={no.membro.id} no={no} topo />
        ))}
      </ul>
    </div>
  );
}

function Ramo({ no, topo = false }: { no: NoOrganigrama; topo?: boolean }) {
  return (
    <li>
      <Cartao membro={no.membro} topo={topo} />
      {no.subordinados.length > 0 && (
        <ul>
          {no.subordinados.map((filho) => (
            <Ramo key={filho.membro.id} no={filho} />
          ))}
        </ul>
      )}
    </li>
  );
}

function Cartao({ membro, topo }: { membro: Membro; topo: boolean }) {
  return (
    <div
      className={`organigrama-cartao flex items-center gap-3 border-2 p-3 text-left md:flex-col md:text-center ${
        topo ? "border-navy bg-navy text-paper" : "border-navy/15 bg-white text-navy"
      }`}
    >
      {membro.foto ? (
        <Image
          src={membro.foto.url}
          alt=""
          width={112}
          height={112}
          className={`h-14 w-14 shrink-0 object-cover ${topo ? "border-2 border-gold" : ""}`}
        />
      ) : (
        <div
          className={`flex h-14 w-14 shrink-0 items-center justify-center ${topo ? "bg-paper/10" : "bg-navy/5"}`}
        >
          <Pensador size={22} color={topo ? "var(--color-gold)" : "var(--color-navy)"} className="opacity-50" />
        </div>
      )}
      <div className="min-w-0">
        <p className="font-display leading-tight font-semibold">{membro.nome}</p>
        <p
          className={`mt-1 font-body text-[11px] leading-snug font-bold tracking-[0.08em] uppercase ${
            topo ? "text-gold" : "text-navy/60"
          }`}
        >
          {membro.cargo}
        </p>
      </div>
    </div>
  );
}
