# Michele Hoffmann — o que ainda falta pedir

A página de `exemplos/michele-hoffmann.json` foi montada **só com o que foi
passado**: o nome, "Moda feminina do P ao Plus Size, desde 2018", os dois
WhatsApp (Júlio e Rodolfo), o logo e cinco fotos.

Nada de endereço, horário, preço, avaliação ou link de rede social foi
inventado — por isso essas seções simplesmente não existem na página. Ela
está com `indexar: false`: é demonstração, não pode ser achada no Google
antes de eles aprovarem.

## Pendências que travam a entrega

1. **A equipe da Rodolfo ainda é de exemplo.** A Júlio já está com a
   **Karen**, com foto de verdade. "Carla" e "Daniela", na Rodolfo, **não
   existem** — são provisórias para a loja ver o layout, e aparecem com o
   monograma da marca no lugar do retrato. **Peça os nomes reais e uma foto
   de cada vendedora.** Cada uma tem o próprio botão de WhatsApp, e dá para
   dar um número direto por pessoa (campo `whatsapp` dentro de `vendedoras`).

   A foto da Karen veio num selo preto com "VENDEDORA KAREN" escrito em
   volta. Recortei só o retrato redondo de dentro: o fundo preto brigaria
   com o off-white da página, e o nome escrito na imagem repetiria o texto
   que já aparece embaixo. **O rosto não foi cortado.** O original está em
   `imagens/michele-hoffmann/originais/karen-julio.jpeg`.
2. ~~Peça o logo em vetor.~~ **Resolvido.** O SVG chegou e é o que está na
   página: vetor de verdade, nítido em qualquer tela, sem fundo. Tirei só o
   manifesto C2PA que vinha embutido (7,7 KB de metadado que o navegador não
   usa) — o arquivo caiu de 22 KB para 14,5 KB e o desenho é o mesmo. O
   original completo ficou em
   `imagens/michele-hoffmann/originais/michele-hoffmann-logo.svg`.
   Como o SVG já traz o nome escrito, ele é o cabeçalho da página e o nome em
   texto existe só para leitor de tela — sem repetir.
3. **Falta a cidade (e bairro e CEP) dos dois endereços.** As ruas chegaram e
   já estão na página — Av. Júlio de Castilho, 78 e Av. Rodolfo José Pinho,
   1541 — mas **sem cidade**. Dois efeitos:
   - o link "Ver no mapa" busca só pelo nome da rua e do número, então pode
     cair no lugar errado. **Teste os dois antes de entregar.**
   - no JSON-LD o endereço vai sem `addressLocality`, o que enfraquece a
     página na busca local.
   Com cidade, bairro e CEP isso fecha. (Pelo DDD 67 e pelo nome das
   avenidas eu suponho Campo Grande/MS, mas não escrevi na página o que não
   foi dito.)
4. **Horário de cada loja**, inclusive sábado e domingo. Com isso aparece o
   selo "Aberto agora / Fechado" dentro de cada unidade, calculado no fuso
   de Campo Grande.
5. **Instagram, TikTok e Facebook.** A seção "Onde a gente posta" só aparece
   quando há pelo menos um link.
6. **Link do atendimento automático**, se existir (catálogo, bot, loja
   virtual). Vira um botão próprio.
7. **Domínio final**, para preencher `site` e ligar o `indexar: true`.
   Enquanto `site` estiver vazio, a prévia do link no WhatsApp vai sem foto,
   mesmo com o `og.webp` pronto — vários apps só aceitam URL absoluta.
8. **Telefone fixo e CNPJ**, se quiserem no rodapé.

## Sobre as descrições das peças

As cinco descrições do catálogo (“Blusa de gola de pérolas”, “Bolsa tote de
couro” e as outras) **fui eu que escrevi, olhando as fotos**. Descrevem só o
que dá para ver. **A loja precisa confirmar o nome certo de cada peça** e
dizer tamanhos, cores disponíveis e preço — nada disso foi inventado, e a
frase embaixo do título do catálogo avisa isso ao cliente.

Cada peça tem o próprio botão: a cliente toca em "Perguntar sobre esta peça"
e o WhatsApp abre com a mensagem já escrita, citando aquela peça, no número
da loja escolhida no topo.

## Sobre as fotos

Cinco fotos, todas verticais, reduzidas e convertidas para WebP **sem
recorte nenhum**: o quadro de cada uma na página é travado na proporção do
próprio arquivo, então nem rosto nem peça são cortados em nenhuma largura de
tela. Os JPEG originais seguem intactos em
`imagens/michele-hoffmann/originais/`.

| arquivo | o que é | onde entra |
|---|---|---|
| `vitrine-perolas.webp` | manequim com blusa de gola de pérolas e calça vermelha | destaque do catálogo |
| `rendas-manequim.webp` | blusas de renda branca em manequim e cabides | catálogo |
| `bolsas-prateleira.webp` | bolsas de couro preta, bege e verde | catálogo |
| `rendas-cabide.webp` | quatro blusas de renda em cabides | catálogo |
| `bolsas-couro.webp` | bolsas off-white, marrom e verde | catálogo |

Todas ficam numa seção só, "Catálogo", logo abaixo da marca — a foto de
destaque abre a grade e as outras quatro completam.

**Três delas têm decoração de Natal bem visível** (árvore, laços vermelhos e
bolas): `vitrine-perolas`, `rendas-manequim` e `rendas-cabide`. Serve para
mostrar agora, mas **datam a página**. Vale pedir fotos novas fora de época —
e, se possível, com fundo mais limpo. Trocar é só substituir o arquivo e
rodar o build.

O `og.webp` (1200 × 630) é um cartão que eu montei: a foto de destaque
inteira à direita e a marca à esquerda. Não é recorte da foto.

## Textos que eu escrevi e eles precisam aprovar

As mensagens prontas dos quatro botões de ocasião e do "Compro de outra
cidade", e os títulos de seção ("Nossas lojas", "O que você procura",
"Onde a gente posta"). São sugestões minhas, não falas da loja.

"Enviamos para todo o Brasil" veio do briefing. Confirme se é exatamente
assim que eles querem dizer, e se há mínimo de pedido ou frete combinado.

## Como a escolha da loja funciona na página

Escolher Júlio ou Rodolfo no topo troca **tudo** que é daquela loja: o bloco
com o nome, a equipe que atende, o botão de WhatsApp da unidade, o botão de
envio para fora e os quatro botões de ocasião. A cliente nunca manda mensagem
para a loja errada.

## Detalhe técnico que vale saber explicar

O seletor "Escolha sua loja" é CSS puro (campo de rádio + `:has()`), sem uma
linha de JavaScript. A cliente toca em Júlio ou Rodolfo e **todos** os botões
abaixo passam a apontar para aquele número. Em navegador antigo sem `:has()`,
o seletor some sozinho e cada botão aparece duas vezes, um por loja, com o
nome da unidade escrito — mais longo, mas inteiro e funcionando.
