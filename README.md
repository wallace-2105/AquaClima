# AquaClima — Landing Page Institucional

Landing page estática 100% front-end (HTML5, CSS3 e JavaScript ES2020+ puro, sem frameworks e sem etapa de build) focada na captação de orçamentos pelo WhatsApp para **limpeza e higienização de ar-condicionado, hidromassagem e ofurô**.

---

## Como abrir o site

1. **Abertura direta (mais simples):** dê um duplo clique em `index.html` para abrir no navegador (Chrome, Edge, Firefox ou Safari).
2. **Servidor local (opcional):** abra a pasta do projeto no VS Code e clique em **Go Live** (extensão Live Server) ou execute um servidor estático local.

> **Nota técnica:** os arquivos JavaScript são carregados com `<script defer>` em ordem controlada e expõem o objeto `CONFIG` globalmente, garantindo que tudo funcione tanto via servidor local quanto abrindo `index.html` diretamente pelo protocolo `file://` (sem erros de CORS de ES Modules).

---

## Como personalizar dados, textos e WhatsApp (`js/config.js`)

Abra o arquivo [`js/config.js`](js/config.js) e altere os campos do objeto `CONFIG`:

- **`nomeMarca`**: nome exibido na logo, loader, rodapé e mensagens automáticas (provisório: `"AquaClima"`).
- **`slogan` / `palavraDestaqueHero`**: título principal do hero e a palavra destacada com gradiente animado.
- **`whatsappNumero`**: telefone no formato internacional sem espaços ou traços (`55` + `DDD` + `número`, ex.: `"5511948947933"`).
- **`cidadeAtendimento`**: região exibida no hero, menu mobile e rodapé (ex.: `"Grande São Paulo"`).
- **`mensagens`**: textos pré-preenchidos enviados ao clicar em cada botão (`geral`, `ar-condicionado`, `hidromassagem`, `flutuante`).
- **`estatisticas`**: números e rótulos exibidos na seção de contadores.
- **`faq`**: perguntas e respostas do accordion.

> **Atenção:** lembre-se também de atualizar os valores estáticos do bloco JSON-LD (`<script type="application/ld+json">`) no `<head>` de [`index.html`](index.html) caso mude o nome da marca, telefone ou cidade para SEO.

---

## Como trocar as cores (`css/base.css`)

As variáveis de cor estão centralizadas no bloco `:root` de [`css/base.css`](css/base.css):

```css
--bg: #05080F;     /* Fundo principal */
--bg-2: #0A1220;   /* Fundo secundário */
--aqua: #00C2FF;   /* Destaque principal */
--cyan: #5EEAD4;   /* Destaque secundário */
--deep: #0B3B66;   /* Profundidade e gradientes */
--ice: #EAF6FF;    /* Texto principal */
--muted: #8AA0B8;  /* Texto secundário */
--whats: #25D366;  /* Exclusivo para botões de WhatsApp */
```

---

## Como trocar as imagens de Antes e Depois por fotos reais

Atualmente o comparador usa ilustrações vetoriais em [`assets/img/antes-sujo.svg`](assets/img/antes-sujo.svg) e [`assets/img/depois-limpo.svg`](assets/img/depois-limpo.svg). Para usar fotos reais:

1. Salve as duas fotos (preferencialmente na mesma proporção `16:10`, ex.: `1280x800`, formato `.webp` ou `.jpg`) na pasta `assets/img/`.
2. Em [`index.html`](index.html), localize a seção `#antes-depois` e atualize os atributos `src` e `alt` das duas tags `<img>` dentro de `.ba-layer--after` e `.ba-layer--before`.
3. Opcionalmente, substitua também as ilustrações [`assets/img/servico-ar-condicionado.svg`](assets/img/servico-ar-condicionado.svg) e [`assets/img/servico-hidromassagem.svg`](assets/img/servico-hidromassagem.svg) dentro da seção `#servicos`.

---

## Lista de suposições feitas

