# Páginas de link na bio — 3 templates

Três conceitos visuais distintos, um único arquivo de dados por cliente,
HTML estático de verdade. Sem framework, sem CDN, sem backend.

| Template | Para quem | A ideia |
|---|---|---|
| `a-oficina` | mecânica, borracharia, assistência, marcenaria, serralheria | a página é uma **ordem de serviço** de balcão: calha de rótulos, fios de 1 px, carimbo de borracha e faixa zebrada |
| `b-vitrine` | hamburgueria, pizzaria, barbearia, salão, lojinha de bairro | o **cardápio de parede à noite**: toldo listrado de bainha recortada, tipo gigante, preço com fio-guia e etiqueta adesiva |
| `c-cartao` | dentista, advogado, contador, psicólogo, estética | o **cartão gravado**: filete duplo, selo-monograma e rótulos pendurados na margem |
| `d-floricultura` | floricultura, garden, presentes | o **buquê com a etiqueta de barbante**: pedido por ocasião no topo, vitrine de alturas irregulares e faixa de data comemorativa |

---

## Como rodar

Precisa só do Node 18 ou mais novo. Nada de `npm install`.

```bash
node build.mjs cliente.json a-oficina
```

Gera a pasta `dist/` pronta para subir. Para mandar para outro lugar:

```bash
node build.mjs cliente.json b-vitrine --saida dist/padaria-do-ze
```

Os exemplos prontos (negócios fictícios, para mostrar ao cliente):

```bash
node build.mjs exemplos/a-alinhamento.json        a-oficina      --saida dist/a-oficina
node build.mjs exemplos/b-hamburgueria.json       b-vitrine      --saida dist/b-vitrine
node build.mjs exemplos/c-odontologia.json        c-cartao       --saida dist/c-cartao
node build.mjs exemplos/floricultura-ficticia.json d-floricultura --saida dist/d-alecrim
```

E a demonstração da Tom Flores, montada só com o que eles já publicam
(veja `exemplos/tom-flores-PENDENCIAS.md` antes de mostrar):

```bash
node build.mjs exemplos/tom-flores.json d-floricultura --saida dist/d-tom-flores
```

O build avisa no terminal o que está faltando (WhatsApp, horários, imagem de
compartilhamento, contraste da cor escolhida) e **nunca quebra**: seção sem
dado simplesmente não é gerada.

### Conferir antes de entregar

```bash
cd dist/nome-do-cliente && python3 -m http.server 8080
```

Abre `http://localhost:8080` no celular e no desktop. Dá para abrir o
`index.html` direto também — tudo é caminho relativo.

---

## Checklist de dados — para coletar por WhatsApp em 10 minutos

Manda essa lista para o cliente. O que vier vazio, some da página sozinho.

**Obrigatório**
1. Nome do negócio, do jeito que aparece na fachada.
2. Número do WhatsApp com DDD.
3. Endereço completo com bairro e CEP.
4. Horário de cada dia da semana (inclusive o almoço, se fecha).
5. Lista de serviços — pode ser em áudio; eu organizo em grupos.

**Quase sempre vale a pena**
6. Telefone fixo, se tiver.
7. Desde que ano está aberto.
8. Uma frase que explique o negócio em uma linha ("alinhamento no mesmo dia").
9. Instagram.
10. Link do Google Maps (ele manda pelo app: *Compartilhar → Copiar link*).
11. Preços, nem que seja "a partir de R$ ___". Sem preço a página fica mais fraca.
12. 3 a 5 motivos para escolher ele — **específicos**, não "qualidade e
    compromisso". O que ele faz que o concorrente não faz.
13. 2 ou 3 avaliações do Google (eu uso só as iniciais do cliente).

**Opcional**
14. CNPJ (vai no rodapé e passa confiança).
15. Registro profissional: CRO, OAB, CRC, CREA.
16. Cor de destaque da marca, em hexadecimal. O build escurece ou clareia
    sozinho o que precisar para o contraste continuar legível.
