# Páginas de link na bio — 8 templates

Oito conceitos visuais distintos, um único arquivo de dados por cliente,
HTML estático de verdade. Sem framework, sem CDN, sem backend.

| Template | Para quem | A ideia |
|---|---|---|
| `a-oficina` | mecânica, borracharia, assistência, marcenaria, serralheria | a página é uma **ordem de serviço** de balcão: calha de rótulos, fios de 1 px, carimbo de borracha e faixa zebrada |
| `b-vitrine` | hamburgueria, pizzaria, barbearia, salão, lojinha de bairro | o **cardápio de parede à noite**: toldo listrado de bainha recortada, tipo gigante, preço com fio-guia e etiqueta adesiva |
| `c-cartao` | dentista, advogado, contador, psicólogo, estética | o **cartão gravado**: filete duplo, selo-monograma e rótulos pendurados na margem |
| `d-floricultura` | floricultura, garden, presentes | o **buquê com a etiqueta de barbante**: pedido por ocasião no topo, vitrine de alturas irregulares e faixa de data comemorativa |
| `e-moda` | moda feminina, boutique, alfaiataria | **"escolha sua loja"**: editorial off-white com didone fina, fotos verticais sangrando e um seletor de unidade em CSS puro que re-mira todos os botões |
| `f-meialuz` | moda feminina, loja de bairro, catálogo curto | **a régua partida pelo medalhão**: papel morno e bronze, tudo composto no eixo, e cada seção aberta por um fio fino cortado ao meio por um ornamento pequeno — o mesmo sinal fecha o rodapé. Onde há lista, a linha é calha de ícone, fio vertical e texto. O catálogo é grade alinhada, mas o quadro não é desenhado nem cravado: a proporção é a mediana das fotos da própria loja |
| `g-forno` | padaria, doceria, lanchonete, cafeteria | **a placa esmaltada e o endereçário**: creme, marinho e um fio dourado que desenha tudo o que não é texto; a voluta do ornamento vira a própria régua do topo, e cada unidade é um cartão de borda fina com o marcador cravado nela |
| `h-academia` | academia, estúdio de pilates, box de crossfit, studio de dança | **a marcação do piso**: galpão escuro de borracha e a cor da marca entrando sempre como tinta chapada — a fita que abre cada seção, o cartão do plano escolhido, o botão. Letreiro condensado de vinil, fotos do espaço sangrando de borda a borda e a grade de aulas virando o quadro da parede no desktop |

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
node build.mjs exemplos/moda-ficticia.json           e-moda         --saida dist/e-velame
node build.mjs exemplos/academia-ficticia.json      h-academia     --saida dist/h-horizonte
```

E a demonstração da Tom Flores, montada só com o que eles já publicam
(veja `exemplos/tom-flores-PENDENCIAS.md` antes de mostrar):

```bash
node build.mjs exemplos/tom-flores.json       d-floricultura --saida dist/d-tom-flores
node build.mjs exemplos/michele-hoffmann.json e-moda         --saida dist/e-michele
node build.mjs exemplos/majulita.json         f-meialuz      --saida dist/f-majulita
node build.mjs exemplos/creta.json            g-forno        --saida dist/g-creta
```

Cada uma tem um `*-PENDENCIAS.md` ao lado, com o que ainda falta pedir.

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
| `logoCompleto` | `true` quando o logo já traz o nome escrito: a imagem vira o cabeçalho, no lugar do nome em serifa grande, e o nome fica no `alt` para leitor de tela |

### Campos extras do `e-moda`

Todos opcionais; os outros templates ignoram. O exemplo completo está em
`exemplos/moda-ficticia.json`.

| Campo | O que é |
|---|---|
| `unidades` | as lojas da mesma marca: `nome`, `whatsapp` e, se tiver, `endereco`, `horarios`, `mapa`, `telefone`, `nota`. Com duas ou mais aparece o seletor "Escolha sua loja" |
| `unidades[].vendedoras` | quem atende naquela loja: `nome`, `funcao`, `foto` e, se ela tiver número próprio, `whatsapp`. Sem `foto`, entra a marca da loja no lugar do retrato |
| `estiloNome` | `"sans"` compõe o nome da marca na fonte de texto, como logotipo, em vez da serifa editorial. Use quando o letreiro do cliente for uma sem-serifa |
| `galeria` | o catálogo de peças: `src`, `alt`, `nome`, `detalhe` e, se quiser, `mensagem`. Cada peça ganha um botão que abre o WhatsApp da loja escolhida citando aquela peça. A grade é um mosaico de células iguais |
| `catalogoNota` | frase abaixo do título do catálogo, para avisar o que ainda falta (preço, tamanho) |
| `logoCompleto` | `true` quando o arquivo do logo já traz o nome escrito: a imagem vira o cabeçalho e o nome em texto fica só para leitor de tela, sem repetir |
| `envio` | o bloco "Compro de outra cidade": `titulo`, `texto`, `botao`, `mensagem` |
| `atendimento` | botão extra: `rotulo`, `link`, `nota`. Sem `link`, some |
| `tiktok`, `facebook` | só o usuário; a seção de redes aparece com pelo menos um link |

**O seletor de loja é CSS puro** — campo de rádio mais `:has()`, nenhuma linha
de JavaScript. Escolher a unidade re-mira o botão de envio e os quatro de
ocasião. Em navegador sem `:has()` o seletor se esconde sozinho e cada botão
aparece uma vez por loja, com o nome da unidade escrito: a página fica mais
longa, mas nada quebra.

**Nenhuma foto é recortada.** O quadro de cada imagem é travado na proporção
do próprio arquivo, lida pelo build. Serve para moda, onde cortar a peça ou o
rosto não é opção.

O `e-moda` **não desenha** `avaliacoes`, `diferenciais`, `vitrine`, `servicos`
nem `dataEspecial`. Se vierem no JSON, o build avisa no terminal.

**`tom: "sobrio"` é para a coroa de flores.** Tira a cor de destaque, tira a
marca botânica, diminui o rótulo e deixa a faixa sem animação nenhuma. É luto,
não promoção — não mude isso para "vender melhor".

O `d-floricultura` **não desenha** `avaliacoes` nem `diferenciais`. Se vierem no
JSON, o build avisa no terminal em vez de engolir calado.

### Campos extras do `f-meialuz`

Todos opcionais; os outros templates ignoram. O exemplo está em
`exemplos/majulita.json` (loja de verdade — leia o
`exemplos/majulita-PENDENCIAS.md` antes de mostrar).

| Campo | O que é |
|---|---|
| `tons` | as três cores da página: `fundo`, `alt` (as faixas e os cartões claros) e `tinta` (o texto sobre o fundo). O template traz um padrão escuro — café quase preto, creme e dourado — e o JSON troca o que quiser. **O build deriva o resto a partir daí** (texto apagado, fios, tinta dos cartões) conferindo o contraste a cada build, então inverter a página de escura para clara não quebra nenhuma legibilidade |
| `ornamento` | o desenho do medalhão que parte a régua de cada seção: `"coracao"` (o padrão), `"losango"`, `"flor"` — ou `"nenhum"`, que deixa o fio inteiro. Desenhado em SVG pelo template, na cor do fio. É o mesmo sinal que aparece embaixo da assinatura, no rodapé e na calha das listas sem ícone nomeado |
| `condicoes` | a lista de regras da loja: troca, pagamento, reserva. `titulo`, `nota` e `itens`, cada item com `rotulo` (o texto neutro) e `destaque` (o dado que importa, desenhado com mais peso). `"Prazo de troca: 7 dias corridos"` numa string só também funciona — o que vem depois dos dois-pontos vira o destaque. `icone` escolhe o desenho da calha: `calendario`, `etiqueta`, `recibo`, `cartao`, `loja`, `sacola`, `cabide`, `entrega`, `relogio`, `proibido`, `coracao`. Sem `icone`, entra o ornamento |
| `whatsappLink` | um link pronto de WhatsApp no lugar do número: o atalho `wa.me/message/XXXX` do WhatsApp Business. Serve de quebra-galho — veja o aviso abaixo |
| `galeriaTitulo` | o título do catálogo. Padrão: "O catálogo" |
| `galeriaBotao` | o texto do botão de cada cartão. Padrão: "Quero esta peça" |
| `galeriaNota` | frase abaixo do título. Sem ela, e sem número de WhatsApp, entra sozinho o aviso da conversa em branco |
| `galeria[]` | uma peça por item: `src`, `alt`, `nome` ("Saia tricô evasê"), `detalhe` (as cores) e, se quiser, `mensagem`. Sem `mensagem`, o build escreve "Olá! Vim pelo site da *loja* e me interessei por: *peça*." |
| `momentosTitulo` | o título da seção de `ocasioes`. Padrão: "Por momento" |

O `f-meialuz` usa `ocasioes`, `unidades`, `endereco`, `horarios`, `mapa`,
`envio`, `atendimento` e as redes exatamente como os outros. Cada um só
aparece se estiver no JSON. Ele **não desenha** `avaliacoes`, `diferenciais`,
`vitrine`, `servicos`, `dataEspecial` nem `entrega` — se vierem, o build avisa.

**A régua é partida, não corrida.** O fio que marca a seção não corre do título
até a borda: ele é cortado ao meio por um medalhão pequeno, e o título vem
centrado embaixo dele, em caixa-alta com entreletra aberta. O mesmo par de fio
e ornamento fecha o rodapé — abre e fecha o papel. Quem não quiser desenho
nenhum põe `ornamento: "nenhum"` e fica só o fio.

**A calha de fio organiza toda lista da página.** Condições, momentos e
horários são desenhados do mesmo jeito: ícone na calha, um fio vertical, o
texto. O fio é borda da célula de texto e corre a altura cheia da linha, então
linhas encostadas somam **uma coluna contínua** — é ela que guia a leitura, no
lugar de um marcador por item.

**Nas condições, o peso está no dado, não no rótulo.** "Prazo de troca:" é só o
caminho; "7 dias corridos" é o que a cliente veio ler, e é o que vai em negrito.
Esse negrito é da Archivo, que é variável de verdade no eixo de peso — a
Cormorant do arquivo não é, e por isso nenhum texto em serifa desta página pede
negrito: sairia sintético.

**O catálogo é grade alinhada, e a proporção do quadro é calculada.** Duas
colunas no celular, três no desktop; a legenda e o botão de todas as peças
caem na mesma linha. O quadro tem proporção fixa — é o que faz a grade
alinhar — mas essa proporção **não está cravada no CSS**: o build calcula a
**mediana** das fotos que a loja mandou e entrega em `--peca-proporcao`.

Isso importa. Com um 4:5 cravado, tudo que não fosse exatamente 4:5 sobrava
creme vazio, e em quantidade diferente a cada peça: medindo a página da
Majulita, a foto quadrada sobrava **59 px** em cima e embaixo enquanto a
vertical sobrava **18 px**. Com a mediana (0,824 no acervo dela) a sobra das
verticais cai a **zero** e a das quadradas a 35 px — e some de vista, porque
o quadro deixou de ser desenhado: **sem borda e sem mata**, fundo do próprio
papel. O que sobra vira respiro em vez de uma caixa apontando para o buraco.

Mediana e não média: uma foto deitada perdida no meio do acervo não entorta
a grade inteira. Fica limitada entre 0,68 e 1,15, para o caso de o acervo
todo ser extremo, e cai em 4:5 quando não há dimensão lida.

A peça continua entrando **inteira**, sem corte. É a diferença para o
`e-moda`, que preenche a célula (`cover`) e aceita o corte.

**Bronze é fio, nunca chapado.** O botão cheio desta página **não** usa a cor
de destaque. Dourado chapado numa área do tamanho de um botão puxa a página
inteira para o amarelo queimado e briga com a tinta escura por cima — e na
arte da própria loja o bronze só aparece como fio, ícone e letra pequena.

O cheio é a **tinta da página aquecida 28% na direção do bronze**: na página
clara dá um chocolate (`#583f27`, creme por cima a 8,9:1), na escura um creme
amanteigado (`#e5d2b8`, café por cima a 12,7:1). Marrom de verdade em vez de
um preto, amarrado à marca sem virar mancha amarela. A base é sempre o tom
que mais se afasta do fundo, então a conta funciona nos dois sentidos sem
nenhum valor cravado, e cai na base crua se o aquecimento comer o contraste.
Sai em `--acao-fundo` e `--acao-tinta`.

