# Beta pública — DevDocX

Endereço: https://devdocx-web.vercel.app

## Estado das funcionalidades

- **Assistente de IA generativa: ativo** em `/assistant`, sem conta, com limites gratuitos:
  - Vercel Bot Protection em `Challenge` e 8 pedidos/minuto por IP em `POST /api/chat`;
  - 4 pedidos/10 min e 12/dia por IP; 2 respostas/minuto e 75/dia no total; 6 000 tokens/min e 160 000 tokens/dia; 2 respostas em simultâneo; contador partilhado Upstash ativo em Production;
  - 600 tokens por resposta (máximo 1200) e histórico cortado a 3000 caracteres;
  - quando um limite é atingido, aparece uma mensagem clara e o assistente continua com a pesquisa determinística do catálogo;
  - respostas em português e inglês, fundamentadas no catálogo; sem chave ou com `AI_DISABLED=1`, a resposta é 503 e o modo local assume.
- **Playground de rede: desativado** (`PLAYGROUND_NETWORK=off`). `POST /api/playground` responde `503 {"error":"network-disabled"}`.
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
10. `/assistant`: perguntar em PT/EN sobre principiantes, programação, design, cibersegurança defensiva, APIs, skills e MCPs. Confirmar as referências ao catálogo. Testar o limite com mais de 2 perguntas no mesmo minuto ou mais de 4 em 10 minutos: deve aparecer uma mensagem clara e a pesquisa local. O limite global é 75 perguntas/dia (dentro da meta de 70–80/dia, com margem sobre a quota Groq de 100/dia).

## Reportar problemas

Use as Issues do GitHub (templates em `.github/ISSUE_TEMPLATE/`), em português ou inglês. Inclua URL, navegador, passos e captura de ecrã se possível. Não inclua dados pessoais nem chaves.
