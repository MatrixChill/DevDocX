# Beta pública — DevDocX

Endereço: https://devdocx-lilac.vercel.app

## Funcionalidades desativadas por segurança

- Assistente de IA generativa: `AI_DISABLED=1`. `POST /api/chat` responde `503 {"error":"disabled"}` e `/api/ai/health` indica `configured:false`.
- Playground de rede: `PLAYGROUND_NETWORK=off`. `POST /api/playground` responde `503 {"error":"network-disabled"}`.
- Sem contas, telemetria, analytics ou publicidade.

## Percursos sugeridos para testadores

1. `/` e pesquisa global (`Ctrl/⌘ K`): pesquisar "react", "tailwind", "ai".
2. `/resources/react` e `/resources/tailwind-css`: ficha, licença, preço e plataformas.
3. `/library`: componentes, efeitos, vídeo, inspiração e 3D; estados de preview pendente.
4. `/mixer`: compor uma receita e exportar HTML.
5. `/favorites` → criar Creative Board → exportar JSON/CSS/Markdown.
6. `/vision`: transformar uma ideia num plano e enviar para `/workspace`.
7. `/effects` e `/security`: demonstrações e laboratórios locais.
8. `/brands`: 445 marcas locais de conjuntos abertos.
9. `/settings`: versão, build e temas.

## Reportar problemas

Use as Issues do GitHub (templates em `.github/ISSUE_TEMPLATE/`), em português ou inglês. Inclua URL, navegador, passos e captura de ecrã se possível. Não inclua dados pessoais.