Como o bronze deixou de ser chapado, ele pode ser **mais marrom**: a cor da
Majulita é `#a87848`, amostrada da arte deles, no lugar do `#bb8a52` mais
amarelo que a versão anterior precisava para o texto do botão passar em AA.

**Sobre o `whatsappLink`.** Conferido contra o servidor do WhatsApp:
`wa.me/message/XXXX?text=…` **descarta a mensagem** — o 302 do `wa.me` manda
para `api.whatsapp.com/message/XXXX?autoload=1&app_absent=0` e o `text=` fica
pelo caminho. Já `api.whatsapp.com/message/XXXX?text=…` carrega o parâmetro
até o fim. Por isso o build **reescreve o atalho para essa forma** antes de
anexar o texto, e cada peça do catálogo abre o WhatsApp citando o próprio nome.

Ainda assim é quebra-galho: só o número em `whatsapp` garante a mensagem em
qualquer aparelho. Com o atalho, **teste no celular antes de entregar** — o
build avisa no terminal toda vez.

### Campos extras do `g-forno`

Todos opcionais; os outros templates ignoram. O exemplo está em
`exemplos/creta.json` (loja de verdade — leia o
`exemplos/creta-PENDENCIAS.md` antes de mostrar).

| Campo | O que é |
|---|---|
| `tons` | os três tons da página, como no `f-meialuz`: `fundo` (o creme), `alt` (a faixa do cardápio e o rodapé) e `tinta` (o texto). O padrão é creme `#fcf5e4` com marinho `#0a2a5e`. **O build deriva o resto** — texto apagado, fios, o dourado das linhas — conferindo contraste a cada build |
| `cor` | o dourado dos fios, das bordas e do ornamento. Padrão `#c6861f`. **Ele nunca vira texto nesta página** — só traço |
| `ornamento` | o desenho dos divisores: `"espiral"` (a voluta grega), `"trigo"`, `"losango"` ou nada. Desenhado em SVG pelo template, na cor do fio |
| `enderecosTitulo` | o título da seção de unidades. Padrão: "Nossos endereços" com duas ou mais, "Onde a gente está" com uma |
| `cardapioTitulo` | o título do cardápio. Padrão: "Cardápio" |
| `cardapioNota` | uma linha sob o título ("Receita original desde 1969") |
| `servicos[].nota` | a frase de abertura da categoria ("Feitas de modo artesanal e com leite tipo A.") |
| `servicos[].itens[].favorito` | `true` puxa o item para a fileira de destaques, no alto do cardápio. É flag; quem quer rótulo visível no item usa `destaque`, que é texto |
| `entregaTitulo` | o título da entrega. Padrão: "Delivery" |
| `botaoMapa` | o texto do botão de rota. Padrão: "Como chegar" |
| `galeria` | as fotos dos produtos: `src`, `alt` e, se quiser, `nome` e `detalhe` de legenda. Sem galeria, a seção não existe |
| `galeriaTitulo`, `galeriaNota` | título e frase da seção de fotos. Padrão do título: "Nossos produtos" |
| `avaliacoes_demo` | liga o **andaime de layout** da seção "O que dizem no Google", entre os produtos e os endereços. `true` usa os três aspectos padrão (o recheio, o atendimento, a tradição); um array de strings troca a lista. **Não é avaliação** — veja abaixo |

