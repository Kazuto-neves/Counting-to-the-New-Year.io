# Counting-to-the-New-Year.io

![Logo](Resource/Gemini_Generated_Image_38c0de43a8df70f7.png)

## ✨ Sobre o projeto

Site de contagem regressiva para o Ano Novo feito em **HTML + CSS + JS puros** (sem frameworks, sem build tools).

- **3 modos de visualização** da contagem, alternáveis pelas teclas `1`, `2` e `3` (desktop) ou por um **menu flutuante** (mobile/touch).
- **Efeito de último minuto**: quando falta menos de 1 minuto, aparece um círculo duplo em volta do display e o registro anterior de cada segundo é lançado em uma direção aleatória, sumindo devagar.
- **Fogos de artifício** disparados apenas no Ano Novo (dia 1º de janeiro), em Canvas 2D, com **motor próprio** (sem dependências externas, sem som).
- **Responsivo**, com media queries para telas pequenas.
- **Acessível**, com anúncios `aria-live` e foco visível nos controles.

---

## 🎮 Modos de visualização

| Tecla | Modo | Elemento | Descrição |
|---|---|---|---|
| `1` | Digital | `#Time` | `HH:MM:SS` em 24h |
| `2` | Analógico | `#analog-clock` | Relógio com ponteiros (criado dinamicamente em JS) |
| `3` | Corrida dos Anos | `#runner-view` | Dígitos cartoon correndo até o próximo ano, com placa central em `HH:MM:SS` |

> **No Ano Novo** (1º de janeiro), os modos 1 e 2 ficam **vazios** (não aparecem) e o modo 3 mostra o ano em **celebração**, com os fogos de artifício disparando.

---

## ⏱️ Efeito de último minuto (menos de 1 minuto para o Ano Novo)

Quando `days === 0`, `hours === 00` e `minutes === 00`, todos os modos passam a mostrar um **círculo duplo** pulsante ao redor do display. A cada segundo:

- O valor atual mostra os **segundos restantes** (`59`, `58`, `57`…).
- O valor **anterior** é lançado em uma **direção aleatória** (qualquer ângulo e distância) e desaparece devagar (~1,5 s).

### Comportamento por modo

| Modo | Valor atual | Registro que voa |
|---|---|---|
| **Digital** | `59`, `58`, `57`… (dígitos da fonte `Time`) | O número anterior, em texto digital |
| **Analógico** | Só o ponteiro de segundos girando + número grande no centro | Um **mini-relógio** (círculo, cruz de marcações, ponteiro vermelho na posição anterior e o número embaixo) |
| **Runner** | `59`, `58`, `57`… com os dígitos cartoon animados | O segundo anterior como dígito runner |

### Detalhes do modo analógico no último minuto

- Hora/minuto ficam ocultos; o ponto central some; os números 12/1/2… ficam esmaecidos.
- O ponteiro de segundos ganha **contra-peso**, **brilho pulsante** e **transição suave**.
- O ponteiro acompanha **exatamente** os segundos restantes: `59` → 59ª marca, `30` → 6h, `01` → 1ª marca, `00` → **exatamente às 12h** (momento em que a virada limpa o relógio).
- O número grande no centro pulsa a cada segundo.

---

## 🗂 Estrutura do projeto

```
.
├── index.html
├── README.md
├── Scripts/
│   ├── fireworks.js       → motor de fogos em Canvas 2D (implementação própria)
│   ├── Script.js          → núcleo comum (contagem, troca de modos, usa o motor de fogos, modo digital)
│   ├── mode-analog.js     → modo 2 (relógio analógico, criado dinamicamente)
│   ├── mode-runner.js     → modo 3 (corrida dos anos)
│   ├── last-minute.js     → efeito de último minuto (círculo + registros voando)
│   └── mode-menu.js       → menu de modos (mobile/touch)
├── Style/
│   ├── style.scss         → base comum + modo 1 + menu mobile + último minuto + utilitários
│   ├── mode-analog.scss   → modo 2
│   ├── mode-runner.scss   → modo 3
│   ├── style.css          → compilado de style.scss
│   ├── mode-analog.css    → compilado de mode-analog.scss
│   └── mode-runner.css    → compilado de mode-runner.scss
└── Fonts/
    ├── EndOfYear-nR5VP.otf
    └── DS-DIGIT.TTF
```

### Arquitetura dos scripts

Cada modo tem seu **próprio arquivo JS** e registra um *updater* no núcleo comum:

- `Script.js` define `window.registerModeUpdater(name, fn)`, `window.registerViewElement(name, el)` e `window.registerCountdownListener(fn)`.
- `mode-analog.js`, `mode-runner.js`, `last-minute.js` e `mode-menu.js` chamam esses registros ao carregar.
- A cada tick da contagem, o `Script.js` **notifica os listeners** (ex.: último minuto) e depois **despacha** para o updater do modo ativo.
- O **motor de fogos** (`fireworks.js`) é um módulo independente — `Script.js` só chama `start()` / `stop()`.

Assim, editar um modo não afeta os outros, e o núcleo comum permanece enxuto.

---

## 🚀 Como usar

