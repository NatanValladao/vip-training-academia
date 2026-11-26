import { DEMO_GYM, type GymData, type ImageAsset, type Modalidade } from "./gym";

export type BreakUiMode = "demo" | "worst" | "empty" | "one" | "many";

// Extreme aspect ratios from CATALOG.md (4000x200 panorama & 200x4000 tall) as self-contained SVGs
const PANORAMA_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 4000 200"><rect width="4000" height="200" fill="#1b1b22"/><rect x="0" y="84" width="4000" height="32" fill="#d40a18"/><text x="2000" y="114" fill="#f4f4f6" font-family="sans-serif" font-size="72" text-anchor="middle">4000x200 PANORAMA</text></svg>',
  );

const TALL_SVG =
  "data:image/svg+xml," +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 4000"><rect width="200" height="4000" fill="#18181f"/><rect x="84" y="0" width="32" height="4000" fill="#d40a18"/></svg>',
  );

const BROKEN_IMAGE: ImageAsset = {
  src: "/images/missing-photo-404.jpg",
  webp: "/images/missing-photo-404.webp",
  width: 1000,
  height: 1500,
  alt: "Foto indisponível do estúdio principal com barras olímpicas e anilhas",
};

const PANORAMA_IMAGE: ImageAsset = {
  src: PANORAMA_SVG,
  webp: PANORAMA_SVG,
  width: 4000,
  height: 200,
  alt: "Foto panorâmica 4000x200 da área de treino funcional",
};

const TALL_IMAGE: ImageAsset = {
  src: TALL_SVG,
  webp: TALL_SVG,
  width: 200,
  height: 4000,
  alt: "Foto vertical estreita 200x4000 de corredor de halteres",
};

