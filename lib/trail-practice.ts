/**
 * Practical material for the trails: a concrete example per step (what to type
 * and what to expect) and two exercises per trail with a check the reader can
 * perform. Editorial content, not benchmark results.
 */

export const TRAIL_EXAMPLES: Record<string, string[]> = {
  "primeira-semana": [
    "`code .` dentro da pasta do projeto abre o VS Code; se o comando falhar, abre o editor e usa File → Open Folder.",
    "`pwd` mostra onde estás, `ls` lista os ficheiros e `cd ola` entra na pasta. Se `ls` não mostrar `index.html`, estás na pasta errada.",
    "`git init`, `git add index.html`, `git commit -m \"primeira página\"`. O `git log --oneline` deve mostrar exatamente um commit.",
    "`npx create-next-app@latest ola --ts` cria o projeto; `npm run dev` abre em `http://localhost:3000` com a página de exemplo.",
  ],
  "frontend-primeiro-site": [
    "No CSS, `display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));` cria cartões responsivos sem media queries.",
    "`function Cartao({ titulo }: { titulo: string }) { return <h2>{titulo}</h2>; }` — um componente é uma função que devolve JSX.",
    "`npx shadcn@latest init` e depois `npx shadcn@latest add button`; o código aparece em `components/ui/button.tsx`, não numa dependência opaca.",
    "`<motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} />` só deve correr quando `useReducedMotion()` for falso.",
    "`npx lighthouse http://localhost:3000 --view` dá-te LCP, CLS e TBT antes de publicar; guarda o relatório para comparar.",
  ],
  "csharp-do-zero": [
    "`dotnet --info` lista SDKs e runtimes. Se não aparecer nenhum SDK, instala o SDK e não apenas o runtime.",
    "`dotnet new webapi -n MinhaApi` e `code MinhaApi` (ou abre no Rider): o template já inclui um endpoint `/weatherforecast`.",
    "`dotnet run` e abre `http://localhost:5xxx/swagger`; confirma que o contrato mostra o endpoint real.",
    "`dotnet new xunit -n MinhaApi.Tests` e `dotnet test`; um teste que falha de propósito prova que a suite está a correr.",
  ],
  "python-primeiro-servico": [
    "`uv init servico && cd servico && uv add fastapi uvicorn` cria `pyproject.toml` e `uv.lock` — o lockfile é o que torna a instalação reproduzível.",
    "`class Pedido(BaseModel): nome: str; quantidade: int = Field(gt=0)` rejeita quantidade zero antes de chegar à lógica.",
    "`uv run uvicorn main:app --reload` e abre `/docs`: o OpenAPI é gerado a partir dos tipos, não escrito à mão.",
    "`ollama run llama3.2` responde no terminal; a API fica em `http://localhost:11434`, sem enviar dados para fora.",
  ],
  "ia-no-editor": [
    "No Claude Code, `/init` lê o repositório e propõe um `CLAUDE.md`; revê-o antes de aceitar, porque é contexto persistente.",
    "Um `AGENTS.md` com `npm test`, `npm run lint` e “não alterar migrações” evita metade das perguntas repetidas.",
    "`claude mcp add playwright -- npx @playwright/mcp@latest` liga um browser real; confirma com `/mcp` que o servidor aparece.",
    "`npx vitest run` e `npx playwright test` antes de aceitar o diff. Se não correrem, o trabalho não está verificado.",
  ],
  "design-para-devs": [
    "Uma escala de 14/16/20/28/40 px com pesos 400/600 cria hierarquia suficiente para uma landing page.",
    "`--bg`, `--surface`, `--line`, `--fg`, `--accent` em CSS custom properties mudam o tema inteiro num sítio.",
    "`npx lucide` não é necessário: importa só os ícones usados (`import { ArrowRight } from \"lucide-react\"`) para não inflar o bundle.",
    "`backdrop-filter: blur(14px) saturate(1.2)` exige conteúdo por baixo; sem ele, o painel parece apenas cinzento.",
  ],
  "stack-gratuita": [
    "`docker run --name pg -e POSTGRES_PASSWORD=dev -p 5432:5432 -d postgres:17` dá-te Postgres local sem conta.",
    "`npx vercel` faz um preview; o plano gratuito tem limites de tráfego e funções — lê-os antes de assumir que chega.",
    "No Supabase gratuito, um projeto inativo pode ser pausado; para um portfólio, confirma a política de pausa.",
    "`npx excalidraw` não existe: usa `excalidraw.com` ou a app desktop; exporta SVG para o repositório.",
  ],
  "skills-com-qualidade": [
    "`npx skills add vercel-labs/skills --skill find-skills` instala a descoberta; pede “encontra uma skill para auditar acessibilidade” e confirma que a sugestão existe antes de instalar.",
    "`npx skills add mattpocock/skills --skill grill-me` instala uma skill pequena; a descrição deve caber numa linha e dizer quando é usada.",
    "`npx impeccable install` instala o vocabulário de design; em Codex escreve `$impeccable` em vez de `/impeccable`.",
    "`npx skills add obra/superpowers` instala o conjunto; para uma só skill, confirma o nome no README antes de assumir o comando.",
  ],
  "seguranca-essencial": [
    "No Bitwarden, ativa 2FA por app autenticadora e guarda os códigos de recuperação fora do telemóvel.",
    "`gitleaks detect --source . --verbose` encontra chaves no histórico. Se encontrares uma, revoga-a em vez de a apagar do commit.",
    "`npx semgrep --config auto .` corre regras comunitárias; revê os achados antes de os silenciar.",
    "`nmap -sV 192.168.1.10` só é aceitável na tua rede. Em redes de terceiros, pede autorização escrita.",
  ],
  "web-html-css-js": [
    "`npx serve .` publica a pasta atual em `http://localhost:3000`; é mais próximo do alojamento real do que abrir o ficheiro com duplo clique.",
    "No DevTools → Elements, desativa o CSS de uma regra: se o layout cair, a regra era estrutural, não decorativa.",
    "`document.querySelector('form').addEventListener('submit', (e) => { e.preventDefault(); })` impede o recarregamento e deixa-te ver o resultado.",
    "`npx lighthouse http://localhost:3000 --only-categories=accessibility` mostra labels em falta e contrastes falhados antes de publicares.",
  ],
  "typescript-progressivo": [
    "`npx tsc --noEmit` verifica sem gerar ficheiros; é o comando que deve correr no CI.",
    "Com `strict: true`, `const nome: string | undefined` obriga-te a tratar o caso ausente antes de usar `nome.length`.",
    "`npm i zod` e `const Pedido = z.object({ nome: z.string().min(1) })` dão validação em runtime e tipo inferido no mesmo sítio.",
    "`npx tsc --noEmit --watch` num terminal e o editor no outro: o erro aparece antes de chegares ao browser.",
  ],
  "react-next-producao": [
    "`npx create-next-app@latest app --ts --tailwind --eslint` cria a base; lê o `app/page.tsx` gerado antes de apagar.",
    "`npm run build && npm start` é o ensaio do deploy; erros de `window` ou de env aparecem aqui, não em dev.",
    "`npx shadcn@latest add button` copia o componente para `components/ui`; podes alterá-lo sem fazer fork de uma dependência.",
    "`npx playwright test --project=chromium` corre o fluxo real contra o servidor que indicares em `baseURL`.",
  ],
  "git-github-colaboracao": [
    "`git status` e `git diff` antes de `git add -p`: escolhes pedaços, não ficheiros inteiros.",
    "`git switch -c fix/formulario` cria a branch; `git log --oneline main..HEAD` mostra exatamente o que vais propor.",
    "`gh pr create --fill` abre o pull request a partir dos commits; revê a descrição antes de confirmar.",
    "`git revert <sha>` cria um commit que desfaz outro. É seguro em branches partilhadas, ao contrário de `reset --hard`.",
  ],
  "bases-de-dados": [
    "`docker run --name pg -e POSTGRES_PASSWORD=dev -p 5432:5432 -d postgres:17` e `docker exec -it pg psql -U postgres` dão uma base real em minutos.",
    "`EXPLAIN ANALYZE SELECT ...` mostra tempo e plano; sem `ANALYZE` vês a estimativa, não a execução.",
    "`npx prisma migrate dev --name add_autores` gera SQL versionado; abre o ficheiro em `prisma/migrations` e lê-o.",
    "`docker run --rm -e POSTGRES_PASSWORD=dev -p 5433:5432 postgres:17` numa porta separada isola os testes do desenvolvimento.",
  ],
  "claude-code-e-codex": [
    "`claude` abre a sessão no diretório atual; `/init` propõe um CLAUDE.md e `/mcp` lista os servidores ligados.",
    "`codex` arranca no modo de aprovação; confirma o diretório e o modelo antes de aceitar a primeira edição.",
    "Um `AGENTS.md` com `npm test`, `npm run lint` e “não alterar migrações” é lido antes de cada tarefa.",
    "`git diff` depois da sessão: se não conseguires explicar uma linha, não a aceites.",
  ],
  "mcp-em-pratica": [
    "`claude mcp add playwright -- npx @playwright/mcp@latest` liga um browser real; `claude mcp list` confirma o estado.",
    "`npx @modelcontextprotocol/inspector` abre uma interface para testar as ferramentas de um servidor antes de o dar ao agente.",
    "Um servidor de leitura deve usar um token só de leitura; confirma o escopo no fornecedor, não na documentação do MCP.",
    "Pede uma captura de rede ou um elemento real da página: sem chamada à ferramenta, a resposta é conhecimento geral, não observação.",
  ],
  "testar-e-depurar": [
    "`npx vitest run` corre uma vez e sai; `npx vitest` fica em watch. O CI usa sempre o primeiro.",
    "`npx playwright test --ui` mostra o passo a passo e a captura no momento da falha.",
    "No DevTools → Sources, um breakpoint em `debugger` ou na linha certa pára antes do erro e mostra o estado real.",
    "`k6 run script.js` com 20 VUs mede p95; um teste de carga sem limite de duração é um ataque à tua própria infraestrutura.",
  ],
  "liquid-glass-e-3d": [
    "`backdrop-filter: blur(14px) saturate(1.4)` só se nota com conteúdo atrás; testa sobre uma imagem e sobre texto, não sobre fundo liso.",
    "`@media (prefers-reduced-motion: reduce)` deve desligar o 3D e as animações, não apenas abrandá-las.",
    "`npm i three @react-three/fiber` e uma cena com `dpr={[1, 1.5]}` limita o custo; sem limite, um ecrã 3x multiplica píxeis por nove.",
    "No DevTools → Rendering, ativa Paint flashing: as áreas que repintam a cada frame dizem-te onde está o custo.",
  ],
  "publicar-projetos": [
    "`npm run build && npm start` é o primeiro teste de produção; se falhar aqui, não vale a pena publicar.",
    "`npx vercel` cria um preview ligado à pasta; `npx vercel --prod` promove, mas só depois dos testes.",
    "Uma variável em falta deve falhar no arranque com mensagem clara, não a meio de um pedido de utilizador.",
    "No painel do alojamento, confirma o deployment anterior e o botão de rollback antes de precisares deles.",
  ],
  "video-motion": [
    "`ffmpeg -i entrada.mp4 -vf scale=-2:1080 -c:v libx264 -crf 20 saida.mp4` cria um master 1080p; `-crf 20` é qualidade alta, não um valor mágico para todos os casos.",
    "No DaVinci Resolve, `File → Project Settings → Master Settings` define a resolução e a frame rate antes do primeiro corte; mudar depois desloca clips.",
    "`ffmpeg -i master.mp4 -vf subtitles=legendas.srt saida.mp4` queima legendas. Para web, prefere um ficheiro separado `.vtt` e mantém o master sem legendas.",
    "`ffprobe -v error -show_entries format=duration,size -of default=nw=1 master.mp4` confirma duração e tamanho antes de publicar.",
  ],
  "creative-coding-shaders": [
    "`const dpr = Math.min(window.devicePixelRatio, 1.5); renderer.setPixelRatio(dpr);` limita o custo sem tornar a cena visivelmente pior.",
    "`const observer = new IntersectionObserver(([entry]) => entry.isIntersecting ? start() : stop()); observer.observe(canvas);` pausa o loop fora do ecrã.",
    "Um fragment shader começa com `void main() { vec2 uv = gl_FragCoord.xy / uResolution; gl_FragColor = vec4(uv, 0.0, 1.0); }` — confirma as coordenadas antes de acrescentar ruído.",
    "`renderer.dispose(); geometry.dispose(); material.dispose();` liberta recursos WebGL quando o componente desmonta; sem isto, o contexto acumula memória.",
  ],
  "automacao-local": [
    "No n8n, o nó `Webhook` dá-te um URL de teste. Envia um JSON com `curl` e confirma o payload antes de ligar o resto do fluxo.",
    "`docker run -it --rm -p 5678:5678 -v n8n_data:/home/node/.n8n docker.n8n.io/n8nio/n8n` corre n8n localmente com dados persistentes.",
    "No Home Assistant, `Developer Tools → Template` testa a expressão de uma automação antes de a ativar.",
    "Guarda as chaves em variáveis de ambiente e usa `{{ $env.MINHA_CHAVE }}`; nunca coles a chave diretamente num nó exportado.",
  ],
};