17. Logo em PNG/WebP com fundo transparente.
18. Uma foto boa da fachada ou do trabalho (1200 × 800).
19. Imagem de compartilhamento 1200 × 630 — é o que aparece quando o link
    é colado no WhatsApp. **Sem ela o link vai sem foto.**
20. O texto que você quer que já venha escrito quando o cliente dele clicar
    no botão do WhatsApp.

### Perguntas que rendem copy boa

- "Qual a pergunta que todo cliente faz antes de fechar?"
- "O que você faz que a oficina/clínica da esquina não faz?"
- "Qual serviço você mais quer vender neste mês?"
- "Que confusão você cansou de desfazer no telefone?" — isso vira o campo `aviso`.

---

## Arquivo de dados

Um `cliente.json` por cliente. Campos:

| Campo | O que é |
|---|---|
| `nome` | nome do negócio |
| `ramo` | "Oficina de suspensão e freios" — vai acima do nome |
| `slogan` | uma frase |
| `desde` | ano, número |
| `cidade`, `uf` | localidade |
| `endereco` | `rua`, `complemento`, `bairro`, `cidade`, `uf`, `cep` |
| `cnpj`, `registro` | rodapé; some se vazio |
| `telefone` | vira link `tel:` |
| `whatsapp` | com DDD; o build monta `wa.me/55…` |
| `mensagem` | texto já digitado quando abre o WhatsApp |
| `instagram` | só o usuário, com ou sem `@` |
| `email` | opcional |
| `mapa` | link do Google Maps (só link, sem iframe) |
| `cor` | hexadecimal; o build deriva os tons que passam em AA |
| `aviso` | recado curto no fim dos horários |
| `horarios` | por dia: `"seg": [["07:30","12:00"],["13:30","18:00"]]`. Dia fechado é `[]`. Vira madrugada? `[["18:00","00:30"]]` funciona |
| `servicos` | grupos com `nome`, `detalhe`, `preco`, `destaque` |
| `diferenciais` | `titulo` + `texto` |
| `avaliacoes` | `iniciais`, `nota` (1–5), `quando`, `texto` |
| `logo`, `foto`, `fotoAlt`, `og` | caminhos relativos ao próprio JSON |
| `site` | URL final; usada no canonical e na prévia do link |
| `indexar` | `false` põe `noindex` e bloqueia o `robots.txt` |

### Campos extras do `d-floricultura`

Todos opcionais; os outros templates ignoram. O exemplo completo está em
`exemplos/floricultura-ficticia.json`.

| Campo | O que é |
|---|---|
| `tempo` | alternativa ao `desde` quando o cliente não lembra o ano: "Há mais de 15 anos". Vai na etiqueta de barbante |
| `ocasioes` | os botões do topo. Cada um com `rotulo`, `nota`, `mensagem` própria e, opcionalmente, `destaque: true` (faixa preenchida) ou `tom: "sobrio"` |
| `vitrine` | 6 a 12 produtos: `nome`, `preco`, `detalhe`, `foto`, `fotoAlt`, `etiqueta` (o selo de canto, ex. "exemplo") e `mensagem`. Sem `foto`, entra um painel desenhado em CSS/SVG que varia de cor, formato e inclinação |
| `vitrineNota` | uma frase abaixo do título da vitrine, para avisar que a foto é referência |
| `dataEspecial` | a faixa comemorativa: `ativa`, `titulo`, `texto`, `prazo`, `botao`, `mensagem`. `ativa: false` (ou tirar o bloco) desliga |
| `entrega` | `resumo` mais uma lista de `itens` (bairro, taxa, prazo). Aceita só uma frase solta |

**`tom: "sobrio"` é para a coroa de flores.** Tira a cor de destaque, tira a
marca botânica, diminui o rótulo e deixa a faixa sem animação nenhuma. É luto,
não promoção — não mude isso para "vender melhor".

O `d-floricultura` **não desenha** `avaliacoes` nem `diferenciais`. Se vierem no
JSON, o build avisa no terminal em vez de engolir calado.