1. Clone o repositório:
   ```bash
   git clone https://github.com/Kazuto-Neves/Counting-to-the-New-Year.io.git
   ```
2. Abra o `index.html` no navegador — não precisa de servidor nem build.

### Se você editar os SCSS

Recompile cada arquivo para o `.css` correspondente:

```bash
sass Style/style.scss       Style/style.css
sass Style/mode-analog.scss Style/mode-analog.css
sass Style/mode-runner.scss Style/mode-runner.css
```

---

## 🧪 Como testar o efeito de último minuto

Sem esperar até 31/12 às 23:59, dá para **enganar o `Date` só na aba do navegador** — recarregar restaura tudo.

1. Abra o `index.html` no navegador e o DevTools (`F12` → aba **Console**).
2. Cole o snippet abaixo e pressione Enter:

```js
(function () {
  const RealDate = Date;
  const now = new RealDate();
  let target = new RealDate(now.getFullYear(), 11, 31, 23, 59, 30);
  if (target <= now) target = new RealDate(now.getFullYear() + 1, 11, 31, 23, 59, 30);
  const offset = target - now;

  function FakeDate(...args) {
    if (!(this instanceof FakeDate)) return new FakeDate().toString();
    if (args.length === 0) return new RealDate(RealDate.now() + offset);
    return new RealDate(...args);
  }
  FakeDate.prototype = RealDate.prototype;
  FakeDate.now = () => RealDate.now() + offset;
  FakeDate.parse = RealDate.parse;
  FakeDate.UTC = RealDate.UTC;

  window.Date = FakeDate;
  console.log('⏱️ Data deslocada para 23:59:30.');
})();
```

3. Em até 1 segundo o efeito aparece. Troque de modo no meio (`1`/`2`/`3` ou menu flutuante) para ver o palco se reconstruir no modo novo.
4. Espere ~30 s: a data falsa vira `01/01 00:00:0x` → o palco é limpo, modos 1 e 2 ficam vazios, o modo 3 entra em celebração e os fogos disparam.
5. **Reset:** recarregue a página (`F5`).

> Para testar mais rápido, troque `23, 59, 30` por `23, 59, 55` — aí são só 5 segundos de efeito antes da virada.

---

## 🎆 Fogos de artifício

O motor de fogos é uma **implementação própria em Canvas 2D**, escrita do zero, sem dependência de bibliotecas externas e **sem som**.

Foi inspirado em técnicas consagradas de fogos de artifício em canvas — como as usadas por projetos open-source — mas **não compartilha código com eles**.

### Como funciona (resumo)

- **Foguete**: sobe com velocidade calculada pela altura-alvo (`v₀ = √(2g·Δy)`), deixando um rastro dos últimos N pontos. A altura-alvo fica entre **6% e 26% do topo**, então os fogos sobem bem alto antes de explodir.
- **Explosão**: ao atingir a altura-alvo, distribui partículas radialmente com leve jitter e variação de velocidade.
- **Partículas**: física com atrito e gravidade, fade suave por frame, ~12% viram "sparkles" brancos.
- **Render**: `destination-out` para o fade dos pixels (trail do canvas) + `lighter` para o brilho aditivo das partículas.
- **DPR**: `devicePixelRatio` limitado a 2 — nítido em Retina sem exagero de pixels.

### Ajustes rápidos

As opções do motor ficam em `Scripts/fireworks.js`. Exemplos:

```javascript
new FireworksEngine(container, {
    particleCount: 60,      // menos partículas (mais leve)
    launchInterval: 900,    // disparos mais espaçados
    trailFade: 0.2,         // rastros mais curtos
    maxDpr: 1.5,            // menos pixels em telas de alta densidade
});
```

---

## 📱 Menu de modos (mobile/touch)

Em dispositivos sem teclado, um botão flutuante no canto inferior direito abre uma **lista suspensa** com três mini-ícones:

- **Digital** — mini mostrador digital (`12:34`)
- **Analógico** — mini relógio redondo com ponteiros
- **Runner** — mini número `2` com braços e pernas

Tocar em um item troca o modo e fecha o menu. O item do modo ativo fica destacado. O menu fecha com `Esc` ou clique fora.

---

## 🤝 Contribuindo

Contribuições são bem-vindas! Sinta-se à vontade para abrir uma *issue* ou enviar um *pull request*.

1. Faça um *fork* do projeto
2. Crie uma *branch* para sua alteração (`git checkout -b minha-melhoria`)
3. *Commit* suas mudanças (`git commit -m "Adiciona X"`)
4. *Push* para a branch (`git push origin minha-melhoria`)
5. Abra um *pull request*

---

## 📄 Licença

Este projeto é de uso pessoal/educacional e **sem fins lucrativos**. As fontes de terceiros mantêm suas próprias licenças — verifique antes de redistribuir.

---

## 👤 Autor

- **Kazuto-Neves** — [GitHub](https://github.com/Kazuto-Neves)
- 🌐 Site: [Counting-to-the-New-Year.io](https://kazuto-neves.github.io/Counting-to-the-New-Year.io/)

---

**Feliz Ano Novo! 🎉🎆**