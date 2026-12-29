# Creta — o que ainda falta pedir

A página de `exemplos/creta.json` foi montada **só com o que veio**: o conceito
visual (`templates/chipa-grega/conceito.jpg`), o WhatsApp, o Instagram e os dois
endereços. Não tem cardápio, preço, horário, foto de produto nem
entrega, porque nada disso foi passado — e seção sem dado não é gerada.

A única exceção é a seção de avaliações, que está ligada como **andaime de
layout** (`avaliacoes_demo: true`): ela se anuncia como exemplo na própria
página, para a loja ver onde os comentários do Google vão cair. Nenhuma
avaliação foi escrita — veja o item 4.

Por isso ela está com `indexar: false`: é demonstração, não pode ser achada no
Google antes de eles aprovarem.

## Trava a entrega

1. **O logo em alta resolução.** A assinatura da página
   (`exemplos/imagens/creta/logo.webp`, 759 × 234) foi **recortada do próprio
   `conceito.jpg`**: isolei o marinho pela diferença entre os canais azul e
   vermelho, o que tirou o fundo creme e a régua dourada sem tocar na letra.
   Nenhuma letra foi redesenhada.

   **A qualidade dá para entregar, mas não é boa.** A origem é JPEG, então a
   borda das letras tem um chuvisco leve de compressão: no celular não se nota,
   em tela grande o traço fica um pouco macio. O arquivo `logo.jpg` que veio na
   pasta **não serve** — tem 150 × 150 px e o fundo com as colunas gregas, é
   foto de perfil, não arquivo de marca.

   **Pedir o vetor** (`.svg`, `.ai`, `.pdf` ou `.eps`) ou, na falta dele, um PNG
   de fundo transparente com 1000 px ou mais de largura.

2. **Confirmar o número do WhatsApp.** Está `556798440017`, que o build mostra
   como `(67) 9844-0017`. **Isso tem 8 dígitos depois do DDD** — número fixo ou
   celular antigo. Se for um celular, falta o 9 na frente: `67 9 9844-0017`.
   Testar o botão no celular antes de entregar; se o WhatsApp não abrir a
   conversa, é isso.

3. **Qual loja atende qual WhatsApp.** Hoje as duas unidades estão com o mesmo
   número, então a página mostra **um botão de pedido só, no topo**. Se cada
   loja tiver o seu, é só preencher `whatsapp` dentro de cada item de
   `unidades` — aí cada cartão ganha o próprio botão, com o nome da unidade na
   mensagem.

4. **A origem das três avaliações, e o que falta nelas.** A seção "O que dizem
   no Google" está no ar com três textos:

   > a melhor chipa de campo grande. Sempre vou com minha familia.

   > sou de sp e nunca comi algo tão bom assim. Sempre que vou a campo grande
   > vou comer nesse lugar.

   > A melhor de CG

   **Esses textos vieram ditados pelo Rafael no chat, não de um print que eu
   tenha lido.** Estão na página exatamente como foram passados — caixa baixa
   no começo da 1ª e da 2ª, "familia" sem acento —, sem correção e sem
   reescrita, que é a regra. Mas eu não conferi nenhum deles contra a ficha do
   Google.

   **Antes de pôr no ar, conferir se são avaliações reais da Creta.** Se forem
   texto escrito para efeito de demonstração, têm de sair: depoimento inventado
   atribuído ao Google é publicidade enganosa (CDC art. 37), e quem responde é
   a loja.

   Falta, de cada uma — e **nada disso eu preencho por dedução**:

   - **Nome** (primeiro nome e inicial do sobrenome, como o Google mostra).
   Sem ele o cartão sai sem assinatura, que é como está agora.
   - **Estrelas.** Não desenhei nenhuma: o campo `nota` cai em 5 por omissão
   no núcleo, e 5 por omissão é palpite, não leitura de print. O template só
   desenha estrela quando a nota está escrita no JSON.
   - **A unidade** a que cada avaliação pertence.
   - **A data**, só se aparecer como data no print ("há 2 meses" serve).
   - **O link da ficha** de cada loja, para o "Ver no Google" de cada cartão.

   Com um print por unidade (cabeçalho da ficha visível, texto expandido sem o
   "Mais" cortando) eu preencho tudo isso e confiro palavra por palavra.

   **As avaliações ficam fora do JSON-LD de propósito** — nem `review`, nem
   `aggregateRating`. Marcar isso no schema só vale com o conjunto conferido;
   rich snippet errado sobra para o cliente.

## Falta para a página ficar de pé sozinha

Cada item abaixo liga uma seção inteira. Sem o dado, a seção simplesmente não
é gerada — a página não fica com buraco.

