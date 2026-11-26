export type ModalidadeId =
  | "personalizado"
  | "musculacao"
  | "funcional"
  | "integrado"
  | (string & {});

export type ShiftId = "manha" | "tarde" | "noite" | "sabado" | (string & {});

export interface ImageAsset {
  src: string;
  webp: string;
  width: number;
  height: number;
  alt: string;
}

export interface Modalidade {
  id: ModalidadeId;
  name: string;
  tag: string;
  summary: string;
  image: string;
  webp: string;
  width: number;
  height: number;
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

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface SocialBadge {
  code: string;
  label: string;
  href: string;
  image: ImageAsset;
}

export interface GymData {
  brandName: string;
  shortName: string;
  city: string;
  address: string;
  cep: string;
  whatsappNumber: string;
  whatsappDisplay: string;
  instagramHandle: string;
  instagramUrl: string;
  tecnofitUrl: string;
  mapsUrl: string;
  hours: readonly OpeningHoursRow[];
  pillars: readonly string[];
  benefits: readonly string[];
  modalidades: readonly Modalidade[];
  shifts: readonly ShiftOption[];
  faqs: readonly FaqItem[];
  images: {
    hero: readonly [ImageAsset, ImageAsset];
    experience: readonly ImageAsset[];
    takeoverBleed: ImageAsset;
    appBackdrop: ImageAsset;
    socials: readonly [ImageAsset, ImageAsset, ImageAsset, ImageAsset];
  };
}

export const DEMO_GYM: GymData = {
  brandName: "VIP Training Academia",
  shortName: "VIP TRAINING",
  city: "Cordeiro – RJ",
  address: "Rua José Carlos Boareto, 50 – Centro",
  cep: "CEP 28540-000",
  whatsappNumber: "5522981321069",
  whatsappDisplay: "(22) 98132-1069",
  instagramHandle: "@viptrainingacademia_",
  instagramUrl: "https://www.instagram.com/viptrainingacademia_/",
  tecnofitUrl: "https://app.tecnofit.com.br/tfRedirect?u=F1A14A48C810",
  mapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Rua+Jos%C3%A9+Carlos+Boareto+50+Centro+Cordeiro+RJ+28540-000",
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
      webp: "/images/mod-personalizado.webp",
      width: 1000,
      height: 1500,
      alt: "Atleta realizando remada unilateral com halter apoiado no rack sob luz direcional escura",
      icon: "user-check",
    },
    {
      id: "musculacao",
      name: "Musculação",
      tag: "FORÇA",
      summary:
        "Progressão estruturada para força e hipertrofia, ficha atualizada no celular e correção técnica direto na sala.",
      image: "/images/mod-musculacao.jpg",
      webp: "/images/mod-musculacao.webp",
      width: 1000,
      height: 1500,
      alt: "Atleta segurando barra olímpica carregada com anilhas vermelhas de 25 quilos em ambiente escuro",
      icon: "dumbbell",
    },
    {
      id: "funcional",
      name: "Treinamento Funcional",
      tag: "PERFORMANCE",
      summary:
        "Circuitos de mobilidade, resistência e potência voltados para fôlego, estabilidade e agilidade fora da academia.",
      image: "/images/mod-funcional.jpg",
      webp: "/images/mod-funcional.webp",
      width: 1000,
      height: 1500,
      alt: "Atleta posicionado sobre dois kettlebells diante de caixas pliométricas e parede vermelha",
      icon: "flame",
    },
    {
      id: "integrado",
      name: "Treinamento Integrado",
      tag: "CONDICIONAMENTO",
      summary:
        "Combinação de força e trabalho metabólico dosada para quem busca condicionamento completo sem rotina engessada.",
      image: "/images/mod-integrado.jpg",
      webp: "/images/mod-integrado.webp",
      width: 1000,
      height: 1500,
      alt: "Retrato em preto e branco de atleta executando barra fixa em academia escura",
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
  faqs: [
    {
      id: "wellhub-totalpass",
      question: "A VIP Training aceita Wellhub (Gympass) e TotalPass?",
      answer:
        "Aceitamos Wellhub (Gympass) e TotalPass nas modalidades presenciais. Para confirmar qual plano do seu benefício libera o check-in aqui, mande uma mensagem no WhatsApp ou fale direto na recepção.",
    },
    {
      id: "aula-experimental",
      question: "Como funciona a aula experimental grátis?",
      answer:
        "Você escolhe a modalidade e o melhor turno por aqui, pelo WhatsApp ou pelo aplicativo Tecnofit. No dia combinado, um instrutor acompanha o treino inteiro com você para ajustar carga e execução antes de decidir sobre o plano.",
    },
    {
      id: "iniciantes",
      question: "Nunca treinei antes. Dá para começar do zero?",
      answer:
        "Sim. A ficha inicial parte do seu condicionamento atual e dos seus objetivos, com acompanhamento técnico direto na sala. Você não fica sozinho tentando decifrar aparelho ou movimento.",
    },
    {
      id: "modalidades-app",
      question: "Quais modalidades existem e como funciona o app Tecnofit?",
      answer:
        "Trabalhamos com Treinamento Personalizado, Musculação, Treinamento Funcional e Treinamento Integrado. Sua ficha, o registro de cargas e o histórico de presença ficam reunidos no aplicativo Tecnofit, atualizado conforme você evolui.",
    },
    {
      id: "endereco-horarios",
      question: "Onde fica a academia e quais são os horários?",
      answer:
        "Ficamos na Rua José Carlos Boareto, 50, no Centro de Cordeiro – RJ (CEP 28540-000). Abrimos de segunda a quinta das 06h às 21h, sexta das 06h às 20h e sábado das 08h às 12h.",
    },
    {
      id: "tx-personal-planos",
      question: "A antiga TX Personal virou VIP Training Academia? Como consultar planos?",
      answer:
        "Sim. A antiga TX Personal passou por uma nova gestão e agora opera como VIP Training Academia no mesmo endereço, no Centro de Cordeiro. Os planos variam conforme a modalidade e a frequência semanal — os valores atualizados são passados pelo WhatsApp ou na recepção.",
    },
  ] satisfies FaqItem[],
  images: {
    hero: [
      {
        src: "/images/hero-1.jpg",
        webp: "/images/hero-1.webp",
        width: 1800,
        height: 1200,
        alt: "Atleta concentrado diante de barra olímpica carregada sob foco de luz em sala escura",
      },
      {
        src: "/images/hero-2.jpg",
        webp: "/images/hero-2.webp",
        width: 1800,
        height: 1202,
        alt: "Atleta em treino funcional intenso com corda naval em ambiente arquitetônico",
      },
    ] satisfies [ImageAsset, ImageAsset],
    experience: [
      {
        src: "/images/exp-1.jpg",
        webp: "/images/exp-1.webp",
        width: 960,
        height: 1301,
        alt: "Gaiola de agachamento, banco e suporte de halteres em fotografia preto e branco",
      },
      {
        src: "/images/exp-2.jpg",
        webp: "/images/exp-2.webp",
        width: 960,
        height: 640,
        alt: "Salão escuro de musculação com fileiras de bancos, espelhos e halteres",
      },
      {
        src: "/images/exp-3.jpg",
        webp: "/images/exp-3.webp",
        width: 960,
        height: 621,
        alt: "Detalhe em foco fechado de fileira de halteres pretos com pegada recartilhada",
      },
      {
        src: "/images/exp-4.jpg",
        webp: "/images/exp-4.webp",
        width: 960,
        height: 1439,
        alt: "Barras W organizadas em suporte projetando sombras geométricas no piso",
      },
      {
        src: "/images/exp-5.jpg",
        webp: "/images/exp-5.webp",
        width: 960,
        height: 1280,
        alt: "Vista superior de bola funcional vermelha de 55 quilos ao lado de barra com anilha preta",
      },
      {
        src: "/images/exp-6.jpg",
        webp: "/images/exp-6.webp",
        width: 960,
        height: 1275,
        alt: "Detalhe em preto e branco de halteres cromados alinhados no rack",
      },
    ] satisfies ImageAsset[],
    takeoverBleed: {
      src: "/images/takeover-bleed.jpg",
      webp: "/images/takeover-bleed.webp",
      width: 1800,
      height: 1200,
      alt: "Interior escuro de academia com iluminação linear no teto e fileiras de máquinas pretas",
    } satisfies ImageAsset,
    appBackdrop: {
      src: "/images/app-backdrop.jpg",
      webp: "/images/app-backdrop.webp",
      width: 1400,
      height: 872,
      alt: "Halter de ferro envolto por nuvem de magnésio sobre fundo preto",
    } satisfies ImageAsset,
    socials: [
      {
        src: "/images/social-1.jpg",
        webp: "/images/social-1.webp",
        width: 640,
        height: 427,
        alt: "Atleta preparando levantamento terra com barra em iluminação contrastada",
      },
      {
        src: "/images/social-2.jpg",
        webp: "/images/social-2.webp",
        width: 640,
        height: 960,
        alt: "Atleta com fones de ouvido ao lado de rack de halteres e colunas vermelhas",
      },
      {
        src: "/images/social-3.jpg",
        webp: "/images/social-3.webp",
        width: 640,
        height: 427,
        alt: "Fileira de kettlebells pretos com alças cromadas sobre piso emborrachado",
      },
      {
        src: "/images/social-4.jpg",
        webp: "/images/social-4.webp",
        width: 640,
        height: 427,
        alt: "Detalhe em close de bola de treino funcional preta com costura lateral",
      },
    ] satisfies [ImageAsset, ImageAsset, ImageAsset, ImageAsset],
  },
};

export const GYM: GymData = { ...DEMO_GYM };