O `g-forno` usa `unidades`, `endereco`, `horarios`, `mapa`, `servicos` (vira o
cardápio, com grupo, detalhe e preço), `entrega`, `aviso`, `avaliacoes` e as
redes do mesmo jeito que os outros. Ele **não desenha** `diferenciais`,
`vitrine`, `ocasioes`, `dataEspecial`, `envio` nem `atendimento` — se vierem,
o build avisa.

**As avaliações entram pelo campo `avaliacoes`** e só mostram o que está
escrito. Além de `texto`, cada uma aceita `nome` (primeiro nome e inicial do
sobrenome, como o Google mostra), `nota`, `quando`, `unidade` e `link`. O que
faltar some do cartão — inclusive a estrela: `nota` cai em 5 por omissão no
núcleo, por compatibilidade com os templates antigos, e **5 por omissão é
palpite, não leitura de print**, então o `g-forno` só desenha estrela quando a
nota está escrita à mão no JSON.

**Elas ficam fora do JSON-LD de propósito** (`semSchemaAvaliacoes` no `base` do
template): nem `review`, nem `aggregateRating`. Marcar isso no schema só vale
com o conjunto conferido contra a ficha do Google, e rich snippet errado é
problema do cliente, não nosso. Os outros templates seguem marcando como antes.

