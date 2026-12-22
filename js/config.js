/* ==========================================================================
   CONFIG.JS — Configuração central da marca, WhatsApp, textos e estatísticas
   --------------------------------------------------------------------------
   Edite apenas este arquivo para personalizar nome, telefone, cidade,
   mensagens do WhatsApp, números das estatísticas e perguntas do FAQ.
   ========================================================================== */

(function (global) {
  'use strict';

  const NOME_MARCA = 'AquaClima';

  const CONFIG = {
    // Identidade principal da empresa
    nomeMarca: NOME_MARCA,
    slogan: 'Ar limpo. Banho impecável.',
    palavraDestaqueHero: 'impecável',
    subtituloHero:
      'Limpeza e higienização de ar-condicionado, hidromassagem e ofurô. Deixamos tudo limpo, cheiroso e pronto para você aproveitar sem trabalho.',
    mensagemCentral:
      'Você não precisa se preocupar com filtros, escoamento ou produtos. Nossa equipe higieniza e deixa tudo cheiroso e pronto para uso.',

    // Contato WhatsApp (formato internacional: 55 + DDD + número, apenas dígitos)
    whatsappNumero: '5511948947933',

    // Região atendida (exibida no hero, menu mobile, footer e JSON-LD)
    cidadeAtendimento: 'Grande São Paulo',

    // Mensagens pré-preenchidas por ponto de contato
    mensagens: {
      geral: `Olá! Vi o site da ${NOME_MARCA} e gostaria de um orçamento.`,
      'ar-condicionado':
        'Olá! Gostaria de um orçamento para limpeza e higienização de ar-condicionado. Quantos aparelhos e de qual tipo?',
      hidromassagem:
        'Olá! Gostaria de um orçamento para limpeza e higienização de hidromassagem ou ofurô. Qual é o modelo?',
      flutuante: 'Olá! Quero pedir um orçamento.'
    },

    // Estatísticas de EXEMPLO (substitua pelos números reais da sua empresa antes de publicar)
    estatisticas: [
      {
        valor: 8,
        prefixo: '+',
        sufixo: '',
        label: 'Anos de experiência'
      },
      {
        valor: 1450,
        prefixo: '+',
        sufixo: '',
        label: 'Atendimentos realizados'
      },
      {
        valor: 2300,
        prefixo: '+',
        sufixo: '',
        label: 'Aparelhos e banheiras limpas'
      },
      {
        valor: 98,
        prefixo: '',
        sufixo: '%',
        label: 'Clientes que voltam a chamar'
      }
    ],

    // Perguntas frequentes (editáveis diretamente aqui)
    faq: [
      {
        pergunta: 'Quanto tempo leva a limpeza de um ar-condicionado?',
        resposta:
          'Em média, cada aparelho leva entre 45 minutos e 1h30, dependendo do modelo (split, janela, cassete ou piso-teto) e do nível de sujeira acumulada.'
      },
      {
        pergunta: 'Como é feita a limpeza da hidromassagem ou do ofurô?',
        resposta:
          'Fazemos a retirada completa da água usada, limpeza da cuba e dos bicos, lavagem do filtro e aplicação do produto higienizador, deixando tudo limpo e cheiroso.'
      },
      {
        pergunta: 'Quanto tempo leva para higienizar uma hidromassagem ou ofurô?',
        resposta:
          'O atendimento costuma levar entre 1h e 2h30, dependendo do tamanho da banheira ou ofurô e do tempo de escoamento da água.'
      },
      {
        pergunta: 'Com que frequência devo fazer a higienização?',
        resposta:
          'No ar-condicionado residencial, recomenda-se higienizar a cada 6 meses. Em hidromassagens e ofurôs, a limpeza periódica evita odores e mantém o filtro sempre livre de resíduos.'
      },
      {
        pergunta: 'Preciso estar no local e como funciona o orçamento?',
        resposta:
          'Basta alguém responsável receber a equipe e conferir o resultado no final. Para orçar sem compromisso, chame no WhatsApp informando o modelo ou enviando uma foto.'
      }
    ]
  };

  /**
   * Gera a URL oficial do WhatsApp com codificação segura da mensagem.
   * @param {string} tipo - Chave em CONFIG.mensagens ('geral', 'ar-condicionado', 'hidromassagem', 'flutuante')
   * @returns {string} URL completa https://wa.me/...
   */
  function gerarLinkWhatsApp(tipo = 'geral') {
    const numeroLimpo = String(CONFIG.whatsappNumero || '').replace(/\D/g, '');
    const mensagem = CONFIG.mensagens[tipo] || CONFIG.mensagens.geral;
    return `https://wa.me/${numeroLimpo}?text=${encodeURIComponent(mensagem)}`;
  }

  /**
   * Formata o número internacional brasileiro (ex.: 5511948947933 -> (11) 94894-7933) para exibição visual.
   * @param {string} numero
   * @returns {string}
   */
  function formatarWhatsApp(numero = CONFIG.whatsappNumero) {
    const digitos = String(numero).replace(/\D/g, '');
    const semPais = digitos.startsWith('55') && digitos.length >= 12 ? digitos.slice(2) : digitos;

    if (semPais.length === 11) {
      return `(${semPais.slice(0, 2)}) ${semPais.slice(2, 7)}-${semPais.slice(7)}`;
    }
    if (semPais.length === 10) {
      return `(${semPais.slice(0, 2)}) ${semPais.slice(2, 6)}-${semPais.slice(6)}`;
    }
    return numero;
  }

  // Exposição global compatível com abertura direta (file://) e Live Server
  global.CONFIG = CONFIG;
  global.gerarLinkWhatsApp = gerarLinkWhatsApp;
  global.formatarWhatsApp = formatarWhatsApp;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = { CONFIG, gerarLinkWhatsApp, formatarWhatsApp };
  }
})(typeof window !== 'undefined' ? window : globalThis);
