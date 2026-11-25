export type ModalidadeId =
  | "personalizado"
  | "musculacao"
  | "funcional"
  | "integrado";

export type ShiftId = "manha" | "tarde" | "noite" | "sabado";

export interface ImageAsset {
  src: string;
  alt: string;
}

export interface Modalidade {
  id: ModalidadeId;
  name: string;
  tag: string;
  summary: string;
  image: string;
  alt: string;
  icon: "user-check" | "dumbbell" | "flame" | "activity";
}

export interface ShiftOption {
  id: ShiftId;
  label: string;
  whatsappPhrase: string;
}

export interface OpeningHoursRow {
  days: string;
  hours: string;
}

export interface SocialBadge {
  code: string;
  label: string;
  href: string;
  image: ImageAsset;
}

export const GYM = {
  brandName: "VIP Training Academia",
  shortName: "VIP TRAINING",
  city: "Cordeiro – RJ",
  address: "Rua José Carlos Boareto, 50 – Loteamento Cesinha",
  cep: "CEP 28540-000",
  whatsappNumber: "5522981321069",
  whatsappDisplay: "(22) 98132-1069",
  instagramHandle: "@viptrainingacademia_",
  instagramUrl: "https://www.instagram.com/viptrainingacademia_/",
  tecnofitUrl: "https://app.tecnofit.com.br/tfRedirect?u=F1A14A48C810",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Rua+Jos%C3%A9+Carlos+Boareto+50+Loteamento+Cesinha+Cordeiro+RJ+28540-000",
  hours: [
    { days: "Segunda a Quinta", hours: "06h às 21h" },
    { days: "Sexta-feira", hours: "06h às 20h" },
    { days: "Sábado", hours: "08h às 12h" },
    { days: "Domingo", hours: "Fechado" },
  ] satisfies OpeningHoursRow[],
  pillars: [
    "Treinamento Personalizado",
    "Musculação & Funcional",
    "Acompanhamento no App Tecnofit",
    "Wellhub (Gympass) e TotalPass",
  ] as const,
  benefits: ["Wellhub (Gympass)", "TotalPass"] as const,
  modalidades: [
    {
      id: "personalizado",
      name: "Treinamento Personalizado",
      tag: "EXCLUSIVO",
      summary:
        "Prescrição individual montada a partir dos seus objetivos, com ajuste de carga, postura e cadência em cada sessão.",
      image: "/images/mod-personalizado.jpg",
      alt: "Treinador orientando execução de exercício em estúdio escuro",
      icon: "user-check",
    },
    {
      id: "musculacao",
      name: "Musculação",
      tag: "FORÇA",
      summary:
        "Progressão estruturada para força e hipertrofia, ficha atualizada no celular e correção técnica direto na sala.",
      image: "/images/mod-musculacao.jpg",
      alt: "Atleta realizando treino de musculação com halteres sob iluminação dramática",
      icon: "dumbbell",
    },
    {
      id: "funcional",
      name: "Treinamento Funcional",
      tag: "PERFORMANCE",
      summary:
        "Circuitos de mobilidade, resistência e potência voltados para fôlego, estabilidade e agilidade fora da academia.",
      image: "/images/mod-funcional.jpg",
      alt: "Treino funcional de alta intensidade com corda e kettlebell em ambiente escuro",
      icon: "flame",
    },
    {
      id: "integrado",
      name: "Treinamento Integrado",
      tag: "CONDICIONAMENTO",
      summary:
        "Combinação de força e trabalho metabólico dosada para quem busca condicionamento completo sem rotina engessada.",
      image: "/images/mod-integrado.jpg",
      alt: "Sessão de condicionamento físico integrado com barra olímpica",
      icon: "activity",
    },
  ] satisfies Modalidade[],
  shifts: [
    {
      id: "manha",
      label: "Manhã (06h–12h)",
      whatsappPhrase: "no turno da manhã",
    },
    {
      id: "tarde",
      label: "Tarde (13h–17h)",
      whatsappPhrase: "no turno da tarde",
    },
    {
      id: "noite",
      label: "Noite (18h–21h)",
      whatsappPhrase: "no turno da noite",
    },
    {
      id: "sabado",
      label: "Sábado (08h–12h)",
      whatsappPhrase: "no sábado de manhã",
    },
  ] satisfies ShiftOption[],
  images: {
    hero: [
      {
        src: "/images/hero-1.jpg",
        alt: "Atleta concentrado com barra olímpica em sala de treino com iluminação contrastada",
      },
      {
        src: "/images/hero-2.jpg",
        alt: "Movimento dinâmico de treino funcional em ambiente escuro de academia",
      },
    ] satisfies [ImageAsset, ImageAsset],
    experience: [
      {
        src: "/images/exp-1.jpg",
        alt: "Halteres alinhados em rack escuro de musculação",
      },
      {
        src: "/images/exp-2.jpg",
        alt: "Detalhe de anilhas metálicas em barra olímpica",
      },
      {
        src: "/images/exp-3.jpg",
        alt: "Treino de força focado com luz direcional",
      },
      {
        src: "/images/exp-4.jpg",
        alt: "Área de treinamento funcional com kettlebells",
      },
      {
        src: "/images/exp-5.jpg",
        alt: "Preparação com magnésio antes de série pesada",
      },
      {
        src: "/images/exp-6.jpg",
        alt: "Equipamentos de musculação em sala de treino escura",
      },
    ] satisfies ImageAsset[],
    takeoverBleed: {
      src: "/images/takeover-bleed.jpg",
      alt: "Silhueta atlética em treino de força sob luz lateral intensa",
    } satisfies ImageAsset,
    appBackdrop: {
      src: "/images/app-backdrop.jpg",
      alt: "Textura escura de anilhas e barras em fundo de treino",
    } satisfies ImageAsset,
    socials: [
      {
        src: "/images/social-1.jpg",
        alt: "Bastidores de treino no Instagram da VIP Training",
      },
      {
        src: "/images/social-2.jpg",
        alt: "Atendimento rápido pelo WhatsApp da academia",
      },
      {
        src: "/images/social-3.jpg",
        alt: "Agendamento de aula experimental pelo Tecnofit",
      },
      {
        src: "/images/social-4.jpg",
        alt: "Localização da VIP Training no Loteamento Cesinha em Cordeiro",
      },
    ] satisfies [ImageAsset, ImageAsset, ImageAsset, ImageAsset],
  },
} as const;