**`avaliacoes_demo` é andaime, não depoimento.** Serve para mostrar à loja onde
os comentários do Google vão cair enquanto os prints não chegam, e a página diz
isso em letra cheia: um selo em marinho chapado escrito "Exemplo de layout:
avaliações reais entram aqui", e cada cartão com o texto "Comentário de um
cliente sobre ___" no lugar da opinião. **As estrelas ficam só em contorno** —
sem nota de verdade não há o que preencher, e estrela cheia seria inventar
avaliação. Não entra nota média nem total: somar ou estimar isso seria inventar
número. Nada disso vai para o JSON-LD — nem `review`, nem `aggregateRating`.

Não há selo de aviso na página: o único sinal é a palavra "Exemplo" no começo
do texto de cada cartão, escrita no `render.mjs` e **nunca vinda do JSON**. Se
alguém tirar esse prefixo, a seção passa a parecer depoimento de cliente — não
mexa nele sem o print na mão.

Com `avaliacoes` de verdade no JSON o andaime inteiro some, selo junto: os dois
na mesma página seriam convite a confundir exemplo com depoimento. O build
avisa no terminal que o `g-forno` ainda não desenha `avaliacoes`, que é o sinal
de que falta ligar o caminho das reais.

**A voluta é a régua.** No topo, o ornamento não fica ao lado da linha: a cauda
dele *é* o começo dela. O desenho sai da espiral já na horizontal e o CSS só
continua o fio de onde ele parou — por isso a espiral é gerada ponto a ponto
(espiral de Arquimedes, contorno preenchido), afinando até virar ponta no
miolo e chegando à grossura exata do fio na saída. Trigo e losango não têm
cauda: viram só a medalha que corta o fio ao meio.

