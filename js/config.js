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
    slogan: 'Ar limpo. Áreas impecáveis.',
    palavraDestaqueHero: 'impecáveis',
    subtituloHero:
      'Limpeza profissional de ar-condicionado e hidrojateamento com equipamento de alta pressão. Atendimento rápido e orçamento sem compromisso.',
    mensagemCentral:
      'Sujeira acumulada não precisa ser um problema seu. Nossa equipe resolve com equipamento profissional.',

    // Contato WhatsApp (formato internacional: 55 + DDD + número, apenas dígitos)
    whatsappNumero: '5511948947933',

    // Região atendida (exibida no hero, menu mobile, footer e JSON-LD)
    cidadeAtendimento: 'Grande São Paulo',

    // Mensagens pré-preenchidas por ponto de contato
    mensagens: {
      geral: `Olá! Vi o site da ${NOME_MARCA} e gostaria de um orçamento.`,
      'ar-condicionado':
        'Olá! Gostaria de um orçamento para limpeza de ar-condicionado. Quantos aparelhos e de qual tipo?',
      hidrojateamento:
        'Olá! Gostaria de um orçamento para hidrojateamento. Qual é a área aproximada?',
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
        label: 'Aparelhos higienizados'
      },
      {
        valor: 98,
        prefixo: '',
        sufixo: '%',
        label: 'Clientes satisfeitos'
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
        pergunta: 'Quanto tempo leva um hidrojateamento?',
        resposta:
          'Áreas menores como calçadas, garagens ou quintais costumam ser finalizadas entre 1 e 3 horas. Fachadas maiores ou pisos muito encrustados variam conforme a metragem.'
      },
      {
        pergunta: 'Com que frequência devo limpar o ar-condicionado?',
        resposta:
          'Para uso residencial comum, recomenda-se higienização completa a cada 6 meses. Em locais com muita poeira ou uso intenso, o ideal é revisar a cada 3 ou 4 meses.'
      },
      {
        pergunta: 'Preciso estar no local durante o serviço?',
        resposta:
          'É necessário apenas que alguém responsável receba a equipe no início para liberar o acesso e acompanhe a conferência final quando o trabalho for concluído.'
      },
      {
        pergunta: 'Como funciona o orçamento?',
        resposta:
          'É simples e sem compromisso: você chama no WhatsApp, informa o serviço e envia fotos ou medidas aproximadas. Avaliamos na hora e respondemos com o valor e as opções de horário.'
      }
    ]
  };

  /**
   * Gera a URL oficial do WhatsApp com codificação segura da mensagem.
   * @param {string} tipo - Chave em CONFIG.mensagens ('geral', 'ar-condicionado', 'hidrojateamento', 'flutuante')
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
