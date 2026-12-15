import type { ChangelogTranslation } from "@/lib/changelog";

/** The release notes in Brazilian Portuguese, by version. Same order and number of changes as lib/changelog.ts. */
export const CHANGELOG_PT: Record<string, ChangelogTranslation> = {
  "1.28.0": {
    headline: "Digite o nome de um artista em vez de colar um link.",
    changes: [
      "Sem link de playlist à mão? Digite o nome de um artista na caixa, como Beyoncé ou Bad Bunny, e aperte Começar para jogar com as dez músicas mais populares dele. O nome precisa estar escrito como aparece no Spotify; se não acharmos um resultado exato, avisamos e você pode colar um link.",
    ],
  },
  "1.27.2": {
    headline: "Músicas explícitas tocam na versão que está na sua playlist.",
    changes: [
      "Se a sua playlist tinha a versão explícita de uma música, o trecho era sempre a versão limpa de rádio, com palavras cortadas. Agora o GuessSong procura a gravação explícita quando o Spotify diz que foi essa que você adicionou, e as músicas já tocadas são corrigidas na próxima vez que aparecerem.",
    ],
  },
  "1.27.1": {
    headline: "A música que você ouve agora bate com a resposta.",
    changes: [
      "Algumas rodadas tocavam outra música do mesmo artista, então dava para acertar e mesmo assim ver o nome errado na resposta. Agora o trecho é conferido com o título da música, e as músicas já tocadas no GuessSong também são conferidas de novo.",
    ],
  },
  "1.27.0": {
    headline:
      "Respostas mais claras quando você cola as Músicas Curtidas ou um perfil, e uma segunda lista para o jogo de ordenar.",
    changes: [
      "Ao colar o link das suas Músicas Curtidas, agora o jogo explica por que não dá para tocar (precisa do seu login no Spotify, e o GuessSong não tem login) e o que fazer: colocar as músicas numa playlist e colar o link dela.",
      "Ao colar o link de um perfil do Spotify, agora o jogo diz isso e indica uma das suas próprias playlists públicas.",
      "“Ponha em ordem” ganhou uma segunda lista pronta: “Um hino por ano”, de The Beach Boys a Sabrina Carpenter.",
    ],
  },
  "1.26.0": {
    headline:
      "Um botão de tentar de novo que espera o Spotify, e Quizzes de Gosto que começam nas perguntas de letra.",
    changes: [
      "Quando uma playlist é recusada por ser privada, o botão “Deixei pública — tentar de novo” agora faz uma contagem de alguns segundos antes de você poder apertar. O Spotify leva esse tempo para perceber a mudança, e apertar antes não trazia uma resposta de verdade.",
      "Criar um Quiz de Gosto agora começa nas perguntas de letra: um verso de uma música, e seus amigos escolhem de qual de duas músicas ele é. O quiz original, “qual música está na playlist”, fica a um toque.",
      "Jogando sozinho e preferia ouvir as músicas? Há um link embaixo de “Só eu” para nos contar. Esse jogo ainda não existe; cada toque é contado e decide se ele vai ser feito.",
    ],
  },
  "1.25.0": {
    headline: "Um desafio do dia, um jogo para uma pessoa que começa com um toque, e o site em português.",
    changes: [
      "Desafio do dia: cinco músicas, as mesmas para todo mundo a cada dia. Ponha em ordem da mais antiga à mais nova e depois compartilhe a sua grade de quadradinhos. Ela não mostra o nome das músicas, então não estraga nada.",
      "Jogando sozinho? Escolha “Só eu” e aperte Começar. Sem link colado, o jogo usa a nossa própria lista de sucessos de todas as décadas.",
      "A página de configuração, o jogo de ordenar e todas as mensagens de erro agora aparecem em português do Brasil nos celulares configurados em português.",
      "“Ler um verso da letra” no jogo de adivinhar: quando uma música não tem trecho, ou você só quer variar, o anfitrião pode ler um verso em voz alta para a sala adivinhar.",
      "O Quiz de Gosto pode fazer perguntas de letra: um verso de uma música, e seus amigos escolhem de qual de duas músicas da sua playlist ele é.",
      "Depois de um jogo sozinho você vê a sua sequência de dias, a sua melhor pontuação naquela playlist e, no jogo de ordenar, uma “idade musical”: o ano em que os seus ouvidos vivem.",
      "Salas com quatro pessoas ou mais podem se dividir em dois times na página de configuração.",
      "Na primeira rodada do jogo de ordenar, uma linha embaixo do botão avisa que você pode revelar os anos mesmo sem ter certeza. Chute também vale.",
      "Quando o site gasta toda a cota diária do Spotify, o aviso agora começa dizendo que o problema não é você nem o seu link.",
      "Celulares que traduzem páginas automaticamente não travam mais quando você aperta Começar.",
      "Um botão Compartilhar que não fazia nada em alguns navegadores embutidos em apps agora copia o seu resultado para você colar.",
      "Quizzes de letra com muitas perguntas às vezes saíam com perguntas de título, porque as letras não chegavam a tempo. Agora eles esperam e recebem os versos.",
    ],
  },
  "1.24.0": {
    headline: "Links de artista funcionam: cole a página de um artista e o jogo são as dez maiores músicas dele.",
    changes: [
      "Cole um link de artista do Spotify e o jogo é montado com as dez músicas mais populares do artista na sua região. Funciona em todos os formulários, inclusive em Playlist de cada um e no Quiz de Gosto.",
      "Embaixo do campo da playlist, um link de artista ganha uma nota dizendo que toca as 10 músicas mais populares dele, e a mensagem para um link que não é de playlist, álbum nem artista diz isso.",
    ],
  },
  "1.23.0": {
    headline:
      "Jogar sozinho ganha a sua própria playlist e uma primeira rodada que mostra o movimento; links errados dizem o que são.",
    changes: [
      "Só eu oferece uma playlist feita para pôr músicas em ordem — Sucessos de todas as décadas, dos anos 1960 até hoje — bem ao lado das playlists que você já jogou.",
      "A primeira rodada do jogo de ordenar mostra o movimento: cada carta tem uma alça, a carta de baixo se levanta em direção ao topo até você arrastar uma, e o botão Revelar espera com um contorno verde até você fazer isso. Revele sem mexer em nada e ele diz o que você pulou.",
      "As cartas de uma rodada saem com os anos mais afastados quando a playlist permite, então 2019 contra 2021 contra 2022 aparece menos.",
      "O bloco Só eu diz o que você recebe: quatro músicas, da mais antiga à mais nova, sem som, com os pontos marcados para você.",
      "Cole um link do Spotify que não é de playlist nem de álbum — seu perfil, Músicas Curtidas, um podcast — e a mensagem diz isso e o que colar no lugar, em vez de dizer que não é um link do Spotify.",
      "Quiz de Gosto: quando a playlist só tinha músicas diferentes o bastante para um quiz mais curto do que você escolheu, o painel avisa.",
      "Para um grupo, a campainha é oferecida logo embaixo dos nomes — Todo mundo tem celular? Cada um aperta a campainha no seu — e, no computador, o Fim de jogo com dois ou mais jogadores mostra o link de Playlist de cada um ao lado do QR code.",
      "A página de configuração ficou mais curta: a dica sobre o modo Playlist de cada um, que aparecia depois de três nomes, saiu, porque o bloco Playlist de cada um já faz esse trabalho.",
    ],
  },
  "1.22.0": {
    headline:
      "Links de álbum funcionam, o jogo de ordenar roda no celular de todo mundo, e a página de configuração pergunta quem vai jogar.",
    changes: [
      "Cole um link de álbum em vez de uma playlist e ele toca como se fosse uma.",
      "A página de configuração começa com “Quem vai jogar?”: Só eu vai direto para pôr músicas em ordem, que dá para jogar sozinho; Um grupo é o jogo de adivinhar; Playlist de cada um junta as playlists de todo mundo.",
      "Ponha em ordem: arraste as cartas para o lugar antes da revelação, e a revelação mostra quantas você acertou. Jogando sozinho, o jogo marca os pontos para você.",
      "Com Jogar nos celulares ligado, cada um organiza as cartas no próprio celular e trava a resposta, e todo mundo que acerta pontua.",
      "Quiz de Gosto: você pode mandar o quiz para os amigos direto da sua própria prévia.",
      "Se o Spotify diz que a sua playlist é privada, aparece o botão “Deixei pública — tentar de novo”, e a página confere mais uma vez sozinha meio minuto depois, porque o Spotify pode demorar um pouco para perceber que a playlist ficou pública.",
      "Quando o Spotify está sobrecarregado, uma playlist que alguém jogou na última semana ainda carrega.",
    ],
  },
  "1.21.0": {
    headline: "Um jeito novo de jogar: ponha quatro músicas em ordem de ano de lançamento, sem precisar de áudio.",
    changes: [
      "Ponha em ordem é um segundo jeito de jogar qualquer playlist. Cada rodada mostra quatro músicas — título, artista, capa — e a sala precisa colocá-las em ordem, da mais antiga à mais nova. O anfitrião revela os anos, dá 3 pontos para quem acertou a ordem inteira e 1 para quem apontou a música mais antiga. Nada é tocado, então funciona num bar barulhento, com internet ruim ou quando um trecho não carrega. Escolha em Como jogar, na página de configuração.",
      "Funciona também com Playlist de cada um: cada pessoa traz uma playlist, e a revelação diz de qual playlist veio cada música.",
      "A página de configuração lembra qual jogo você jogou da última vez, junto com a playlist e os nomes.",
    ],
  },
  "1.20.1": {
    headline: "Preparação para um jeito novo de jogar: cada música agora carrega o ano de lançamento.",
    changes: [
      "Quando uma playlist é carregada, cada música agora guarda o ano em que o álbum saiu. Nada muda na tela por enquanto; um modo que pede para pôr as músicas em ordem chega na próxima versão, e ele precisa disso pronto um dia antes.",
    ],
  },
  "1.20.0": {
    headline: "Quiz de Gosto: uma página para acompanhar todos os quizzes que você fez, sem login.",
    changes: [
      "Meus quizzes lista todos os quizzes feitos neste aparelho: quantos amigos responderam, quem está na frente, quando chegou a última resposta e quanto tempo o link ainda dura. Ela diz quantas respostas novas chegaram desde a última vez que você olhou. Fica embaixo do botão de criar na página do quiz, ou em qualquer página de resultados.",
      "A página do quiz agora explica como o quiz funciona e responde às perguntas mais comuns, no idioma do seu celular. Assim fica mais fácil de achar numa busca e de mostrar a um amigo.",
      "Os links para os guias, as páginas de políticas e a página Como jogar agora mostram o próprio título e a própria imagem quando você cola num chat, em vez dos da página inicial.",
      "As duas playlists sugeridas embaixo do formulário de configuração agora ficam na conta do próprio GuessSong no Spotify, então não somem se outra pessoa apagar a dela.",
    ],
  },
  "1.19.2": {
    headline: "Modo Campainha: a música para quando alguém aperta, mesmo depois de uma queda de conexão.",
    changes: [
      "Se a tela do anfitrião perdia a conexão por um instante bem na hora em que alguém apertava a campainha, o nome aparecia, mas a música continuava tocando. Agora a música para assim que a tela do anfitrião reconecta.",
    ],
  },
  "1.19.1": {
    headline: "Uma pequena arrumação na página de configuração.",
    changes: [
      "Nos celulares, os links embaixo do botão Começar não deixam mais um ponto solto no fim da linha.",
    ],
  },
  "1.19.0": {
    headline: "Três jogadores ou mais? A página de configuração agora indica o modo Playlist de cada um.",
    changes: [
      "Quando você digita o nome do terceiro jogador, uma dica embaixo da lista sugere o modo Playlist de cada um, em que cada pessoa traz a própria playlist e vocês também adivinham de quem era a música. Um toque muda para ele.",
    ],
  },
  "1.18.0": {
    headline:
      "Sem playlist à mão? Escolha uma das nossas. E mais: Modo Campainha mais estável e um placar final que cabe em celulares pequenos.",
    changes: [
      "Se você não tem uma playlist pronta, ou a que colou não carrega, a página de configuração agora oferece duas para começar: sucessos de festa de 2010 até hoje e reggaetón das antigas.",
      "No Modo Campainha, se a conexão do anfitrião caía por um instante, os celulares podiam ficar em “Espere o trecho” durante uma música inteira. Agora a rodada abre em todos os celulares assim que o anfitrião volta.",
      "Uma campainha apertada na rodada anterior podia continuar morta depois que o celular saía do descanso. Agora ela é zerada a cada rodada, e uma sala expirada avisa isso em vez de ficar tentando para sempre.",
      "Em celulares pequenos, o placar final podia encolher até sumir abaixo do primeiro lugar. Agora ele mantém algumas linhas visíveis e a tela rola.",
      "O cartão de gosto do modo Playlist de cada um não culpa mais um jogador por músicas sem áudio que foram puladas, e encerrar o jogo logo depois de uma revelação mantém os pontos daquela rodada no resumo.",
      "No quiz de gosto, uma dica que o navegador se recusava a tocar podia ser repetida de graça, e uma música com duas marcações no título (como uma participação e um remix) podia aparecer como a resposta errada dela mesma. As duas coisas foram corrigidas.",
    ],
  },
  "1.17.1": {
    headline: "Sorteio mais justo em playlists grandes, e pontos que sempre vão para o jogador certo.",
    changes: [
      "As músicas de uma playlist grande eram sorteadas de forma desigual: as primeiras apareciam muito mais do que as últimas. Agora todas têm a mesma chance.",
      "No Modo Campainha, um jogador cujo nome no celular só diferia do placar nas maiúsculas (“amy” e “Amy”) podia apertar primeiro e não ganhar nada com Certo. Agora os pontos vão para ele.",
      "Dois jogadores com o mesmo nome dividiam todos os pontos. Agora a página de configuração pede para você diferenciar os dois antes de o jogo começar.",
      "Numa sala de Playlist de cada um, dois celulares entrando com o mesmo nome ao mesmo tempo podiam fazer a playlist de quem ficou com o nome sumir do jogo sem aviso. Agora ela fica.",
    ],
  },
  "1.17.0": {
    headline:
      "Os links curtos do Spotify voltaram a funcionar, e mandar um quiz de gosto leva um toque em qualquer aparelho.",
    changes: [
      "Colar um link curto spotify.link (o que o botão Compartilhar do app do Spotify entrega) falhava toda vez e pedia o link completo. Agora ele abre a playlist.",
      "No computador, o quiz de gosto agora tem botões de LINE, Threads, X, Facebook e WhatsApp ao lado de Mandar, para você postar o link sem copiar antes. Os celulares continuam com o próprio menu de compartilhamento.",
      "Os amigos que terminam o seu quiz ganham um botão Copiar link ao lado de Compartilhar minha pontuação, e o Copiar link de quem criou o quiz agora tem cara de botão.",
    ],
  },
  "1.16.0": {
    headline:
      "A página de configuração lembra o seu último jogo, um trecho mudo não finge mais que está tocando, e um link colado que não funciona agora diz o que colar no lugar.",
    changes: [
      "A página de configuração lembra o seu último jogo neste aparelho — a playlist, os nomes dos jogadores, a duração do trecho e o número de músicas — então Jogar de novo não significa mais digitar tudo outra vez. Suas cinco últimas playlists ficam embaixo da caixa do link, a um toque. “Começar do zero” apaga tudo. Nada disso sai do seu aparelho.",
      "Quando o navegador do celular segurava o som, o jogo mostrava “Ouvindo…” e fazia a contagem em silêncio. Agora ele volta ao botão Play e pede para você tocar de novo, o que funciona.",
      "Músicas sem trecho em lugar nenhum agora são puladas automaticamente, como as perguntas frequentes sempre disseram, e uma linha pequena diz quantas foram. Quando um trecho não pode ser buscado por culpa nossa e não da música, aparece um botão Tentar de novo.",
      "Cole um álbum, uma música só ou a página de um artista e o jogo diz o que é e o que colar no lugar. Os links curtos spotify.link agora funcionam, e links copiados do Spotify fora dos Estados Unidos podem ser enviados ao entrar numa sala.",
      "Um link de playlist recusado agora vem com a solução e um link para o guia de ajuda, e o aviso sobre as playlists do próprio Spotify diz com clareza que elas não podem ser carregadas e como contornar isso.",
      "No celular, a tela de Fim de jogo oferece “Próximo jogo: cada um traz a sua playlist” em vez de um QR code que ninguém conseguia escanear do celular na sua mão.",
      "O link do seu Quiz de Gosto não some mais quando você volta à página do quiz, e você pode ver uma prévia do seu próprio quiz — a sua pontuação não é salva nem mostrada a ninguém. Copiar o link agora copia uma frase junto, e a página do quiz aparece em chinês nos aparelhos em chinês.",
    ],
  },
  "1.15.0": {
    headline:
      "Os quizzes começam com dez perguntas, o cartão de pontuação tem um rodapé mais limpo, e o app agora conta mais algumas coisas sobre si mesmo.",
    changes: [
      "Um Quiz de Gosto agora começa com dez perguntas em vez de vinte. Dez é o que um amigo num grupo de conversa termina de verdade — os quizzes de vinte perguntas eram terminados com um quarto da frequência. Vinte, trinta e cinquenta continuam a um toque.",
      "O cartão de pontuação que você salva no fim do jogo não leva mais um QR code no canto. Ele traz o endereço do site escrito, então o cartão é só pontos e nomes. Ninguém escaneou o código nas onze semanas em que ele esteve ali.",
      "Nos bastidores, o app agora conta mais algumas coisas sobre si mesmo — como os jogos terminam, se um link de quiz é mesmo enviado e por que um link de playlist foi recusado — para que as próximas mudanças venham de números e não de palpites.",
    ],
  },
  "1.14.0": {
    headline:
      "O Modo Campainha não trava mais em celulares antigos nem na navegação privada, e um celular que cai da sala recupera o lugar.",
    changes: [
      "Em celulares sem atualização de navegador desde 2022, e em navegadores configurados para bloquear todos os dados de sites, ligar o Modo Campainha terminava sempre em “O jogo parou” — na página de configuração, no jogo e para os jogadores que escaneavam o código. A única coisa que a campainha precisava do navegador agora é pedida de um jeito que todo navegador consegue atender.",
      "Se o seu celular cai de uma sala de campainha — uma recarga, uma conexão perdida, um navegador que esquece tudo — entrar de novo com o mesmo nome devolve você ao seu lugar, com a sua posição na fila e os seus pontos. O celular que ocupou o lugar primeiro sempre o recupera, e só o anfitrião pode ocupar o lugar do anfitrião.",
      "A tela do anfitrião ficava em “Conectando…” para sempre quando, na verdade, a sala a tinha recusado. Agora ela diz o que aconteceu, com palavras pensadas para o anfitrião — e um jogador que não consegue chegar à sala recebe um Tentar de novo em vez de ouvir que a sala acabou.",
      "Numa sala de playlists compartilhadas, um celular que recarrega antes do início não fica mais preso no formulário que já preencheu — ele segue para a campainha.",
    ],
  },
  "1.13.0": {
    headline:
      "Ser o anfitrião pelo celular agora funciona direito: a rodada inteira cabe numa tela, a tela fica ligada, e nada dá zoom nem fica cortado.",
    changes: [
      "No celular, a página do jogo é organizada como um controle remoto. A capa do álbum encolhe quando a resposta aparece, então a música, os jogadores e Próxima música ficam todos na tela sem rolar, e o placar é uma fileira que você desliza para o lado, em vez de uma lista que mostrava dois nomes.",
      "Nos celulares que permitem, a tela fica ligada durante o jogo inteiro, placar final incluído. Antes, um celular deixado de lado durante um palpite demorado bloqueava e pausava o trecho.",
      "Nos celulares, a borda direita do jogo ficava cortada: Encerrar era meio botão e os pontos do placar ficavam fora da tela. Agora o nome da playlist é encurtado para caber, em vez de empurrar tudo para além da largura da tela.",
      "Tocar no link da playlist ou no nome de um jogador num iPhone não dá mais zoom na página nem a deixa ampliada.",
      "Segurar o dedo na capa borrada do álbum num iPhone abria uma prévia nítida dela — a resposta, numa janela, no meio do palpite. Não abre mais.",
      "Os botões respondem ao toque no instante em que o dedo encosta, e puxar a página do jogo para baixo não a recarrega mais — uma recarga recomeça o jogo da primeira rodada.",
    ],
  },
  "1.12.2": {
    headline:
      "O Modo Campainha voltou a funcionar em celulares antigos: escanear o QR code e tocar em Entrar não termina mais em “O jogo parou”.",
    changes: [
      "Em celulares sem atualização de navegador desde o começo de 2024 — um iPhone 8 ou X, um Samsung mais antigo, um link aberto dentro do LINE num Android mais velho — tocar em Entrar na sala travava a página, enquanto a tela do anfitrião continuava dizendo que ninguém tinha escaneado. O endereço que o celular usava para chegar à sala estava escrito de uma forma que esses navegadores recusam; agora está escrito da forma que todo navegador aceita.",
    ],
  },
  "1.12.1": {
    headline:
      "O Quiz de Gosto não chama mais de resposta errada uma música da sua playlist, e o modo Playlist de cada um mantém todas as músicas chinesas, japonesas e coreanas no jogo.",
    changes: [
      "Uma música que está na sua playlist podia aparecer como a resposta errada sempre que o Spotify a escreve de um jeito diferente da nossa lista: chinês simplificado para um artista da China continental (演员 ao lado de 演員), um título em inglês para K-pop (Spring Day é 봄날), um parêntese de largura inteira, um espaço a mais. Agora o quiz lê tudo isso como a mesma música.",
      "O modo Playlist de cada um juntava todas as músicas chinesas, japonesas ou coreanas de um artista numa música só, então uma playlist de Jay Chou saía como uma única faixa de Jay Chou. Agora cada música conta.",
      "Uma pergunta de K-pop mostra a opção falsa no mesmo idioma da música verdadeira: 봄날 ao lado de um título em coreano, Spring Day ao lado de um em inglês. E um artista creditado de dois jeitos no Spotify (周興哲 e 周兴哲) conta como um só, então o quiz ainda consegue escolher a opção falsa mais difícil, do mesmo artista.",
    ],
  },
  "1.12.0": {
    headline:
      "Um começo mais simples: cole uma playlist, adicione jogadores, aperte Começar. Os outros modos e as configurações saem do caminho, e o Quiz de Gosto tem a sua própria página.",
    changes: [
      "O Quiz de Gosto agora fica em guessong.app/quiz — uma página própria em vez de um terceiro botão no formulário da festa. Os links antigos ainda levam você até lá.",
      "A página inicial pede três coisas: playlist, jogadores, Começar. A duração do trecho, o número de músicas e o Modo Campainha ficam atrás de uma linha que mostra como estão configurados, e o modo Playlist de cada um é um link embaixo de Começar.",
      "Durante uma rodada, Revelar a resposta é o único botão grande; pausar, repetir e a dica da capa do álbum ficam menores embaixo dele. Os três botões Ninguém saíram: se ninguém acertou, é só apertar Próxima música. Sair também saiu — Encerrar leva você ao placar.",
      "Todas as páginas carregam mais leves: estas notas de versão só são baixadas quando você as abre, e botões e links ficaram mais fáceis de tocar no celular.",
      "Num link de quiz que expirou, Faça o seu quiz agora leva à página do quiz e não ao jogo de festa.",
    ],
  },
  "1.11.0": {
    headline:
      "Quiz de Gosto: cada pergunta diz certo ou errado na hora do toque, e a prévia do link no chat fala do seu quiz, não do jogo de festa.",
    changes: [
      "Toque numa música e você fica sabendo ali mesmo se é ela — a música certa acende em verde, uma escolha errada fica vermelha — e então a próxima pergunta entra. A pontuação vem no final; a lista de respostas embaixo dela saiu, já que você viu todas as respostas.",
      "Colado no Facebook, no Messenger ou no X, o link do quiz agora aparece como o seu quiz — de quem é o gosto, quantas perguntas, com a própria imagem — em vez do cartão da página inicial. Antes ele mostrava “Guess the Song — Free Music Guessing Party Game”, sem o seu nome em lugar nenhum.",
      "Uma pergunta respondida continua respondida: voltar mostra a pergunta com o resultado, e recarregar no meio do quiz coloca você de volta na mesma pergunta, com os resultados que já viu.",
    ],
  },
  "1.10.0": {
    headline:
      "Quiz de Gosto, uma semana depois: o link abre no quiz, o seu progresso sobrevive a uma recarga, e um nome já usado é recusado antes de você começar.",
    changes: [
      "“Faça um para os seus amigos” agora cai no formulário do Quiz de Gosto, e não no jogo de festa no topo da página.",
      "Se alguém no ranking já tem o seu nome, você fica sabendo antes de começar, e não depois de vinte perguntas. Já terminou antes neste celular? O seu resultado volta com um toque, em vez de virar uma segunda linha no ranking.",
      "Recarregar no meio do quiz, ou deslizar para voltar no celular, não joga mais as suas respostas fora. Voltar vai para a pergunta anterior; o seu progresso está onde você deixou.",
      "As duas músicas não entregam mais a resposta pelo jeito de escrever o nome do cantor — a opção falsa leva o crédito do jeito que a sua playlist credita aquele artista.",
      "Colado num grupo de conversa, o link do quiz agora aparece com imagem, como o da página inicial.",
      "Um veredito novo entre “Quase lá” e “Completo estranho”: fique entre metade e seis em dez e é cara ou coroa, não um estranho. Estranho agora quer dizer pior do que chutar.",
      "A página de resultados atualiza com um toque e só coroa “Todo mundo sabia” quando todo mundo sabia mesmo. Compartilhar e copiar avisam quando falham. Fazer um segundo quiz não esconde mais o link que você acabou de criar, e a página inicial em chinês e a página sobre o jogo agora mencionam o quiz.",
    ],
  },
  "1.9.0": {
    headline:
      "Quiz de Gosto — transforme a sua playlist num link. Os amigos abrem no próprio celular, adivinham quais músicas são mesmo suas e caem num ranking de quem conhece você melhor.",
    changes: [
      "Um terceiro modo na página de configuração. Cole uma playlist, escolha de 10 a 50 perguntas, coloque o seu nome se quiser, e você recebe um link e um QR code. Nada para instalar, ninguém precisa estar na mesma sala.",
      "Cada pergunta é um duelo: duas músicas ocupam a tela, uma está de verdade na playlist, toque naquela em que você acredita. Se travar, uma dica racionada toca a música que está mesmo lá. As dicas pesam contra você num empate, então o jogo continua sendo adivinhar.",
      "Um ranking no próprio link. Os cinquenta primeiros a terminar entram no ranking com o nome que digitaram, uma vez cada. O link dura uma semana.",
      "Uma página de resultados para quem criou o quiz: quantas pessoas responderam, a classificação completa e, para cada pergunta, quantas acertaram. Só aparece no aparelho que criou o quiz, porque mostra as respostas.",
      "A página do quiz aparece no idioma do seu celular, e a prévia do link num grupo de conversa leva o nome do dono no idioma dele.",
    ],
  },
  "1.8.0": {
    headline:
      "Seis guias novos — ideias de rodadas de quiz, como organizar um para um grupo grande, jogar por videochamada e o que fazer quando uma única música não tem trecho.",
    changes: [
      "Doze formatos de rodada de quiz musical, organizados pelo que cada um faz com a sala — quais deixam um jogador mais quieto ganhar e onde cada um se encaixa na ordem da noite.",
      "Um guia para organizar um quiz para vinte pessoas ou mais: as três coisas que quebram nesse tamanho, e por que times resolvem todas de uma vez.",
      "Como organizar um pelo Zoom, Meet ou Discord — a configuração de áudio exata para ligar em cada um, e a regra que você precisa abandonar porque cada pessoa ouve o trecho num momento diferente.",
      "Por que uma música pode ficar muda quando o resto da playlist toca bem, e como distinguir uma falta real no catálogo de um limite temporário imposto a nós.",
      "As regras do jogo de adivinhar a música escritas direito, com nove variações e as quatro regras da casa que vale combinar antes de começar.",
      "Um olhar em linguagem simples sobre licenciamento de música para noites de quiz: quando se aplica, quem normalmente já tem a licença, e o que um trecho de prévia de trinta segundos cobre e não cobre.",
    ],
  },
  "1.7.5": {
    headline:
      "Corrigido o trecho que tocava uma música diferente da que estava no cartão de resposta — tanto o caso do trecho que chegava atrasado quanto o da gravação errada.",
    changes: [
      "Se você se cansava de esperar em “Procurando o áudio…” e apertava Pular música ou Revelar a resposta, o trecho que ainda estava carregando podia começar a tocar na música seguinte, ou por cima da resposta que você tinha acabado de revelar. Agora ele é descartado.",
      "Músicas com títulos muito comuns podiam tocar uma banda cover ou uma versão de karaokê em vez da gravação verdadeira, o que contradizia o cartão de resposta. A checagem que confere o artista não aceita mais um nome como “Hello Adele Tribute” como se fosse Adele.",
      "Faixas marcadas como remasterizadas ou ao vivo podiam acabar tocando outra música do mesmo álbum. Agora o título é comparado sem essas marcações, então a versão remasterizada encontra a própria gravação.",
    ],
  },
  "1.7.4": {
    headline:
      "Corrigida a tela de erro que podia substituir um jogo inteiro, e o site agora avisa antes de a cota diária de playlists acabar, e não depois.",
    changes: [
      "Apertar Começar podia terminar em “Application error: a client-side exception has occurred”, sem nada para clicar e nada para ler. Isso acabou, e se alguma outra coisa quebrar desse jeito você agora recebe uma mensagem de verdade e um botão para começar de novo, em vez de uma página em branco.",
      "Se o seu navegador impede os sites de salvar dados, o jogo dizia que a playlist não pôde ser carregada — e você passava a noite trocando de playlist sem sair do lugar. Agora ele diz que é o navegador, e o que mudar.",
      "Todo mundo aqui divide uma única cota do Spotify, e ela pode acabar num dia movimentado. Quando está chegando perto, você agora vê um aviso enquanto o site ainda funciona, para carregar a sua playlist antes que faça diferença. Playlists que já foram jogadas nunca são afetadas.",
    ],
  },
  "1.7.3": {
    headline:
      "Quando o site não consegue carregar playlists novas, o aviso agora diz o motivo, pede desculpas e mostra onde está o código-fonte, se você preferir não esperar.",
    changes: [
      "O aviso diz que o GuessSong é gratuito e que as regras do Spotify não deixam nenhum jeito de comprar uma cota maior. Antes ele dizia só que a cota tinha acabado, o que soa como se ninguém cuidasse do site ou como algo que dinheiro resolveria. Nenhuma das duas coisas é verdade, e ele pede desculpas por isso.",
      "O aviso agora tem um link para o código-fonte. O GuessSong é open source, então quem preferir não dividir uma cota com todo mundo pode rodar a própria cópia com a própria conta do Spotify.",
      "Num celular pequeno, dá para rolar o aviso. A mensagem ficou mais longa, e a página atrás dele fica travada enquanto ele está aberto, então a última linha ficava fora de alcance.",
    ],
  },
  "1.7.2": {
    headline:
      "Quando o Spotify corta o site, você agora descobre antes de colar uma playlist, e não depois de apertar Começar.",
    changes: [
      "Um aviso logo na entrada quando playlists novas não estão carregando. O Spotify limita o site inteiro como se fosse um só, então quando a cota diária acaba ninguém consegue carregar nada novo — e até agora o único jeito de descobrir era colar um link, apertar Começar e ser recusado.",
      "O aviso sai sozinho. Ele lê o mesmo sinal que o jogo lê, então some no momento em que o Spotify volta a responder, sem ninguém precisar lembrar de tirá-lo.",
      "Os jogadores que entram numa sala de Playlist de cada um também veem o aviso, já que o envio deles passa pelo mesmo lugar. Uma sala que não juntava nada, em silêncio, era a pior versão disso.",
      "O site agora distribui ao longo do dia quantas playlists novas carrega do Spotify, em vez de gastar a cota tão rápido quanto ela chega. Num dia movimentado, isso significa que alguns anfitriões precisam esperar de vez em quando — é a troca para o Spotify não barrar todas as playlists novas por treze horas seguidas, que foi o que aconteceu esta semana.",
      "As playlists que você já carregou continuam funcionando durante tudo isso. Aconteça o que acontecer com o Spotify, uma festa que já começou não é interrompida.",
    ],
  },
  "1.7.1": {
    headline:
      "O Spotify cortou o site inteiro por um dia, então carregar uma playlist agora custa a metade e a mensagem que você recebe quando isso acontece é honesta.",
    changes: [
      "Carregar uma playlist pede ao Spotify a metade do que pedia. Cada jogo mandava dois pedidos quando um bastava, e isso é boa parte do motivo de a cota compartilhada ter acabado.",
      "Uma playlist que você usou ontem à noite carrega na hora hoje à noite. Antes elas eram esquecidas depois de seis horas, tempo curto o bastante para não cobrir o intervalo entre duas festas.",
      "Quando o Spotify recusa todo mundo, você fica sabendo o que aconteceu de verdade, em vez de ver uma contagem regressiva. A mensagem antiga prometia uma espera de alguns minutos mesmo quando a resposta real era o dia seguinte, então você voltava e ouvia a mesma coisa de novo.",
      "As playlists já carregadas continuam funcionando enquanto isso acontece, então uma festa no meio do jogo não é interrompida por outra pessoa que está começando o dela.",
    ],
  },
  "1.7.0": {
    headline:
      "Agora existe uma seção de guias, e toda página tem um rodapé de verdade, com política de privacidade e termos.",
    changes: [
      "Guias. Oito textos mais longos sobre como conduzir uma noite dessas: como ser o anfitrião de uma noite de quiz musical, como escolher uma playlist que funciona bem no jogo, o que a duração do trecho faz com a sala, como pontuar para que a última rodada ainda importe, e o que fazer quando uma playlist do Spotify se recusa a carregar. O link está no rodapé de todas as páginas.",
      "Uma política de privacidade, termos de uso e uma página de contato — a política de privacidade e os termos em inglês e em chinês. A política de privacidade diz exatamente o que é guardado e por quanto tempo, o que, para um jogo sem contas, é uma lista mais curta do que você imagina.",
      "Um rodapé só em todo lugar. A página inicial, a página de como jogar e a página em chinês tinham cada uma o seu; agora dividem um, então os links para as políticas, os guias e as notas de versão ficam no mesmo lugar em todas as páginas.",
    ],
  },
  "1.6.0": {
    headline:
      "Os jogos de Playlist de cada um agora devolvem a playlist combinada no final e contam como foram os palpites de verdade.",
    changes: [
      "Copiar o mix. No fim de um jogo de Playlist de cada um há um botão que copia a lista combinada inteira, com cada música creditada a quem a trouxe, pronta para colar no grupo. Quem enviou uma playlist aparece na lista mesmo que nenhuma música dela tenha entrado — a pessoa veio, então está na lista.",
      "Uma linha embaixo do placar final dizendo quantas músicas ninguém soube o nome e quantas foram ligadas à playlist certa. Duas festas podem terminar com o mesmo placar depois de noites completamente diferentes, e essa é a parte que o placar não mostra.",
      "O cartão de gosto não imprime mais um título de prêmios vazio quando o grupo não tem músicas em comum e nenhum prêmio pode ser calculado — que é exatamente o que acontece quando a música de cada um vem de um lugar diferente.",
      "O prêmio de gosto mais obscuro ia para quem tinha enviado a playlist primeiro sempre que ninguém acertava as músicas de ninguém. Agora vai para quem trouxe mais músicas que ninguém soube de quem eram.",
    ],
  },
  "1.5.0": {
    headline:
      "Agora você pode escolher qualquer número de músicas, e as playlists de exemplo da página inicial saíram.",
    changes: [
      "Número de músicas tem uma caixa em que você pode digitar. Os botões de 10, 20, 30, 50 ou a playlist inteira continuam lá, mas se você quer uma rodada de 7 músicas antes do jantar, digite 7. Qualquer valor até 500 funciona, e uma playlist mais curta simplesmente toca todas as faixas que tem.",
      "As três playlists de exemplo da página inicial foram removidas, junto com a rodada solo que elas iniciavam. O GuessSong é um jogo para uma sala cheia de gente, e a página inicial agora diz só isso: cole uma playlist, adicione nomes, jogue.",
    ],
  },
  "1.4.0": {
    headline:
      "As salas ficam mais estáveis quando muita gente escaneia ao mesmo tempo, e o app inteiro depende bem menos do armazenamento.",
    changes: [
      "Quando várias pessoas enviavam uma playlist no mesmo instante — que é o que acontece quando todo mundo escaneia o QR code junto — uma delas podia sumir da sala sem aviso. Duas pessoas também não podem mais acabar dividindo o mesmo nome.",
      "No mês passado o site caiu porque o nosso armazenamento bateu no limite mensal. Revisamos tudo o que mexe nele: a tela da sala agora confere com menos frequência quando ninguém novo está chegando, e as partes que buscam os trechos das músicas pararam de fazer a mesma pergunta várias vezes. O mesmo jogo, com uma fração do uso.",
      "A lista da sala continua atualizando com a mesma rapidez enquanto as pessoas entram — ela só desacelera depois de um tempo sem ninguém novo, e volta a acelerar no instante em que alguém chega.",
    ],
  },
  "1.3.2": {
    headline:
      "As playlists voltaram a carregar, e um jogo de Playlist de cada um agora toca o número inteiro de músicas que você escolheu.",
    changes: [
      "Durante um tempo nenhuma playlist carregava, e a mensagem culpava o seu link. O link estava certo — o nosso armazenamento tinha batido no limite mensal e o site inteiro caiu junto. Agora o jogo continua funcionando quando isso acontece.",
      "Os jogos de Playlist de cada um ficavam mais curtos do que o número pedido, sem aviso, e quanto mais gosto em comum dois jogadores tinham, mais curtos ficavam — duas pessoas que gostam da mesma música podiam escolher 8 músicas cada e receber 12 em vez de 16. Agora o jogo completa até a quantidade inteira.",
      "Depois que uma sala expira ou o jogo começa, o app para de consultá-la. Antes, uma aba esquecida ficava perguntando sobre aquela sala o dia inteiro.",
    ],
  },
  "1.3.1": {
    headline:
      "Quando uma playlist não abre, o jogo diz isso na hora, em vez de fazer você esperar duas vezes pela mesma resposta.",
    changes: [
      "Tocar em Começar de novo numa playlist que não conseguimos abrir agora responde na hora. Antes, cada toque ia buscar e voltava com a mesma mensagem.",
      "Os ícones do app e a imagem de prévia dos links compartilhados agora são feitos com antecedência, então as páginas e os links compartilhados abrem mais rápido.",
    ],
  },
  "1.3.0": {
    headline:
      "Se você jogou no celular de outra pessoa, agora dá para achar o caminho de volta — o jogo finalmente diz como se chama.",
    changes: [
      "A tela de Fim de jogo agora mostra um QR code. Todo mundo na sala já está com o celular na mão por causa da campainha, então quem quiser organizar a próxima festa é só apontar para a tela.",
      "Os cartões de resultado salvos também levam um QR code. Até agora, um cartão mandado para um grupo dizia o nome do jogo e mais nada, então quem o recebia já precisava saber onde nos encontrar.",
      "As páginas da campainha e da playlist no seu celular agora dizem o que é isto e trazem um link de volta. Antes eram um beco sem saída: você apertava a campainha, o jogo acabava, e a página nunca mencionava o nome.",
    ],
  },
  "1.2.0": {
    headline:
      "O trecho que você ouve agora é a gravação do cartão de resposta — não um cover, nem outra música que por acaso tem o mesmo título.",
    changes: [
      "Às vezes o trecho que tocava era a gravação errada. Procurávamos as músicas pelo título e pegávamos o que voltasse primeiro, então uma versão cover, ou uma música sem relação com o mesmo nome, podia ganhar — pedir Hello, da Adele, podia trazer uma versão infantil dela. Pior: guardávamos essa resposta por um ano. Agora conferimos o artista e a duração exata da faixa antes de tocar qualquer coisa, e se nenhum dos dois bate dizemos que não há áudio, em vez de tocar algo errado.",
      "Músicas chinesas, japonesas e coreanas são encontradas com muito mais confiança. Os serviços de música de onde vêm os trechos costumam listá-las com um nome em inglês, então conferir só o artista nunca funcionou para elas — já a duração de uma gravação é o mesmo número em qualquer idioma, e é isso que comparamos agora.",
    ],
  },
  "1.1.0": {
    headline:
      "Menos músicas aparecem mudas, e as que tocam começam mais rápido. Além disso, as mensagens de quando algo dá errado finalmente estão no seu idioma.",
    changes: [
      "Músicas que apareciam como “sem áudio” muitas vezes tinham áudio o tempo todo. Quando muita gente jogava ao mesmo tempo, o serviço de onde vêm os trechos nos mandava ir mais devagar — e nós anotávamos isso como “esta música não tem trecho” e parávamos de perguntar por uma semana. Agora distinguimos as duas coisas, e uma música só é descartada quando realmente não tem nada.",
      "Os trechos de um jogo inteiro agora são buscados no momento em que você chega à tela do jogo, em vez de um por vez enquanto você joga. O primeiro Play é mais rápido, e um momento ruim da internet não cai mais em você no meio da rodada.",
      "Se um trecho fica mudo porque o link dele expirou, o jogo busca um novo e segue em frente, em vez de pular a rodada.",
      "Playlists que se recusavam a carregar nos horários de pico. O Spotify limita quanto o site inteiro pode pedir, não quanto você pode, então a playlist de uma pessoa podia falhar por causa das de todas as outras. Agora lembramos as playlists que já vimos, e quando nos mandam esperar, dizemos isso em vez de dizer que o seu link está errado.",
      "Todas as mensagens de erro agora aparecem em chinês ou em inglês, conforme o celular que as lê — então um convidado que escaneia o QR code de outra pessoa consegue ler o que deu errado, seja qual for o idioma do anfitrião.",
      "Playlists muito longas agora sorteiam as músicas da lista inteira, em vez de pegar sempre as primeiras centenas, então a mesma playlist rende um jogo diferente a cada vez.",
    ],
  },
  "1.0.0": {
    headline:
      "GuessSong 1.0. O jogo de festa, o Modo Campainha, o modo Playlist de cada um (Mixed Playlist Mode) e o site em chinês estão todos prontos — esta versão dá nome a isso, em vez de acrescentar algo.",
    changes: [
      "Este painel. De agora em diante, cada versão ganha aqui uma nota em linguagem simples, em inglês e em chinês, aberta pelo rodapé de qualquer página.",
      "O caminho do QR code agora é medido de ponta a ponta. Um código que as pessoas escaneiam mas não conseguem concluir aparece como algo a consertar, em vez de parecer, em silêncio, que ninguém escaneou.",
    ],
  },
  "0.4.0": {
    headline: "Mais fácil de achar, e agora dá para ler em chinês.",
    changes: [
      "Uma versão do site em chinês tradicional em /zh — escrita diretamente em chinês, e não traduzida por máquina.",
      "A página inicial agora explica como o jogo funciona de verdade e responde às seis perguntas que as pessoas mais fazem, em vez de ser um formulário e um parágrafo.",
    ],
  },
  "0.3.0": {
    headline: "Uma campainha para cada um.",
    changes: [
      "Modo Campainha — cada jogador aperta a campainha no próprio celular, então o anfitrião pode parar de arbitrar “quem falou primeiro” e jogar de verdade. O anfitrião aperta com a barra de espaço.",
      "Um QR code para tudo. O Modo Campainha e o modo Playlist de cada um entregavam dois códigos diferentes em duas páginas diferentes; agora os jogadores escaneiam uma vez e recebem os dois.",
      "O anfitrião pode adicionar a própria playlist no modo Playlist de cada um. Ele está segurando a tela que todos os outros escaneiam, então nunca conseguia escaneá-la.",
      "Apertar a campainha pausa o trecho para a sala ouvir a resposta, e Continuar, Parar e Repetir ficam disponíveis até você revelar.",
      "Uma resposta errada passa a pergunta para quem apertou em seguida, em vez de encerrar a rodada.",
      "O código da sala agora aparece depois das configurações, e não antes — é o último passo, quando chega mesmo a hora de reunir as pessoas.",
      "Certo e Errado não faziam nada depois que a resposta era revelada.",
    ],
  },
  "0.2.0": {
    headline: "Jogue com a música de todo mundo, não só com a do anfitrião.",
    changes: [
      "Playlist de cada um (Mixed Playlist Mode) — cada pessoa adiciona a própria playlist, e o GuessSong junta todas numa rodada só e tira as repetidas. Passe o celular do anfitrião de mão em mão, ou deixe cada um escanear um QR code no seu.",
      "Um ponto extra para quem adivinhar de qual playlist veio a faixa.",
      "Um cartão de gosto (Taste Card) para compartilhar no fim de um jogo de Playlist de cada um: as faixas que todos tinham, o gosto mais obscuro e o mais popular.",
      "Dois jogadores enviando uma playlist ao mesmo tempo podiam sobrescrever um ao outro sem aviso.",
    ],
  },
};