**O cardápio tem dois registros.** No alto, os itens marcados com
`favorito: true` saem numa fileira solta, com nome e preço grandes e a
descrição sempre à vista — é o quadro atrás do balcão. Abaixo, "Ver cardápio
completo" abre uma categoria por `<details>`, com a linha mais compacta — é o
cardápio impresso que o cliente pega. **O acordeão é `<details>`/`<summary>`
puro:** abre, fecha e responde ao teclado sem uma linha de JavaScript, e com o
JS desligado todas as categorias continuam alcançáveis. Sem nenhum `favorito`
no JSON, a fileira e o título "Ver cardápio completo" somem, e as categorias
viram o cardápio inteiro.

**Cada linha é um pré-pedido.** A linha toda é o alvo do toque e abre o
WhatsApp da loja com a mensagem escrita:

> Olá! Vi o cardápio no site e quero pedir: 1x Chipa Grega de Camarão
> (R$ 19,00). Qual unidade pode me atender?

A pergunta da unidade é de propósito: quem sabe o que tem no balcão agora é a
loja, não a página. **Não existe carrinho nem pagamento** — a página só redige
a primeira mensagem da conversa.

**O preço é texto livre, e isso importa.** `"12,00"` vira `R$ 12,00` na tela e
na mensagem; `"a partir de R$ 120"` passa intacto nos dois. A regra é simples:
número puro ganha o cifrão, qualquer coisa com palavra ou símbolo fica como
veio — então nunca sai "R$ R$" nem some o cifrão.