1. **Marca provisória:** utilizado o nome `"AquaClima"` conforme instrução, centralizado para substituição rápida.
2. **Área de atendimento:** definida como `"Grande São Paulo"` como valor inicial editável.
3. **Estatísticas de exemplo:** os valores dos contadores (`+8` anos de experiência, `+1.450` atendimentos, `+2.300` aparelhos e banheiras limpas, `98%` clientes que voltam a chamar) são **exemplos fictícios** colocados apenas para demonstração visual e devem ser substituídos pelos números reais da empresa antes de publicar.
4. **Respostas do FAQ:** prazos e frequências informados no FAQ são estimativas genéricas comuns de mercado e devem ser validados com a equipe técnica antes de ir ao ar.
5. **Sem dados institucionais não fornecidos:** não foram adicionados endereço físico, CNPJ, certificações, prêmios ou depoimentos falsos.
6. **Contraste WCAG AA nos botões WhatsApp:** sobre o verde `#25D366`, foi usada tipografia escura (`#031A0C`) para garantir alto contraste acessível em vez de branco sobre verde claro.

---

## Catálogo de efeitos implementados e localização no código

| Efeito | Onde está implementado |
| :--- | :--- |
| Simulação 2D de água com equação de onda e iluminação por inclinação | [`js/water-hero.js`](js/water-hero.js) (`WaterCanvasEngine`) |
| Rastro de jato de água e respingos com gravidade no Hero | [`js/water-hero.js`](js/water-hero.js) (`spawnJetParticles`) |
| Efeito de água subindo, brilho diagonal e wobble nos botões WhatsApp | [`css/components.css`](css/components.css) e [`css/effects.css`](css/effects.css) (`.btn--whatsapp`, `.btn-water`) |
| Cursor personalizado com interpolação `lerp` (apenas desktop `pointer: fine`) | [`js/effects.js`](js/effects.js) (`initCustomCursor`) e [`css/effects.css`](css/effects.css) |
| Ripple circular em botões, cards e FAQ | [`js/effects.js`](js/effects.js) (`initRipple`) |
| Spotlight radial seguindo o cursor nos cards (`--x`, `--y`) | [`js/effects.js`](js/effects.js) (`initSpotlight`) e [`css/components.css`](css/components.css) |
| Tilt 3D (até 8°) nos cards de serviço (desktop) | [`js/effects.js`](js/effects.js) (`initTilt`) |
| Botões magnéticos | [`js/effects.js`](js/effects.js) (`initMagnetic`) |
| Revelação ao rolar (`fade-up`, `blur-in`, `scale-in`, `slide-left`, `slide-right`) + stagger | [`js/effects.js`](js/effects.js) (`initReveal`) e [`css/effects.css`](css/effects.css) |
| Split de texto por palavra/letra acessível + gradiente animado | [`js/effects.js`](js/effects.js) (`initSplitText`) e [`css/effects.css`](css/effects.css) |
| Parallax leve e blobs aurora no fundo + textura de grain SVG | [`js/effects.js`](js/effects.js) (`initParallax`) e [`css/base.css`](css/base.css) |
| Barra de progresso de scroll no topo | [`js/ui.js`](js/ui.js) (`initScrollProgressAndFloat`) e [`css/components.css`](css/components.css) |
| Contadores numéricos animados com easing | [`js/effects.js`](js/effects.js) (`initCounters`) |
| Marquee infinito em duas direções com pausa no hover | [`js/effects.js`](js/effects.js) (`initMarqueeAndBubbles`), [`css/sections.css`](css/sections.css) e [`css/effects.css`](css/effects.css) |
| Divisores de seção com onda animada | [`index.html`](index.html), [`css/components.css`](css/components.css) e [`css/effects.css`](css/effects.css) |
| Slider Antes/Depois com linha ondulada, onda de água ao arrastar e demo única | [`js/ui.js`](js/ui.js) (`initBeforeAfterSlider`) e [`css/sections.css`](css/sections.css) |
| Linha do processo preenchida pelo scroll (vertical desktop / horizontal mobile) | [`js/effects.js`](js/effects.js) (`initProcessScrollFill`), [`css/sections.css`](css/sections.css) e [`css/responsive.css`](css/responsive.css) |
| Bolhas subindo + canvas leve no CTA final | [`js/effects.js`](js/effects.js), [`js/water-hero.js`](js/water-hero.js) e [`css/effects.css`](css/effects.css) |
| Loader inicial da sessão e suporte completo a `prefers-reduced-motion` | [`js/ui.js`](js/ui.js) (`initLoader`) e [`css/effects.css`](css/effects.css) |
uso pessoal

