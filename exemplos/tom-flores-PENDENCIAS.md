# Tom Flores — o que ainda falta pedir

A página de `exemplos/tom-flores.json` foi montada **só com o que já é
público**: nome, endereço (Av. Ceará, 2318, Campo Grande/MS), telefone
(67) 3026-6870, "há mais de 15 anos" e a lista de atividades (garden,
plantas, presentes, decoração e espaço pet). Depois entraram o logo, o
WhatsApp e as oito fotos da vitrine, que o Rafael passou.

Nada além disso foi inventado. Por isso ela está com `indexar: false` — é
demonstração, não pode ser achada no Google antes de eles aprovarem.

## Pendências que travam a entrega

1. **Confirmar o nono dígito do WhatsApp.** O número chegou como
   "+55 67 9979-1900", com 8 dígitos depois do DDD. Como celular no Brasil
   tem 9 desde 2016, a página está usando **(67) 99979-1900**
   (`wa.me/5567999791900`). É a correção padrão, mas **mandar uma mensagem
   de teste antes de entregar** — é o botão principal da página inteira.
2. **Horários de cada dia**, inclusive se fecha para o almoço e o que faz no
   domingo. Sem isso não existe a seção de horário nem o selo
   "Aberto agora / Fechado".
3. **Bairro e CEP** da Av. Ceará, 2318, para completar o endereço e o JSON-LD.
4. **Entrega**: quais bairros, qual taxa, até que horas pega pedido para o
   mesmo dia. (campo `entrega`)
5. **Autorização das fotos.** As oito fotos da vitrine vieram das redes
   da loja (os nomes dos arquivos originais são de CDN do Instagram).
   **Confirmar com eles que podem ir para o site** e, se der, pedir os
   arquivos originais do celular: sai melhor que repost comprimido.
6. **Conferir o nome das plantas.** Identifiquei pelas fotos —
   comigo-ninguém-pode, dracena, aspargo. Se eu errei o nome de alguma, é a
   loja que corrige.
7. **Preços**, nem que seja "a partir de R$ ___". Sem preço a vitrine perde
   metade da força.
8. **Instagram** (usuário), para o rodapé e o `sameAs` do JSON-LD.
9. **Cor da marca** em hexadecimal. Hoje a página usa o rosa padrão do
   template, que briga um pouco com o verde do logo. (campo `cor`)
10. **CNPJ**, se quiserem no rodapé.
11. **Domínio final**, para preencher `site` e ligar o `indexar: true`.
    Enquanto `site` estiver vazio, a prévia do link no WhatsApp vai sem foto,
    mesmo com o `og.webp` já pronto — vários apps só aceitam URL absoluta.

## A foto da coroa de flores ficou de fora — de propósito

Entre as nove fotos veio uma coroa já entregue, com a faixa legível:
*"É o seu legado de amor será eterno em nossos corações" — FILHOS E NETOS*.

Não coloquei na vitrine. Aquilo é a despedida de uma família específica, com
as palavras deles. Virar item de catálogo, ao lado de um botão "Pedir este",
fica de mau gosto e ainda expõe algo que não é da loja para publicar.

O arquivo está guardado em `imagens/tom-flores/originais/`. Se eles quiserem
uma foto de coroa na página, o caminho é pedir **uma coroa sem faixa
personalizada** — ou autorizarem o recorte que tire a faixa. A faixa
"Coroa de flores" do topo já atende quem precisa, e sem foto nenhuma.

## Fotos da vitrine

Oito fotos, todas reduzidas para 640 px de largura e convertidas para WebP:

| arquivo | o que é |
|---|---|
| `rosas-vermelhas.webp` | buquê de rosas vermelhas no balcão |
| `astromelias.webp` | buquê de astromélias amarelas e laranja |
| `lirios-presente.webp` | lírios em vaso, embrulhados com laço |
| `orquideas-arranjo.webp` | arranjo de orquídeas roxas e lilás |
| `comigo-ninguem-pode.webp` | comigo-ninguém-pode em vaso-ânfora azul |
| `dracenas-vaso-alto.webp` | par de dracenas em vasos altos |
| `pendente-flor-de-noiva.webp` | pendente florido no viveiro |
| `aspargo-garden.webp` | aspargos no corredor do garden |

Os JPEG originais estão em `imagens/tom-flores/originais/`, intactos. O
`og.webp` (1200 × 630) é um recorte da foto das astromélias.

Nenhuma foto fica acima da dobra: todas carregam com `loading="lazy"` e com
`width`/`height` reservados, então a página abre leve e não pula na rolagem.

## Logo

O arquivo que chegou (`imagens/tom-flores/logo-original.jpg`) é um JPEG com
**fundo preto quadrado** — provavelmente a foto de perfil exportada de alguma
rede. Sobre o verde-pálido da página aquilo viraria um quadrado preto.

Então gerei `imagens/tom-flores/logo.webp`: o mesmo disco, recortado no
círculo e com os cantos transparentes, 512 × 512 e 16 KB. **Nada do desenho
foi alterado** — só o fundo saiu.

Se eles tiverem o arquivo vetorial (SVG, AI ou EPS) ou um PNG com fundo
transparente de origem, vale pedir: fica mais limpo que recorte de JPEG.

## Textos que eu escrevi e eles precisam aprovar

As mensagens prontas dos quatro botões de ocasião e as frases curtas embaixo
de cada um. São sugestões minhas, não falas deles.

A frase da vitrine ("As fotos e os preços ainda não foram enviados…") existe
só enquanto durar essa pendência. Sai assim que as fotos chegarem.

## Decisão que não se mexe

O botão **Coroa de flores** é de luto: fica sem cor de destaque, sem
movimento e sem nenhuma palavra de promoção. Se pedirem para "deixar mais
bonito", vale explicar o porquê antes de mudar.