Só `nome` e `whatsapp` são realmente obrigatórios. Testado: com esses dois a
página gera e fica apresentável.

---

## Subir no Cloudflare Pages

**Pelo navegador, sem Git (2 minutos):**

1. `dash.cloudflare.com` → **Workers & Pages** → **Create** → aba **Pages**
   → **Upload assets**.
2. Nome do projeto: `oficina-roda-firme` (vira `oficina-roda-firme.pages.dev`).
3. Arrasta **o conteúdo de dentro** da pasta `dist/` — não a pasta `dist`
   em si. O `index.html` precisa ficar na raiz.
4. **Deploy site**. Já está no ar em HTTPS.

**Domínio próprio:** no projeto → **Custom domains** → **Set up a domain** →
digita `www.dominiodocliente.com.br`. Se o domínio já estiver na Cloudflare,
o DNS é automático. Se estiver no Registro.br ou na hospedagem antiga, o
painel mostra o CNAME para apontar. Depois disso, preenche `site` no JSON com
a URL definitiva e roda o build de novo — o canonical e a prévia do link
dependem disso.

**Atualizar depois:** edita o `cliente.json`, roda o build, volta no projeto →
**Create new deployment** → arrasta o `dist/` novo. Leva um minuto.

Netlify (`app.netlify.com/drop`) e GitHub Pages funcionam do mesmo jeito:
é só uma pasta de arquivos estáticos.

---

## O que está dentro de `dist/`

```
index.html       a página inteira, já renderizada
estilo.css       um arquivo
aberto.js        só o selo "Aberto agora" (a página funciona sem ele)
fontes/          woff2 auto-hospedados + a licença OFL
imagens/         só o que o JSON citou
robots.txt       segue a flag "indexar"
```

Entre 100 e 140 KB por cliente, com fonte e tudo.

---

## Decisões que valem lembrar

- **Sem JS a página fica inteira.** O JavaScript só acende o selo
  "Aberto agora, fecha às 18:30" e marca a linha de hoje nos horários,
  sempre no fuso `America/Campo_Grande`.
- **A cor de destaque é segura.** O build calcula o contraste e escurece a
  cor quando ela vira texto. Amarelo `#f2c200` vira `#745d00` como texto e
  continua amarelo no botão. Testado com azul, verde, roxo e lima.
- **Fonte auto-hospedada**, duas famílias por template, subset latino,
  `font-display: swap`. Nada é buscado em servidor de terceiro — nenhum
  pedido sai da página.
- **Toda imagem tem `width`/`height`** e `loading="lazy"` fora da dobra. Na
  vitrine do `d-floricultura` as medidas são lidas do próprio arquivo pelo
  build (`nucleo/imagem.mjs` lê o cabeçalho de WebP, JPEG, PNG e GIF), então
  a página não pula enquanto as fotos carregam.
- **JSON-LD `LocalBusiness`** com endereço, horários, avaliações e catálogo
  de serviços. O `@type` muda por template (`AutoRepair`, `LocalBusiness`,
  `ProfessionalService`, `Florist`). Os produtos da vitrine entram no catálogo
  como `Product` — sem preço numérico, porque o campo é texto livre.
- **Favicon** é gerado em SVG embutido, com as iniciais sobre a cor de
  destaque. Nenhum arquivo extra.
- **Sem foto, a página continua bonita.** O peso visual está na tipografia,
  no carimbo, no toldo e no selo — não numa imagem que o cliente nunca manda.

## Pastas do projeto

```
build.mjs            o gerador
cliente.json         esqueleto em branco, para copiar por cliente
nucleo/              dados, cor, horários, imagem, <head>, aberto.js, licença das fontes
templates/           a-oficina, b-vitrine, c-cartao, d-floricultura
                     (render.mjs + estilo.css + fontes)
exemplos/            os três negócios fictícios de demonstração
_fontes/             de onde as woff2 vieram, com o script de download
```
