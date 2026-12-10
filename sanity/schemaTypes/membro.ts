import { defineField, defineType } from "sanity";

export const membro = defineType({
  name: "membro",
  title: "Membro da equipa",
  type: "document",
  fields: [
    defineField({
      name: "nome",
      title: "Nome",
      type: "string",
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "cargo",
      title: "Cargo",
      type: "string",
      description: 'Ex.: "Fundador", "Apresentador", "Produtora".',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: "superior",
      title: "Responde a",
      type: "reference",
      to: [{ type: "membro" }],
      description:
        "A pessoa a quem este membro responde no organigrama. Deixa vazio para quem está no topo da estrutura (ex.: o fundador).",
      options: {
        disableNew: true,
        filter: ({ document }) => ({
          filter: "_id != $id",
          params: { id: (document._id ?? "").replace(/^drafts\./, "") },
        }),
      },
      validation: (Rule) =>
        Rule.custom((valor, contexto) => {
          const proprio = (contexto.document?._id ?? "").replace(/^drafts\./, "");
          return valor?._ref && valor._ref === proprio ? "Uma pessoa não pode responder a si própria." : true;
        }),
    }),
    defineField({
      name: "foto",
      title: "Foto",
      type: "image",
      options: { hotspot: true },
      description: "Opcional — aparece na página Sobre nós.",
    }),
    defineField({
      name: "bio",
      title: "Bio",
      type: "text",
      rows: 3,
      description: "Opcional — uma a duas frases.",
    }),
    defineField({
      name: "href",
      title: "Link",
      type: "url",
      description: "Opcional — LinkedIn ou outra rede social.",
    }),
    defineField({
      name: "ordem",
      title: "Ordem",
      type: "number",
      description: "Número menor aparece primeiro — na lista e entre colegas do mesmo nível do organigrama.",
      initialValue: 0,
    }),
  ],
  preview: {
    select: { title: "nome", subtitle: "cargo", media: "foto" },
  },
});
