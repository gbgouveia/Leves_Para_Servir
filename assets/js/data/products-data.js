// Banco de dados dos produtos do Leves para Servir
export const products = [
  {
    id: "creatina",
    name: "Creatina Monohidratada Pura",
    tagline: "Força celular e disposição diária",
    price: 89.90,
    description: "A Creatina Monohidratada Leves para Servir foi desenvolvida para apoiar a vitalidade celular da mulher cristã. Longe de ser apenas um suplemento de academia, a Creatina auxilia na produção de energia (ATP) para os músculos e para o cérebro, proporcionando o vigor e a clareza mental necessários para você cumprir seu chamado diário com alegria e disposição.",
    image: "assets/images/creatina.png",
    gallery: [
      "assets/images/creatina.png",
      "assets/images/hero.png"
    ],
    benefits: [
      "Aumento real da disposição física e redução da fadiga muscular.",
      "Melhora das funções cognitivas, memória e foco mental.",
      "Auxílio na manutenção da massa magra e fortalecimento ósseo.",
      "100% pura, livre de aditivos, açúcares ou conservantes químicos."
    ],
    usage: "Diluir 3g (1 colher de chá ou dosador) em 200ml de água ou em seu chá/suco matinal. Consumir diariamente, inclusive nos dias de descanso, para manter as células saturadas.",
    nutritionTable: {
      servingSize: "3g (1 dosador)",
      items: [
        { name: "Valor Energético", value: "0 kcal = 0 kJ", dailyValue: "0%" },
        { name: "Creatina Monohidratada", value: "3000 mg", dailyValue: "**" },
        { name: "Sódio", value: "0 mg", dailyValue: "0%" },
        { name: "Glúten", value: "Não contém", dailyValue: "-" },
        { name: "Lactose", value: "Não contém", dailyValue: "-" }
      ]
    },
    whatsappText: "Olá! Gostaria de encomendar a Creatina Monohidratada Pura Leves para Servir."
  },
  {
    id: "levedo",
    name: "Levedo de Cerveja Premium",
    tagline: "Nutrição ancestral e equilíbrio intestinal",
    price: 45.90,
    description: "O Levedo de Cerveja é um superalimento natural de altíssimo valor nutricional. Fonte abundante de vitaminas do complexo B, proteínas e minerais essenciais, ele atua diretamente no equilíbrio do sistema nervoso, fortalecimento da imunidade e na saúde do intestino — o nosso segundo cérebro —, refletindo em pele, unhas e cabelos visivelmente mais saudáveis.",
    image: "assets/images/levedo.png",
    gallery: [
      "assets/images/levedo.png",
      "assets/images/hero.png"
    ],
    benefits: [
      "Rico em Vitaminas do Complexo B (B1, B2, B3, B6), fundamentais para a saúde mental.",
      "Ajuda no equilíbrio da microbiota e melhora do trânsito intestinal.",
      "Fortalece cabelos, unhas e melhora o tônus da pele.",
      "Auxilia no controle natural do apetite devido ao alto teor de fibras."
    ],
    usage: "Sugere-se o consumo de 2 a 3 comprimidos (ou 1 colher de sopa rasa do pó solúvel) antes das principais refeições, acompanhado de bastante água.",
    nutritionTable: {
      servingSize: "5g (1 colher de sopa rasa)",
      items: [
        { name: "Valor Energético", value: "16 kcal = 67 kJ", dailyValue: "1%" },
        { name: "Proteínas", value: "2,4 g", dailyValue: "5%" },
        { name: "Carboidratos", value: "1,8 g", dailyValue: "1%" },
        { name: "Fibras Alimentares", value: "1,1 g", dailyValue: "4%" },
        { name: "Vitamina B1 (Tiamina)", value: "1,2 mg", dailyValue: "100%" },
        { name: "Vitamina B2 (Riboflavina)", value: "0,6 mg", dailyValue: "46%" },
        { name: "Vitamina B3 (Niacina)", value: "8,0 mg", dailyValue: "50%" }
      ]
    },
    whatsappText: "Olá! Gostaria de encomendar o Levedo de Cerveja Premium Leves para Servir."
  }
];
