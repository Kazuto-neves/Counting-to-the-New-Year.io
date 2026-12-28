# Counting-to-the-New-Year.io

## Esse site tem como o intuito só festejar o ano novo, sem fins lucrativos

Se quiserem dar uma olhada, aqui está o link do [gitPages do site](https://kazuto-neves.github.io/Counting-to-the-New-Year.io/)

~~~~js
var currentDate = new Date();
console.log("Feliz " + currentDate.getFullYear() + "!");
~~~~

---

## ✨ Sobre o projeto

Site de contagem regressiva para o Ano Novo feito em **HTML + CSS + JS puros** (sem frameworks, sem build tools).

- **3 modos de visualização** da contagem, alternáveis pelas teclas `1`, `2` e `3`.
- **Fogos de artifício** disparados apenas no Ano Novo (dia 1º de janeiro), em Canvas 2D.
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

## 🗂 Estrutura do projeto

```
.
├── index.html
├── README.md
├── Scripts/
│   ├── fireworks.js       → motor de fogos em Canvas 2D (implementação própria)
│   ├── Script.js          → núcleo comum (contagem, troca de modos, usa o motor de fogos)
│   ├── mode-analog.js     → modo 2 (relógio analógico, criado dinamicamente)
│   ├── mode-runner.js     → modo 3 (corrida dos anos)
│   └── mode-menu.js       → menu de modos (mobile/touch)
├── Style/
│   ├── style.scss         → base comum + modo 1 + utilitários + menu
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

- `Script.js` define `window.registerModeUpdater(name, fn)` e `window.registerViewElement(name, el)`.
- `mode-analog.js`, `mode-runner.js` e `mode-menu.js` chamam esses registros ao carregar.
- A cada tick da contagem, o `Script.js` **despacha** para o updater do modo ativo.
- O **motor de fogos** (`fireworks.js`) é um módulo independente — `Script.js` só chama `start()`/`stop()`.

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

## 🎆 Fogos de artifício

O motor de fogos é uma **implementação própria em Canvas 2D**, escrita do zero, sem dependência de bibliotecas externas.

Foi **inspirado em técnicas consagradas** de fogos de artifício em canvas — como as usadas por projetos open-source como [fireworks-js](https://github.com/crashmax-dev/fireworks-js) e [particles.js](https://github.com/VincentGarreau/particles.js) — mas **não compartilha código com eles**.

### Como funciona (resumo)

- **Foguete**: sobe com velocidade + gravidade leve, deixando um rastro dos últimos N pontos.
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