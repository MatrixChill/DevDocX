/**
 * Editorial notes that turn each trail from a link list into a lesson:
 * prerequisites, the exercise that proves the step worked, and the mistakes
 * that actually happen. Kept separate from the trail data so the catalogue
 * slugs and the teaching material can evolve independently.
 */
export type TrailNotes = {
  prerequisites: string[];
  exercise: string;
  pitfalls: { problem: string; fix: string }[];
  /** Observable checks that say the trail is finished, not just read. */
  completion?: string[];
};

export const TRAIL_NOTES: Record<string, TrailNotes> = {
  "primeira-semana": {
    prerequisites: ["Um computador com acesso à internet", "Permissão para instalar programas", "Nenhuma experiência prévia"],
    exercise:
      "Cria uma pasta chamada ola, um ficheiro index.html com um título teu, abre-o no browser e faz o primeiro commit desse ficheiro.",
    pitfalls: [
      {
        problem: "O comando não é reconhecido no terminal",
        fix: "Fecha e reabre o terminal depois de instalar; no Windows confirma que a opção de adicionar ao PATH ficou marcada.",
      },
      {
        problem: "O Git pede nome e email antes do primeiro commit",
        fix: "Corre git config --global user.name e user.email uma vez. Não é preciso repetir por projeto.",
      },
      {
        problem: "A página abre em branco",
        fix: "Confirma que o ficheiro se chama index.html e que está na mesma pasta onde correste o comando.",
      },
    ],
  },
  "frontend-primeiro-site": {
    prerequisites: ["Saber criar e guardar ficheiros", "Um editor instalado", "Vontade de ver o resultado no browser"],
    exercise:
      "Constrói uma secção com título, dois parágrafos e um botão. Muda o espaçamento entre eles até o olho descansar.",
    pitfalls: [
      {
        problem: "O layout salta em ecrãs pequenos",
        fix: "Usa grid com colunas que colapsam (grid-template-columns: 1fr) e testa a 375px antes de acrescentar mais.",
      },
      {
        problem: "Texto cinzento ilegível",
        fix: "Mede o contraste: texto normal precisa de 4.5:1. Um cinzento mais escuro resolve mais do que aumentar o tamanho.",
      },
    ],
  },
  "csharp-do-zero": {
    prerequisites: ["Noções de terminal", "Windows, macOS ou Linux", "Espaço em disco para o SDK"],
    exercise:
      "Cria uma API mínima com um endpoint /ola que devolve o teu nome e confirma-o no browser antes de acrescentar qualquer outra coisa.",
    pitfalls: [
      {
        problem: "dotnet não é reconhecido",
        fix: "Instala o SDK (não só o runtime) e reabre o terminal. dotnet --info deve mostrar a versão.",
      },
      {
        problem: "Conflito entre versões do .NET",
        fix: "Um global.json na raiz do projeto fixa a versão do SDK e evita que uma atualização mude o comportamento.",
      },
    ],
  },
  "python-primeiro-servico": {
    prerequisites: ["Python instalado", "Saber correr um script", "Noções de HTTP ajudam, mas não são obrigatórias"],
    exercise:
      "Expõe um endpoint que recebe um nome e devolve uma saudação validada. Testa com um nome inválido e vê o erro.",
    pitfalls: [
      {
        problem: "Funciona na tua máquina e falha noutra",
        fix: "Fixa as dependências num lockfile e usa um ambiente virtual por projeto. É esse o objetivo do uv.",
      },
      {
        problem: "O servidor não recarrega",
        fix: "Confirma que estás a correr com --reload e que o ficheiro tem o nome que o comando indica.",
      },
    ],
  },
  "ia-no-editor": {
    prerequisites: ["Um projeto num repositório Git", "Um editor com terminal", "Hábito de rever diffs"],
    exercise:
      "Pede ao agente uma alteração pequena, revê o diff linha a linha e corre os testes antes de aceitar. Se não souberes explicar uma linha, não a aceites.",
    pitfalls: [
      {
        problem: "O agente inventa uma API que não existe",
        fix: "Dá-lhe documentação indexada e pede para citar o ficheiro onde viu a função. Sem fonte, verifica antes de usar.",
      },
      {
        problem: "Custos inesperados por contexto enorme",
        fix: "Limita o contexto ao diretório relevante, usa regras no AGENTS.md e evita anexar o repositório inteiro.",
      },
    ],
  },
  "design-para-devs": {
    prerequisites: ["Um browser com devtools", "Vontade de apagar o que não serve"],
    exercise:
      "Escolhe uma página tua e reduz a três níveis de texto e uma cor de acento. Se algo competir com o título, remove ou atenua.",
    pitfalls: [
      {
        problem: "Tudo parece igualmente importante",
        fix: "Hierarquia faz-se com tamanho, peso e espaço — não com mais cores. Um só acento chega.",
      },
      {
        problem: "Vidro sem contraste",
        fix: "Garante uma superfície sólida por baixo do texto e testa com fundo claro, escuro e imagem.",
      },
    ],
  },
  "stack-gratuita": {
    prerequisites: ["Um projeto pequeno para publicar", "Conta de email", "Nenhum cartão de crédito"],
    exercise:
      "Publica uma página estática e abre-a num telemóvel. Regista quanto tempo demorou desde o commit até estar no ar.",
    pitfalls: [
      {
        problem: "O plano gratuito tem limites que não leste",
        fix: "Confirma tráfego, horas de execução e número de projetos antes de assumir que serve. Os limites mudam.",
      },
      {
        problem: "Base de dados gratuita adormece",
        fix: "Verifica a política de suspensão do fornecedor e prepara um plano para o primeiro acesso lento.",
      },
    ],
  },
  "skills-com-qualidade": {
    prerequisites: [
      "Um agente com suporte a skills (Claude Code, Codex, Cursor ou OpenCode)",
      "Um repositório descartável para testar",
      "Capacidade de ler um SKILL.md e os scripts que ele invoca",
    ],
    exercise:
      "Instala uma única skill de método, usa-a numa tarefa pequena e escreve três linhas: o que mudou na decisão, o que custou em contexto e se a manterias.",
    pitfalls: [
      {
        problem: "Instalaste uma coleção inteira e o agente ficou mais lento",
        fix: "Remove o conjunto e instala apenas a skill necessária. Cada descrição ocupa contexto em todas as conversas.",
      },
      {
        problem: "A skill parece popular mas as instruções são vagas",
        fix: "As instalações contam uso, não qualidade. Lê o SKILL.md: se não tiver passos verificáveis, não a promovas.",
      },
      {
        problem: "A skill pede permissões que não precisas",
        fix: "Corre o agente em modo de aprovação por passo e limita o diretório de trabalho. Uma skill não deve precisar da tua home inteira.",
      },
    ],
  },
  "seguranca-essencial": {
    prerequisites: ["Um serviço ou repositório teu", "Acesso às definições do fornecedor", "Autorização para testar a tua própria rede"],
    exercise:
      "Ativa 2FA numa conta crítica e corre um scanner de segredos no teu repositório. Corrige o primeiro resultado antes de continuar.",
    pitfalls: [
      {
        problem: "Uma chave apareceu no histórico do Git",
        fix: "Revoga a chave imediatamente. Apagar o commit não chega: o histórico pode já ter sido copiado.",
      },
      {
        problem: "Ferramentas de rede em sistemas alheios",
        fix: "Só em infraestrutura tua ou com autorização escrita. Fora disso é intrusão, mesmo com boa intenção.",
      },
    ],
  },
  "web-html-css-js": {
    prerequisites: ["Um editor de texto instalado", "Vontade de abrir o browser para testar", "Nenhum framework necessário"],
    exercise:
      "Constrói uma página de contacto com nome, email e mensagem, valida os campos em JavaScript e mostra o erro ao lado do campo, não num alert.",
    pitfalls: [
      {
        problem: "O CSS não carrega e a página fica sem estilo",
        fix: "Confirma o caminho relativo no <link> e abre as DevTools → Network. Um 404 no style.css explica tudo; caminhos absolutos partem em subpastas.",
      },
      {
        problem: "O formulário recarrega a página ao submeter",
        fix: "Falta event.preventDefault() no handler de submit. Sem isso, o browser navega e o JavaScript que escreveste nunca chega a mostrar o resultado.",
      },
    ],
    completion: [
      "A página abre a 375 px e a 1440 px sem scroll horizontal.",
      "O formulário mostra um erro por campo e um estado de sucesso, sem alert().",
      "O URL publicado carrega e o formulário funciona numa janela anónima.",
    ],
  },
  "typescript-progressivo": {
    prerequisites: ["JavaScript com funções, objetos e arrays", "Node.js instalado", "Um projeto pequeno para experimentar"],
    exercise:
      "Tipa a resposta de uma API e valida-a em runtime. Depois passa um objeto inválido: o compilador deve aceitar o teste, mas a validação tem de o rejeitar.",
    pitfalls: [
      {
        problem: "O compilador aceita, mas a API devolve outra coisa",
        fix: "Tipos não existem em runtime. Valida o JSON na fronteira com Zod ou equivalente; o tipo deve vir da validação, não de uma asserção.",
      },
      {
        problem: "Ligar strict parte centenas de erros",
        fix: "Liga uma opção de cada vez e resolve por pasta. Desligar strict para sempre troca erros visíveis por bugs silenciosos.",
      },
    ],
    completion: [
      "tsc --noEmit passa sem any novo no código alterado.",
      "Existe pelo menos uma validação de dados externos com teste de entrada inválida.",
      "O CI corre a verificação de tipos e o build falha quando ela falha.",
    ],
  },
  "react-next-producao": {
    prerequisites: ["JavaScript moderno e JSX", "Node.js 20 ou superior", "Noções de HTTP e formulários"],
    exercise:
      "Constrói uma lista de tarefas com dados carregados no servidor e uma ação que persiste. Depois testa o fluxo completo num browser real.",
    pitfalls: [
      {
        problem: "'use client' espalhado por toda a aplicação",
        fix: "Move eventos e estado para folhas pequenas. Se um componente só formata dados, pode ficar no servidor e poupar JavaScript ao browser.",
      },
      {
        problem: "A página funciona em dev e falha no build",
        fix: "Corre npm run build e npm start antes de publicar. Acesso a window, cookies ou env fora do sítio certo só aparece no build de produção.",
      },
    ],
    completion: [
      "O build de produção passa e a aplicação arranca com next start.",
      "Um teste Playwright cobre o fluxo principal contra o build, não só contra o dev server.",
      "O deploy tem preview por branch e um rollback testado.",
    ],
  },
  "git-github-colaboracao": {
    prerequisites: ["Git instalado e configurado", "Conta no GitHub", "Um repositório teu para treinar"],
    exercise:
      "Cria uma branch, faz dois commits pequenos, abre um pull request teu, revê o diff e integra. Depois desfaz um commit com revert e explica o resultado.",
    pitfalls: [
      {
        problem: "O push é rejeitado porque o remoto avançou",
        fix: "Faz git pull --rebase (ou merge) e resolve os conflitos localmente. Não uses push --force numa branch partilhada.",
      },
      {
        problem: "Um segredo entrou num commit",
        fix: "Revoga a chave primeiro. Depois remove-a do histórico com git filter-repo, mas assume que pode já ter sido copiada.",
      },
    ],
    completion: [
      "Um pull request teu tem descrição com problema, decisão e como testar.",
      "O CI corre no pull request e bloqueia o merge quando falha.",
      "Sabes desfazer uma alteração publicada com revert sem reescrever a história.",
    ],
  },
  "bases-de-dados": {
    prerequisites: ["Terminal e Docker básicos", "Noções de uma API HTTP", "Vontade de escrever SQL à mão"],
    exercise:
      "Modela autores e livros, cria as tabelas com chaves estrangeiras, insere dados e escreve uma consulta com JOIN e contagem por autor.",
    pitfalls: [
      {
        problem: "A migração funciona local e falha em produção",
        fix: "A base local tem outra versão ou dados diferentes. Aplica migrações numa cópia com o mesmo schema e testa o rollback.",
      },
      {
        problem: "Consulta lenta sem índice",
        fix: "Corre EXPLAIN ANALYZE, confirma a coluna filtrada e cria o índice certo. Um índice a mais também atrasa escritas.",
      },
    ],
    completion: [
      "O schema tem chaves estrangeiras e uma migração aplicada e revertida com sucesso.",
      "Uma consulta com JOIN devolve o resultado esperado e o plano mostra uso de índice.",
      "Os testes correm contra PostgreSQL real, não apenas SQLite em memória.",
    ],
  },
  "claude-code-e-codex": {
    prerequisites: ["Um repositório com testes", "Node.js e um terminal", "Conta ou chave do fornecedor escolhido"],
    exercise:
      "Pede uma alteração pequena com critério escrito, revê o diff linha a linha e corre os testes. Se o agente não citar o ficheiro certo, corrige o contexto em vez de repetir o pedido.",
    pitfalls: [
      {
        problem: "O agente altera ficheiros que não devia",
        fix: "Escreve as proibições no AGENTS.md/CLAUDE.md e corre em modo de aprovação. Confirma o diretório de trabalho antes de aceitar.",
      },
      {
        problem: "A resposta parece certa mas o teste falha",
        fix: "A saída do agente não é evidência. Corre tu os comandos e lê o erro completo; se ele inventou uma API, pede a fonte ou verifica a documentação.",
      },
    ],
    completion: [
      "Existe um ficheiro de regras do projeto com comandos reais e três proibições.",
      "Uma alteração gerada foi revista e os testes passaram sem alterar asserções.",
      "Consegues explicar cada linha do diff aceite.",
    ],
  },
  "mcp-em-pratica": {
    prerequisites: ["Um agente configurado", "Noções de tokens e permissões", "Um projeto descartável para testar"],
    exercise:
      "Ativa o Playwright MCP e pede ao agente para abrir uma página local e descrever um erro de consola. Confirma que a ferramenta foi chamada e desativa-a no fim.",
    pitfalls: [
      {
        problem: "O servidor aparece na lista mas o agente não o usa",
        fix: "A descrição da ferramenta pode não corresponder ao pedido. Pergunta explicitamente pela ferramenta e verifica os logs do servidor MCP.",
      },
      {
        problem: "Um servidor pede um token com demasiados escopos",
        fix: "Cria um token só de leitura para o repositório ou organização necessária. Um MCP não precisa de acesso total à conta.",
      },
    ],
    completion: [
      "Dois servidores MCP estão ativos com uma justificação escrita para cada permissão.",
      "Uma resposta do agente depende de uma chamada real à ferramenta, verificável nos logs.",
      "Os tokens usados têm o menor escopo possível e foram revogados no fim do teste.",
    ],
  },
  "testar-e-depurar": {
    prerequisites: ["Um projeto com pelo menos uma função testável", "Node.js instalado", "Acesso às DevTools do browser"],
    exercise:
      "Reproduz um bug com um teste que falha, corrige-o e confirma que o teste passa. Depois corre o mesmo fluxo em Playwright.",
    pitfalls: [
      {
        problem: "O teste passa sozinho e falha na suite",
        fix: "Há estado partilhado entre testes. Limpa mocks e dados no beforeEach; testes independentes são a única forma de confiar na suite.",
      },
      {
        problem: "O seletor do Playwright parte quando o CSS muda",
        fix: "Usa getByRole e getByLabel, que descrevem o que o utilizador vê. Seletores por classe acoplam o teste à implementação.",
      },
    ],
    completion: [
      "Existe um teste de regressão que falharia se o bug voltasse.",
      "Um fluxo principal corre em Playwright contra o build de produção.",
      "Sabes identificar no DevTools se o problema é rede, JavaScript ou layout.",
    ],
  },
  "liquid-glass-e-3d": {
    prerequisites: ["CSS sólido, incluindo stacking e filtros", "React ou JavaScript para os efeitos", "Um browser com DevTools de rendering"],
    exercise:
      "Cria um cartão de vidro sobre uma imagem, com borda cromática e reflexo que segue o ponteiro. Mede o custo antes e depois de o ativar.",
    pitfalls: [
      {
        problem: "O vidro parece cinzento e baço",
        fix: "Falta conteúdo por baixo ou contraste suficiente. O backdrop-filter desfoca o que está atrás; sobre fundo liso, não há nada para desfocar.",
      },
      {
        problem: "A animação bloqueia o scroll em portáteis modestos",
        fix: "Limita DPR, pausa fora do ecrã e reduz partículas. Se o efeito não sobrevive a um portátil de 2019, ainda não está pronto.",
      },
    ],
    completion: [
      "O texto sobre o vidro cumpre contraste AA em três fundos diferentes.",
      "O efeito pausa fora do ecrã e desliga com prefers-reduced-motion.",
      "Lighthouse e o painel Performance mostram o custo antes/depois, sem regressão superior a 10 pontos.",
    ],
  },
  "publicar-projetos": {
    prerequisites: ["Aplicação a correr localmente", "Repositório no GitHub", "Conta num alojamento com plano gratuito"],
    exercise:
      "Publica um preview de uma branch, configura uma variável de ambiente e faz rollback para a versão anterior. Documenta os três passos.",
    pitfalls: [
      {
        problem: "Funciona local e dá 500 em produção",
        fix: "Compara variáveis de ambiente e versão do runtime. Lê os logs do alojamento antes de alterar código; a causa mais comum é uma chave ausente.",
      },
      {
        problem: "O domínio personalizado não tem HTTPS",
        fix: "Espera pela emissão do certificado e confirma os registos DNS. Não publiques dados sensíveis antes de o cadeado aparecer.",
      },
    ],
    completion: [
      "O build de produção corre localmente com npm start (ou equivalente).",
      "Existe um URL de preview por branch e um rollback testado.",
      "Nenhum segredo está no repositório e os logs do primeiro deploy foram lidos.",
    ],
  },
  "video-motion": {
    prerequisites: [
      "Um computador capaz de reproduzir vídeo 1080p",
      "Espaço em disco para os ficheiros originais",
      "Um guião ou uma ideia de 60 segundos",
    ],
    exercise:
      "Grava 30 segundos de ecrã, corta os silêncios, acrescenta uma legenda e exporta um MP4 a 1080p. Vê o resultado num telemóvel antes de o mostrares.",
    pitfalls: [
      {
        problem: "O vídeo fica com barras pretas ou esticado",
        fix: "Confirma a proporção do projeto antes de editar. Se o destino é vertical, começa o projeto em 9:16 em vez de recortar no fim.",
      },
      {
        problem: "O áudio está baixo ou saturado",
        fix: "Mantém os picos abaixo de -1 dB e ouve num telemóvel. Normalizar não corrige uma gravação com ruído de fundo.",
      },
      {
        problem: "O export demora e o ficheiro fica enorme",
        fix: "Exporta um master em alta qualidade e uma versão web com bitrate adequado. Não uses o master para tudo.",
      },
    ],
    completion: [
      "Existe um master e uma versão web exportados.",
      "As legendas estão legíveis e sincronizadas.",
      "O vídeo foi visto num telemóvel antes de ser partilhado.",
    ],
  },
  "creative-coding-shaders": {
    prerequisites: [
      "JavaScript moderno e noções de funções",
      "Um browser com DevTools",
      "Vontade de medir frame time, não apenas de ver o efeito",
    ],
    exercise:
      "Cria uma cena com 500 partículas que reage ao ponteiro, limita o DPR a 1.5 e mostra uma imagem estática quando prefers-reduced-motion está ativo.",
    pitfalls: [
      {
        problem: "A cena bloqueia o scroll e aquece o portátil",
        fix: "Pausa o loop fora do ecrã, reduz o número de partículas e limita o DPR. Mede o frame time antes de acrescentar mais camadas.",
      },
      {
        problem: "O shader funciona no ShaderToy mas não na aplicação",
        fix: "O ShaderToy fornece uniforms e um canvas próprios. Porta o fragment shader para o teu material e define as uniforms que faltam.",
      },
      {
        problem: "O efeito é a única forma de perceber a informação",
        fix: "Acrescenta texto, uma imagem estática ou um estado sem movimento. A experiência não pode depender de WebGL.",
      },
    ],
    completion: [
      "A cena corre a 60 fps numa máquina modesta ou degrada com elegância.",
      "Existe uma alternativa estática com prefers-reduced-motion.",
      "O contexto WebGL é libertado quando o componente sai do ecrã.",
    ],
  },
  "automacao-local": {
    prerequisites: [
      "Uma tarefa repetitiva que já fizeste manualmente",
      "Noções de HTTP e JSON",
      "Um serviço onde possas testar sem dados reais de terceiros",
    ],
    exercise:
      "Automatiza a leitura de um feed público para uma nota local. Regista a execução, força uma falha de rede e confirma que recebes a notificação e que o procedimento manual funciona.",
    pitfalls: [
      {
        problem: "O fluxo corre, mas ninguém sabe o que fez",
        fix: "Regista entrada, saída e erro de cada execução. Sem histórico, a automação esconde o problema em vez de o resolver.",
      },
      {
        problem: "A credencial fica exposta no fluxo",
        fix: "Usa variáveis de ambiente ou o gestor de credenciais da ferramenta. Nunca coles chaves num nó partilhado ou num repositório.",
      },
      {
        problem: "Uma falha na API parte o fluxo todo",
        fix: "Define retries com limite, uma notificação e um caminho manual. Não ponhas o fluxo a repetir indefinidamente.",
      },
    ],
    completion: [
      "O fluxo tem logs e uma notificação de falha.",
      "As credenciais estão fora do fluxo versionado.",
      "Existe um procedimento manual documentado para quando a automação falha.",
    ],
  },
};
