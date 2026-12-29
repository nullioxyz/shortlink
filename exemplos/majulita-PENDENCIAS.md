# Majulita — o que ainda falta pedir

A página de `exemplos/majulita.json` foi montada **só com o que veio da loja**:
o logo, as seis fotos da arara e o link do WhatsApp. Não tem endereço, horário,
preço, avaliação, prazo de envio nem número de telefone, porque nada disso foi
passado — e seção sem dado não é gerada.

Por isso ela está com `indexar: false`: é demonstração, não pode ser achada no
Google antes de eles aprovarem.

## Trava a entrega

1. **O número do WhatsApp com DDD.** Hoje só existe o atalho
   `wa.me/message/FFECN4PNLRBAD1`. Ele resolve para uma conta comercial
   chamada "Loja Majulita", mas o WhatsApp **não revela o número** fora do
   app, então não dá para tirar dali.

   Cada cartão do catálogo já abre o WhatsApp com a mensagem escrita:

   > Olá! Vim pelo site da Majulita e me interessei por: Saia tricô evasê.

   Para isso o build reescreve o atalho: testando contra o servidor,
   `wa.me/message/XXXX?text=…` **joga a mensagem fora** no redirecionamento,
   enquanto `api.whatsapp.com/message/XXXX?text=…` carrega o parâmetro até o
   fim — e é essa a forma que está na página.

   **Testar no celular antes de entregar.** Se o app ignorar o texto, a única
   solução é o número: com ele em `whatsapp`, a mensagem passa a ser garantida
   em qualquer aparelho, sem mexer em mais nada.

2. **Conferir o nome e as cores das peças.** Os seis nomes do catálogo
   (saia tricô evasê, top corselet de alça, top de alça com laço, short de
   alfaiataria, calça jeans pantalona, top de renda com babados) e as cores de
   cada um foram **lidos das fotos por mim**, não vieram da loja. Se eu chamei
   de "short" o que elas chamam de "bermuda", ou se o marinho na verdade é
   preto, quem corrige é a loja. Está tudo no campo `galeria`, um `nome` e um
   `detalhe` por peça.

3. **Autorização das fotos.** As seis vieram das redes da loja — os nomes dos
   arquivos originais são de CDN do Instagram. **Confirmar com eles que podem
   ir para o site** e, se der, pedir os arquivos originais do celular: sai
   melhor que repost comprimido.

4. **O logo em alta resolução.** O arquivo que chegou tem 200 × 200 px, e a
   assinatura ocupa só **197 × 79 px** dentro dele — é tamanho de foto de
   perfil, não de arquivo de marca. Dá para usar (a página recorta o fundo,
   deixa transparente e amplia com cuidado), mas em tela grande o traço fica
   levemente macio. **Pedir o vetor** (`.svg`, `.ai`, `.pdf` ou `.eps`) ou, na
   falta dele, um PNG de 1000 px ou mais.

## A página foi redesenhada a partir da referência da loja

A arte de "Política de trocas" que eles publicaram
(`templates/lojamajulita/referencia.jpg`) virou a direção visual da página:
fundo rosado em vez do creme neutro, bronze no lugar do dourado mais amarelo,
nada de branco nem de preto, botões em pílula, e cada seção aberta por um fio
fino cortado ao meio por um coração. **Só a linguagem foi usada — nenhum
texto, foto, ilustração ou letra da arte deles foi copiado.**

Falta o conteúdo que daria vida à parte principal da referência:

5. **A política de trocas, escrita.** A referência é exatamente isso, e a
   página agora tem a seção pronta para recebê-la (campo `condicoes`): uma
   lista com ícone, fio e, em cada linha, o rótulo mais o dado em destaque.
   Está vazia porque **nada disso foi passado** — prazo, exigência de etiqueta,
   comprovante, onde a troca é feita, o que não troca. Não inventei nenhum
   desses números. Com o texto da loja na mão, é só preencher:

   ```json
   "condicoes": {
     "titulo": "Política de trocas",
     "itens": [
       { "icone": "calendario", "rotulo": "Prazo de troca:", "destaque": "___ dias" },
       { "icone": "etiqueta",   "rotulo": "___" }
     ]
   }
   ```

   Ícones disponíveis: `calendario`, `etiqueta`, `recibo`, `cartao`, `loja`,
   `sacola`, `cabide`, `entrega`, `relogio`, `proibido`, `coracao`.

6. **Formas de pagamento.** Mesma seção, mesma lista. Cartão, pix, parcelamento
   — se eles passarem, entra junto das trocas sem mexer em mais nada.

## Decisões que valem confirmar com a loja

7. **A cor do logo na página.** A página usa o logo dourado original
   (`imagens/majulita/logo.webp`), agora sobre o fundo rosado da referência —
   que é o mesmo fundo em que a marca já assina nas artes dela. Existe também
   uma versão monocromática escura dos mesmos traços
   (`imagens/majulita/logo-escuro.webp`), caso um dia a página vá para um
   fundo claro demais para o dourado aparecer.

8. **A frase do topo.** Saiu a pedido. Se quiserem uma, é o campo `slogan` —
   uma linha só, em serifa fina embaixo do logo.

9. **Preço.** Nenhuma peça tem preço, porque nenhum foi passado. Sem preço o
   catálogo perde força: muita gente não chama no WhatsApp só para perguntar
   quanto custa.

## Some da página enquanto não vier

Cada item abaixo liga uma seção inteira. Sem o dado, a seção simplesmente não
é gerada — a página não fica com buraco.

10. **Endereço, horário de cada dia e link do Google Maps.** Ligam a seção
   "A loja" e o selo "Aberto agora / Fechado". Se houver mais de uma unidade,
   é o campo `unidades`, uma por loja.
11. **Envio para fora.** Mandam para outras cidades? Como, e em quanto tempo?
   (campo `envio`)
12. **Loja virtual.** O link atual aparece fora de serviço, então ficou de fora.
    Quando houver um novo, é o campo `atendimento`. (campo `atendimento`)
13. **Instagram, TikTok e Facebook** (usuário), para o rodapé e o `sameAs` do
    JSON-LD.

## Antes de pôr no ar

14. **Imagem de compartilhamento, 1200 × 630.** É a foto que aparece quando o
    link é colado no WhatsApp e no Instagram. Sem ela o link vai sem foto.
    Não gerei uma recortando as fotos da loja porque qualquer corte 1200 × 630
    cortaria a peça. (campo `og`)
15. **Domínio final**, para preencher `site` e ligar o `indexar: true`.
    Enquanto `site` estiver vazio, a prévia do link sai sem foto mesmo com o
    `og` pronto — vários apps só aceitam URL absoluta.