**"Como chegar" não precisa do link do Maps.** Se a unidade tiver `mapa`, ele
é usado. Se não tiver, o botão monta uma busca do Google Maps com o endereço
escrito — cai no ponto certo sem depender de a loja estar cadastrada lá.

**Dourado nunca é texto.** Sobre o creme o ocre dá 2,8:1: passa como traço (o
mínimo de um elemento gráfico é 3:1, e o build firma a cor nesse piso), nunca
como letra. Todo texto da página é a tinta ou a tinta apagada, as duas
conferidas em 4,5:1 a cada build. Se trocar os `tons`, a regra continua valendo
— é derivação, não valor cravado.

### Campos extras do `h-academia`

Todos opcionais; os outros templates ignoram. O exemplo completo está em
`exemplos/academia-ficticia.json`.

| Campo | O que é |
|---|---|
| `tons` | os três tons da página, como no `f-meialuz` e no `g-forno`: `fundo`, `alt` (os cartões de plano e o rodapé) e `tinta`. O padrão é borracha quase preta com giz. **O build deriva o resto** — texto apagado, fios — conferindo contraste a cada build, inclusive se a academia quiser a página clara |
| `cor` | a cor forte da marca. Padrão `#f5b700`, amarelo de sinalização. É ela que pinta a fita de cada seção, o cartão do plano em destaque e o botão principal |
| `experimental` | a aula experimental. `true` já basta; objeto troca `rotulo`, `nota` e `mensagem`. **Sem este campo o botão principal vira "Falar no WhatsApp"** — veja o aviso abaixo |
| `planos` | as mensalidades: `nome`, `preco`, `periodo` ("por mês"), `detalhe`, `inclui` (lista), `botao` e `mensagem`. `destaque` é rótulo visível ("Mais procurado"); `favorito: true` é a flag que pinta o cartão inteiro na cor da marca |
| `grade` | a grade de aulas: `titulo`, `nota` e `dias`, com as mesmas chaves dos horários (`seg`…`dom`). Cada aula é `{ hora, aula, detalhe, nivel }`. Dia sem aula some da grade |
| `galeria` | as fotos do espaço: `src`, `alt` e, se quiser, `nome` e `detalhe` de legenda. É a seção "A academia por dentro" |
| `estrutura_demo` | liga o **andaime de layout** da seção de fotos enquanto as fotos não chegam. `true` usa a lista padrão (musculação, aulas coletivas, vestiário); um array de strings troca a lista. **Não é foto** — veja abaixo |
| `modalidadesTitulo`, `planosTitulo`, `gradeTitulo`, `estruturaTitulo`, `enderecosTitulo`, `botaoMapa` | trocam os títulos padrão das seções |