export type TrailPractice = {
  title: string;
  brief: string;
  check: string;
};

export const TRAIL_PRACTICE: Record<string, TrailPractice[]> = {
  "primeira-semana": [
    {
      title: "Publica uma página com o teu nome",
      brief:
        "Cria `index.html` com um título, uma frase sobre ti e uma ligação. Faz commit e publica numa branch `main`.",
      check: "O URL público abre sem login e o `git log` mostra dois commits com mensagens diferentes.",
    },
    {
      title: "Desfaz e recupera",
      brief: "Altera o título, faz commit, e depois usa `git revert` para desfazer essa alteração.",
      check: "O ficheiro voltou ao título anterior e o histórico mantém os três commits.",
    },
  ],
  "frontend-primeiro-site": [
    {
      title: "Um cartão reutilizável",
      brief:
        "Constrói um componente `Cartao` com título, descrição e ação. Usa-o três vezes com conteúdo diferente e testa a 320 px.",
      check: "Não há scroll horizontal a 320 px e o foco do botão é visível com Tab.",
    },
    {
      title: "Movimento com interruptor",
      brief:
        "Adiciona uma entrada suave ao cartão e desliga-a quando `prefers-reduced-motion: reduce` estiver ativo.",
      check: "Com a emulação de movimento reduzido no DevTools, o conteúdo aparece imediatamente.",
    },
  ],
  "csharp-do-zero": [
    {
      title: "Endpoint com validação",
      brief: "Cria `POST /tarefas` que rejeita título vazio com 400 e devolve a tarefa criada com 201.",
      check: "Um pedido com `{\"titulo\":\"\"}` devolve 400 com detalhe; um pedido válido devolve 201 e o corpo esperado.",
    },
    {
      title: "Teste que falha antes da correção",
      brief: "Escreve um teste para o título vazio, vê-o falhar, implementa a validação e vê-o passar.",
      check: "`dotnet test` passa e o histórico mostra a validação a ser adicionada depois do teste.",
    },
  ],
  "python-primeiro-servico": [
    {
      title: "Validação na fronteira",
      brief: "Adiciona um endpoint que recebe um email e rejeita formatos inválidos com 422.",
      check: "O teste com `nao-e-email` devolve 422 e o teste com um email válido devolve 200.",
    },
    {
      title: "Execução reproduzível",
      brief: "Apaga o ambiente virtual, reinstala a partir do lockfile e corre os testes.",
      check: "`uv sync --frozen` e `uv run pytest` passam numa pasta limpa.",
    },
  ],
  "ia-no-editor": [
    {
      title: "Limites escritos",
      brief:
        "Escreve um ficheiro de regras com comandos reais, convenções e três coisas que o agente não pode tocar.",
      check: "Uma sessão nova cita os comandos corretos e pede confirmação antes de tocar numa área proibida.",
    },
    {
      title: "Revisão de um diff gerado",
      brief: "Pede uma alteração pequena, revê o diff linha a linha e corre os testes antes de aceitar.",
      check: "Consegues explicar cada linha alterada e os testes passam sem alterações ao teste.",
    },
  ],
  "design-para-devs": [
    {
      title: "Sistema de três níveis",
      brief: "Define três níveis de texto, dois de superfície e um acento. Aplica-os a uma página existente.",
      check: "Nenhum texto usa uma cor fora dos tokens e o contraste AA passa nos dois temas.",
    },
    {
      title: "Vidro legível",
      brief: "Cria um painel translúcido sobre uma imagem e verifica a legibilidade com texto real.",
      check: "O texto cumpre AA em três fundos diferentes e existe um fallback sem `backdrop-filter`.",
    },
  ],
  "stack-gratuita": [
    {
      title: "Do local ao público",
      brief: "Publica um formulário simples com uma função serverless e uma base gratuita.",
      check: "O URL público funciona sem cartão e os dados persistem depois de recarregar.",
    },
    {
      title: "Limites declarados",
      brief: "Escreve num README os limites reais dos planos gratuitos que estás a usar.",
      check: "Cada limite tem uma fonte oficial e uma data de verificação.",
    },
  ],
  "skills-com-qualidade": [
    {
      title: "Uma skill, três perguntas",
      brief:
        "Escolhe uma skill da seleção, lê o SKILL.md completo e responde: que decisão muda, que permissões pede, quem a mantém.",
      check: "As três respostas têm evidência no repositório (instrução, script, autor e licença), não na página de ranking.",
    },
    {
      title: "Instalar, medir, remover",
      brief:
        "Usa a skill numa tarefa real e compara com a mesma tarefa sem ela: número de correções, tempo e contexto consumido.",
      check: "Existe uma nota com a comparação e a decisão de manter ou remover, com o comando de remoção testado.",
    },
  ],
  "seguranca-essencial": [
    {
      title: "Caça ao segredo",
      brief: "Corre o Gitleaks no teu repositório e trata qualquer achado como comprometido.",
      check: "O relatório final está vazio e qualquer chave encontrada foi revogada e substituída.",
    },
    {
      title: "Checklist de autorização",
      brief: "Revê um endpoint teu e confirma que a propriedade do recurso é verificada no servidor.",
      check: "Um pedido com ID de outro utilizador devolve 403/404 e existe um teste que o prova.",
    },
  ],
  "web-html-css-js": [
    {
      title: "Página de contacto completa",
      brief: "Constrói nome, email e mensagem com labels associados, validação em JavaScript e mensagens de erro por campo.",
      check: "Submeter vazio mostra três erros distintos, um email inválido mostra só o erro do email e um envio válido mostra confirmação sem recarregar.",
    },
    {
      title: "Responsivo sem media queries a mais",
      brief: "Usa grid com auto-fit e minmax para os cartões e testa a 375 px, 768 px e 1440 px.",
      check: "Não há scroll horizontal em nenhum dos três tamanhos e a ordem de leitura mantém-se.",
    },
  ],
  "typescript-progressivo": [
    {
      title: "Fronteira validada",
      brief: "Escolhe uma resposta de API, define o tipo e valida o JSON em runtime antes de o usar.",
      check: "Um objeto com campo em falta é rejeitado com mensagem e existe um teste que o prova; o tipo não é usado como asserção.",
    },
    {
      title: "Migração de um ficheiro",
      brief: "Renomeia um módulo para .ts, liga strict e resolve os erros sem usar any.",
      check: "`tsc --noEmit` passa e o diff não contém any novo nem @ts-ignore.",
    },
  ],
  "react-next-producao": [
    {
      title: "Servidor e cliente na fronteira certa",
      brief: "Cria uma página que carrega dados no servidor e um formulário pequeno como cliente que chama uma ação.",
      check: "O HTML inicial já contém os dados e o bundle do cliente não inclui a biblioteca de acesso à base de dados.",
    },
    {
      title: "Fluxo testado no build",
      brief: "Corre o build de produção e aponta o Playwright para ele. Testa o caminho principal e um erro de validação.",
      check: "Os dois testes passam contra `next start` e falham se o comportamento esperado for removido.",
    },
  ],
  "git-github-colaboracao": [
    {
      title: "Pull request revisível",
      brief: "Cria uma branch, faz dois commits com intenções separadas e abre um pull request com problema, decisão e como testar.",
      check: "O diff tem menos de 200 linhas, o CI corre e a descrição permite a outra pessoa testar sem te perguntar nada.",
    },
    {
      title: "Desfazer sem perder trabalho",
      brief: "Faz um commit errado numa branch, desfaz com revert e recupera uma alteração local com stash.",
      check: "O histórico mostra o revert e o trabalho recuperado está intacto; não usaste reset --hard.",
    },
  ],
  "bases-de-dados": [
    {
      title: "Schema com relações",
      brief: "Modela autores e livros com chave estrangeira e uma migração versionada.",
      check: "Apagar um autor com livros é bloqueado ou tratado explicitamente, e o rollback da migração funciona.",
    },
    {
      title: "Índice com prova",
      brief: "Escreve uma consulta que filtra por uma coluna e compara o plano antes e depois do índice.",
      check: "EXPLAIN ANALYZE mostra Index Scan depois da alteração e o tempo desce de forma reprodutível.",
    },
  ],
  "claude-code-e-codex": [
    {
      title: "Regras que mudam comportamento",
      brief: "Escreve um ficheiro de regras com comandos, convenções e três proibições e testa numa tarefa que as possa violar.",
      check: "O agente cita o comando correto e pede confirmação antes de tocar numa área proibida.",
    },
    {
      title: "Uma tarefa, dois agentes",
      brief: "Pede a mesma alteração pequena a dois agentes e compara diffs, testes e número de correções.",
      check: "Existe uma nota com a comparação e uma decisão justificada, não apenas “o primeiro pareceu melhor”.",
    },
  ],
  "mcp-em-pratica": [
    {
      title: "Observação real",
      brief: "Liga o Playwright MCP e pede um erro de consola de uma página local.",
      check: "A resposta inclui informação que só o browser podia dar e os logs mostram a chamada à ferramenta.",
    },
    {
      title: "Menor privilégio",
      brief: "Configura um servidor de leitura com um token limitado e tenta uma operação de escrita.",
      check: "A escrita é recusada pelo fornecedor e o token pode ser revogado sem afetar o resto do trabalho.",
    },
  ],
  "testar-e-depurar": [
    {
      title: "Regressão com nome",
      brief: "Reproduz um bug conhecido num teste que falha e corrige-o até passar.",
      check: "Reverter a correção faz o teste falhar e o nome do teste descreve o comportamento, não a implementação.",
    },
    {
      title: "Diagnóstico em três camadas",
      brief: "Provoca um erro de rede, um de JavaScript e um de layout e identifica cada um no DevTools.",
      check: "Para cada erro apontas o painel e a evidência (status, stack, caixa calculada) antes de alterar código.",
    },
  ],
  "liquid-glass-e-3d": [
    {
      title: "Vidro com contraste provado",
      brief: "Constrói um cartão translúcido sobre três fundos e mede o contraste do texto em cada um.",
      check: "Todos os fundos passam AA para texto normal e existe fallback sem backdrop-filter.",
    },
    {
      title: "Custo medido",
      brief: "Compara Lighthouse e o painel Performance com o efeito desligado e ligado.",
      check: "A diferença está registada com números e o efeito pausa fora do ecrã e com movimento reduzido.",
    },
  ],
  "publicar-projetos": [
    {
      title: "Preview e produção separados",
      brief: "Publica uma branch em preview, valida os fluxos principais e só depois promove.",
      check: "O preview tem URL próprio, os fluxos passam e a produção só mudou depois dessa validação.",
    },
    {
      title: "Rollback executado",
      brief: "Publica uma alteração visível, faz rollback e confirma que a versão anterior está a servir.",
      check: "O URL mostra a versão anterior e sabes repetir o procedimento em menos de cinco minutos.",
    },
  ],
  "video-motion": [
    {
      title: "Um minuto com guião",
      brief: "Escreve um guião de 60 segundos, grava a captura e corta tudo o que não serve.",
      check: "O vídeo tem menos de 60 segundos, legenda legível e áudio sem picos acima de -1 dB.",
    },
    {
      title: "Master e versão web",
      brief: "Exporta um master 1080p e uma versão leve para web; compara tamanho e qualidade num telemóvel.",
      check: "Os dois ficheiros abrem no telemóvel e sabes qual usar em cada destino.",
    },
  ],
  "creative-coding-shaders": [
    {
      title: "Cena com orçamento",
      brief: "Cria uma cena de partículas com 500 elementos, limite de DPR e pausa fora do ecrã.",
      check: "O frame time mantém-se estável, o loop para fora do ecrã e existe fallback estático.",
    },
    {
      title: "Shader portado",
      brief: "Escolhe um efeito simples do ShaderToy, reescreve-o num material teu e define as uniforms necessárias.",
      check: "O efeito corre sem erros de compilação e o componente liberta o contexto WebGL ao desmontar.",
    },
  ],
  "automacao-local": [
    {
      title: "Fluxo com falha tratada",
      brief: "Constrói um fluxo n8n que lê um feed, grava uma nota e notifica-te quando a rede falha.",
      check: "O log mostra a entrada, a saída e o erro; a notificação chega e o procedimento manual está escrito.",
    },
    {
      title: "Credenciais fora do fluxo",
      brief: "Move uma chave para uma variável de ambiente e confirma que o export do fluxo não a contém.",
      check: "O fluxo funciona sem a chave no ficheiro exportado e a chave não aparece em `git diff`.",
    },
  ],
};

export function examplesFor(slug: string): string[] {
  return TRAIL_EXAMPLES[slug] ?? [];
}

export function practiceFor(slug: string): TrailPractice[] {
  return TRAIL_PRACTICE[slug] ?? [];
}