export const WORST_CASE_GYM: GymData = {
  brandName:
    "VIP Training Academia & Centro de Reabilitação Esportiva de Cordeiro Ltda. – ME",
  shortName: "VIP TRAINING ACADEMIA CORDEIRO",
  city: "São Sebastião do Alto – Região Serrana, Rio de Janeiro",
  address:
    "Avenida Presidente Getúlio Vargas Sobrinho, 1.482 – Galpão B, Sobreloja 03 – Loteamento Parque das Palmeiras",
  cep: "CEP 28540-000 · Caixa Postal 1.284",
  whatsappNumber: "5522981321069",
  whatsappDisplay: "+55 (22) 98132-1069 · Ramal 204",
  instagramHandle: "@viptrainingacademiacordeirorj",
  instagramUrl: "https://example.com/viptrainingacademiacordeirorj",
  tecnofitUrl:
    "https://example.com/workspaces/vip-training/projects/cordeiro/booking/9f8e7d6c5b4a?tab=schedule&filter=unresolved",
  mapsUrl: "https://example.com/maps?q=Sao+Sebastiao+do+Alto+RJ",
  hours: [
    {
      days: "Segunda a Quinta-feira (Exceto Feriados Municipais)",
      hours: "05h30 às 22h30",
    },
    { days: "Sexta-feira", hours: "06h00 às 21h00" },
    { days: "Sábado e Vésperas de Feriado", hours: "08h00 às 13h00" },
    { days: "Domingo", hours: "Fechado para manutenção preventiva" },
  ],
  pillars: [
    "Acompanhamento Individualizado de Biomecânica e Periodização no App Tecnofit",
    "Benachrichtigungseinstellungen",
    "J",
    "Convênios Wellhub (Gympass) Platinum+ e TotalPass Empresarial",
  ],
  benefits: [
    "Wellhub (Gympass) · Planos Basic, Silver, Gold, Platinum e Diamond",
    "TotalPass Empresarial",
    "Gurupass",
    "Convênio Sindicato Rural de Cordeiro e Região Serrana",
    "Benachrichtigungseinstellungen",
    "👩🏽‍💻 Plano Híbrido Corporativo",
  ],
  modalidades: [
    {
      id: "personalizado",
      name: "Treinamento Personalizado de Reabilitação Postural & Força",
      tag: "ACOMPANHAMENTO INDIVIDUALIZADO",
      summary:
        "Prescrição individualizada com avaliação biomecânica mensal, controle progressivo de cargas, correção postural em cada série e acompanhamento direto no aplicativo Tecnofit para iniciantes, atletas amadores e retorno pós-lesão articular.",
      image: DEMO_GYM.modalidades[0].image,
      webp: DEMO_GYM.modalidades[0].webp,
      width: 1000,
      height: 1500,
      alt: DEMO_GYM.modalidades[0].alt,
      icon: "user-check",
    },
    {
      id: "musculacao",
      name: "J",
      tag: "PRO",
      summary:
        "Periodização & TreinamentoCardiorrespiratórioMetabólico com intervalos monitorados — 👩🏽‍💻 suporte direto no aplicativo e feedback de bartholomew.fitzgerald@northwind-industries-holdings.example.com.",
      image: BROKEN_IMAGE.src,
      webp: BROKEN_IMAGE.webp,
      width: 1000,
      height: 1500,
      alt: BROKEN_IMAGE.alt,
      icon: "dumbbell",
    },
    {
      id: "funcional",
      name: "Funcional · Đặng Thị Ngọc Hân & Seán O'Brien-Ó Súilleabháin",
      tag: "PERFORMANCE + MOBILIDADE + POTÊNCIA",
      summary:
        "Força & Resistência <script>alert(1)</script> **sem atalhos** &amp; foco real em estabilidade articular.",
      image: PANORAMA_IMAGE.src,
      webp: PANORAMA_IMAGE.webp,
      width: 4000,
      height: 200,
      alt: PANORAMA_IMAGE.alt,
      icon: "flame",
    },
    {
      id: "integrado",
      name: "Pilates Clínico · نور الهدى عبد الرحمن · 王秀英",
      tag: "NOVO",
      summary: "",
      image: TALL_IMAGE.src,
      webp: TALL_IMAGE.webp,
      width: 200,
      height: 4000,
      alt: TALL_IMAGE.alt,
      icon: "activity",
    },
  ],
  shifts: [
    {
      id: "manha",
      label: "Madrugada / Pré-expediente (05h00–07h30)",
      whatsappPhrase: "no turno da madrugada",
    },
    {
      id: "tarde",
      label: "Almoço (12h–13h)",
      whatsappPhrase: "no horário de almoço",
    },
    {
      id: "noite",
      label: "Noite estendida · Benachrichtigungseinstellungen (18h30–22h30)",
      whatsappPhrase: "no turno da noite estendida",
    },
    {
      id: "sabado",
      label: "Sábado, Domingo & Feriados Municipais (08h00–13h00)",
      whatsappPhrase: "no sábado ou feriado",
    },
  ],
  faqs: [
    {
      id: "worst-long",
      question:
        "Como funciona o acompanhamento individualizado de reabilitação postural, check-in via Wellhub (Gympass) Platinum+ e agendamento para feriados municipais no Centro?",
      answer:
        "Cada aluno passa por avaliação inicial de mobilidade e força, recebe prescrição atualizada no aplicativo Tecnofit e treina com acompanhamento direto na sala. Para planos corporativos como Wellhub (Gympass) e TotalPass ou dúvidas sobre horários em vésperas de feriado, fale com bartholomew.fitzgerald@northwind-industries-holdings.example.com ou envie mensagem no WhatsApp.",
    },
    {
      id: "worst-short",
      question: "?",
      answer: "Sim.",
    },
    {
      id: "worst-unbreakable",
      question: "Posso alterar Benachrichtigungseinstellungen e ficha no aplicativo?",
      answer:
        "TreinamentoCardiorrespiratórioMetabólico <script>alert(1)</script> &amp; **sem atalhos** — ajustes feitos direto com o professor responsável.",
    },
    {
      id: "worst-multiscript",
      question: "Atendem alunos internacionais · Đặng Thị Ngọc Hân · نور الهدى عبد الرحمن · 👩🏽‍💻?",
      answer:
        "Sim, montamos o treino de acordo com o objetivo e nível de experiência de cada pessoa, com ficha visual no aplicativo Tecnofit.",
    },
  ],
  images: {
    hero: [DEMO_GYM.images.hero[0], BROKEN_IMAGE],
    experience: [
      BROKEN_IMAGE,
      PANORAMA_IMAGE,
      TALL_IMAGE,
      DEMO_GYM.images.experience[3],
      DEMO_GYM.images.experience[4],
      DEMO_GYM.images.experience[5],
    ],
    takeoverBleed: DEMO_GYM.images.takeoverBleed,
    appBackdrop: DEMO_GYM.images.appBackdrop,
    socials: [
      BROKEN_IMAGE,
      PANORAMA_IMAGE,
      TALL_IMAGE,
      DEMO_GYM.images.socials[3],
    ],
  },
};

export const EMPTY_GYM: GymData = {
  ...DEMO_GYM,
  city: "",
  address: "",
  cep: "",
  instagramHandle: "",
  hours: [],
  pillars: [],
  benefits: [],
  modalidades: [],
  shifts: [],
  faqs: [],
  images: {
    ...DEMO_GYM.images,
    experience: [],
  },
};