5. **Conferir o cardápio inteiro com a loja.** Estão na página 20 itens em 6
   categorias, com preço, e cada linha abre o WhatsApp com o pedido escrito.
   **Preço de padaria muda**, então isto precisa de um "confere" antes de ir
   ao ar — e de um combinado de quem avisa quando mudar.

   Três decisões de transcrição que eu tomei e que valem confirmar:

   - **"Bandeja com 10 unidades" saiu do nome e virou descrição** na Chipa
   Grega Tradicional Congelada. Assim a mensagem do WhatsApp sai "1x Chipa
   Grega Tradicional Congelada (R$ 110,00)" em vez de arrastar a medida para
   dentro do nome. Nos líquidos foi ao contrário: "500 ml" e "300 ml"
   **ficaram no nome**, porque é o que diferencia um suco do outro no pedido.
   - **Maiúscula no começo de cada descrição.** Na lista que recebi elas vinham
   em caixa baixa ("recheio de queijo caipira meia cura"), que é sintaxe de
   lista, não escolha de quem escreveu — o próprio texto do Integral já traz
   maiúscula depois do "!". Nada além da primeira letra foi mexido.
   - **Os cinco destaques** (Tradicional, Carne Seca, Frango com Requeijão,
   Banoffe e Moustache) vieram do pedido, não da loja. É a vitrine do
   cardápio: vale perguntar à Creta se são mesmo esses que eles querem
   empurrar.

6. **Descrição dos itens que estão sem.** Sete entraram só com nome e preço:
   Frango com Requeijão, Camarão, Doce de Leite, Nutella, Coalhada Batida,
   Suco de Polpa 300 ml e Chá Mate 500 ml. Uma linha em cada ajuda a vender —
   e o Camarão a R$ 19,00 sem nenhuma palavra é o caso mais caro da lista.

7. **O que cada unidade tem.** A mensagem do pedido termina perguntando "Qual
   unidade pode me atender?" justamente porque a página não sabe. Se a Creta
   souber dizer o que sai em cada loja, dá para pôr o item ligado à unidade e
   tirar essa pergunta do caminho do cliente.

8. **Alergênicos.** Só o Moustache avisa "Contém açúcar". Se houver outro item
   com aviso obrigatório, ele precisa entrar na descrição.

9. **Fotos da chipa.** É o que vende, e agora que há cardápio a falta pesa
   mais. Nenhuma veio, então a seção de produtos não existe. Pedir 3 a 6 fotos
   boas, de preferência tiradas no celular com luz do dia. (campo `galeria`)

10. **Horário de cada dia, das duas lojas.** Liga a tabela de horários dentro do
    cartão de cada unidade e o selo "Aberto agora, fecha às ___", que é
    calculado no fuso de Campo Grande. Se as duas abrem no mesmo horário, pode
    ser um só na raiz do JSON. (campo `horarios`, dentro de cada `unidades`)

11. **Entrega.** Entregam? Em que bairros, por quanto, em quanto tempo? Vira a
    seção "Delivery". (campo `entrega`)

12. **CEP e complemento de cada endereço.** Hoje só tem rua, número, bairro e
    cidade. Com o CEP o cartão fica completo e o JSON-LD de cada filial também.

13. **Telefone fixo**, se existir, e o **CNPJ** para o rodapé.

## Decisões que valem confirmar com a loja

14. **O "Desde 1969" veio do conceito**, não de ninguém da loja. Conferir o ano
    antes de pôr no ar — é o tipo de coisa que o cliente corrige na hora.

15. **A frase do topo** é a mesma do conceito: "A original chipa grega
    recheada". Se mudou, é o campo `slogan`.

16. **"Como chegar" está montando uma busca no Google Maps com o endereço
    escrito**, porque não veio link do Maps. Funciona e cai no ponto certo.
    Se eles tiverem a ficha da loja no Google, o link de lá é melhor: ele abre
    a ficha com foto, horário e avaliações. (campo `mapa`, dentro de cada
    unidade — eles mandam pelo app: *Compartilhar → Copiar link*)

17. **As cores saíram do `conceito.jpg`**, medidas no arquivo: creme `#fcf5e4`,
    marinho `#0a2a5e`, dourado ocre `#c6861f`. O dourado só aparece em linha,
    borda e ornamento — nunca em texto, porque sobre o creme ele dá 2,8:1 e
    some para quem enxerga pouco.

## Antes de pôr no ar

18. **Imagem de compartilhamento, 1200 × 630.** É a foto que aparece quando o
    link é colado no WhatsApp e no Instagram. Sem ela o link vai sem foto. Não
    gerei nenhuma porque não há foto da loja nem do produto para usar.
    (campo `og`)

19. **Domínio final**, para preencher `site` e ligar o `indexar: true`.
    Enquanto `site` estiver vazio, a prévia do link sai sem foto mesmo com o
    `og` pronto — vários apps só aceitam URL absoluta.