O `h-academia` usa `servicos` como **modalidades** (grupo, nome e `detalhe`),
mais `endereco`, `horarios`, `mapa`, `aviso`, `telefone` e as redes do mesmo
jeito que os outros. Ele **não desenha** `avaliacoes`, `diferenciais`,
`vitrine`, `ocasioes`, `dataEspecial`, `envio`, `entrega`, `condicoes`,
`atendimento` nem `unidades` — se vierem, o build avisa.

**Sem `experimental` no JSON, a página não oferece aula experimental.** O botão
principal volta a ser "Falar no WhatsApp" e nenhuma outra parte da página
promete aula grátis. Isso é de propósito: aula de experiência prometida pelo
site e negada no balcão custa mais caro que um botão menos animado. Só preencha
o campo depois de a academia confirmar.

**A cor nunca desenha caixa.** Ela pinta uma área — a fita de 6 px que abre
cada seção, o cartão do plano escolhido, o botão — ou escreve uma linha curta:
o bairro, a hora da aula, o selo "Aberto agora". Nunca contorna um cartão
inteiro nem vira textura de fundo. É o que separa energia de poluição, e é
também o que faz o conceito continuar de pé com amarelo, verde-água ou azul.

**A grade de aulas é o quadro da parede.** No celular cada dia é um bloco, lido
de cima para baixo. A partir de 48rem os blocos viram colunas lado a lado, com
um fio vertical entre elas — e o dia de hoje aparece marcado na cor da marca,
de graça: cada bloco leva o mesmo `data-dias` das linhas de horário, que é o
atributo que o `aberto.js` já procura. **Sem JavaScript a grade continua
inteira**, só sem o destaque de hoje.

**As fotos do espaço sangram de borda a borda.** Quem procura academia quer ver
a sala, não um cartão com a sala dentro: não há moldura, borda nem sombra. A
primeira foto ocupa a largura cheia e as outras entram em par. A proporção do
quadro é a **mediana** das fotos que a academia mandou, limitada entre 1,2 e 2
(foto de espaço é quase sempre deitada), com teto de altura em tela grande —
passando do teto a foto é aparada, que é o corte de sempre em foto de ambiente.

**`estrutura_demo` é andaime, não foto.** Serve para mostrar à academia onde as
fotos do espaço vão cair enquanto elas não chegam: moldura tracejada, o nome do
ambiente e, em cima, a palavra **"Exemplo de layout"** — escrita no
`render.mjs` e **nunca vinda do JSON**. Com `galeria` de verdade o andaime some
inteiro: os dois na mesma página seriam convite a confundir moldura vazia com
sala que não existe. Não tire esse rótulo sem as fotos na mão.

**O preço é o maior corpo da seção de planos** — maior que o nome do plano. É o
que a pessoa abriu a página para ver. E cada plano abre o WhatsApp citando o
próprio nome, então a academia recebe "queria saber do plano Trimestral" em vez
de "queria saber dos planos", e responde o valor certo de primeira.

**Uma família só, em dois registros.** Anton para o letreiro condensado — nome,
títulos, dias da semana e preços — e Archivo para todo o resto. São 53 KB de
fonte. A Archivo sozinha, com o eixo de largura (62–125), daria os dois
registros na mesma família, mas o Google serve o arquivo inteiro sempre que
esse eixo é pedido: 88 KB. Numa página que inteira cabe em 140 KB, a conta
decide (está anotado em `_fontes/baixar-h.mjs`).

---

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
  `ProfessionalService`, `Florist`, `ClothingStore`, `Bakery`, `ExerciseGym`). Os produtos da vitrine entram no catálogo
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
templates/           a-oficina, b-vitrine, c-cartao, d-floricultura,
                     e-moda, f-meialuz, g-forno, h-academia
                     (render.mjs + estilo.css + fontes)
exemplos/            os três negócios fictícios de demonstração
_fontes/             de onde as woff2 vieram, com o script de download
```