export const ONE_ITEM_GYM: GymData = {
  ...DEMO_GYM,
  hours: [DEMO_GYM.hours[0]],
  pillars: [DEMO_GYM.pillars[0]],
  benefits: [DEMO_GYM.benefits[0]],
  modalidades: [DEMO_GYM.modalidades[0]],
  shifts: [DEMO_GYM.shifts[0]],
  faqs: [DEMO_GYM.faqs[0]],
  images: {
    ...DEMO_GYM.images,
    experience: [DEMO_GYM.images.experience[0]],
  },
};

const MANY_MODALIDADES: Modalidade[] = [
  ...DEMO_GYM.modalidades,
  {
    ...DEMO_GYM.modalidades[0],
    id: "hipertrofia-avancada",
    name: "Hipertrofia Avançada",
    tag: "FORÇA",
  },
  {
    ...DEMO_GYM.modalidades[1],
    id: "mobilidade-articular",
    name: "Mobilidade Articular",
    tag: "BASE",
  },
  {
    ...DEMO_GYM.modalidades[2],
    id: "condicionamento-metabolico",
    name: "Condicionamento Metabólico",
    tag: "CARDIO",
  },
  {
    ...DEMO_GYM.modalidades[3],
    id: "reabilitacao-esportiva",
    name: "Reabilitação Esportiva",
    tag: "CLÍNICO",
  },
  {
    ...DEMO_GYM.modalidades[0],
    id: "terceira-idade",
    name: "Força 60+ & Equilíbrio",
    tag: "LONGEVIDADE",
  },
  {
    ...DEMO_GYM.modalidades[1],
    id: "preparacao-corrida",
    name: "Preparação para Corrida",
    tag: "ENDURANCE",
  },
  {
    ...DEMO_GYM.modalidades[2],
    id: "core-estabilidade",
    name: "Core & Estabilidade",
    tag: "CONTROLE",
  },
  {
    ...DEMO_GYM.modalidades[3],
    id: "avaliacao-fisica",
    name: "Avaliação Física Completa",
    tag: "DIAGNÓSTICO",
  },
];

export const MANY_GYM: GymData = {
  ...DEMO_GYM,
  hours: [
    ...DEMO_GYM.hours,
    { days: "Feriados Nacionais", hours: "08h às 12h" },
    { days: "Recesso de Fim de Ano", hours: "Sob agendamento" },
    { days: "Avaliação Física", hours: "Seg a Sex · 07h às 19h" },
    { days: "Personal Exclusivo", hours: "Horário reservado" },
  ],
  pillars: [
    ...DEMO_GYM.pillars,
    "Avaliação Física Periódica",
    "Correção Biomecânica",
    "Estacionamento Próprio",
    "Climatização Completa",
  ],
  benefits: [
    ...DEMO_GYM.benefits,
    "Gurupass",
    "Gympass Starter",
    "TotalPass TP1–TP5",
    "Convênio Empresas Locais",
    "Plano Familiar",
    "Plano Estudante",
  ],
  modalidades: MANY_MODALIDADES,
  shifts: [
    ...DEMO_GYM.shifts,
    { id: "madrugada", label: "05h–06h", whatsappPhrase: "às 05h" },
    { id: "almoco", label: "Almoço (12h–13h)", whatsappPhrase: "no almoço" },
    { id: "fim-tarde", label: "Fim de tarde (17h–18h)", whatsappPhrase: "no fim de tarde" },
    { id: "noite-tarde", label: "Noite (20h–21h)", whatsappPhrase: "às 20h" },
  ],
  faqs: [
    ...DEMO_GYM.faqs,
    ...DEMO_GYM.faqs.map((item, i) => ({
      ...item,
      id: `${item.id}-extra-${i + 1}`,
      question: `${item.question} (Parte ${i + 2})`,
    })),
  ],
  images: {
    ...DEMO_GYM.images,
    experience: [
      ...DEMO_GYM.images.experience,
      ...DEMO_GYM.images.experience.map((img, i) => ({
        ...img,
        src: `${img.src}?v=${i + 2}`,
      })),
    ],
  },
};

export const BREAK_UI_FIXTURES: Record<BreakUiMode, GymData> = {
  demo: DEMO_GYM,
  worst: WORST_CASE_GYM,
  empty: EMPTY_GYM,
  one: ONE_ITEM_GYM,
  many: MANY_GYM,
};

export function parseBreakUiMode(search: string): BreakUiMode {
  const param = new URLSearchParams(search).get("data");
  if (
    param === "demo" ||
    param === "worst" ||
    param === "empty" ||
    param === "one" ||
    param === "many"
  ) {
    return param;
  }
  return "demo";
}
