# Beta pública — DevDocX

Endereço: https://devdocx-web.vercel.app

## Correções de segurança da 0.70.1

- Limitador partilhado de IA fail-closed: se o Upstash estiver lento, inacessível ou devolver uma resposta inválida, o assistente responde em modo local sem chamar a Groq.
- Cada tentativa de fallback entre modelos reserva a sua própria quota de pedidos e tokens.
- `/api/ai/health` usa o limitador partilhado (10 pedidos/minuto) e também falha fechado.
- A interface apresenta o fallback local em PT e EN; ver `CHANGELOG.md`.

## Novidades da 0.70.0

- **Galerias por plataforma** em `/design/platforms`: 20 plataformas, 168 itens (108 componentes e 60 experiências originais), dossiês individuais, personalização de cor/velocidade/densidade, guardados no browser, Creative Boards, Creative Mixer, Workspace e exportação de prompt/tokens.
- **Análise de imagem de referência** em `/design/reference`: lê a imagem apenas no browser (sem envio), mostra a paleta medida, estima o estilo e sugere fontes, materiais, efeitos e componentes reais; permite compor uma versão editável no Creative Mixer.
- **AI Hub** em `/ia` e **laboratório defensivo de segurança de IA** em `/security/ai` (OWASP Top 10 2026, 3 cenários e 9 desafios com dados fictícios).
- **Compatibilidade:** os dados locais guardados na 0.69.0 são preservados; `ddx-favorites` é migrado para `ddx-saved-v1` sem apagar a chave antiga.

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
11. `/design/platforms`: abrir uma galeria (por exemplo `shadcn/ui`), mudar a cor de destaque, a velocidade e a densidade, guardar a configuração, compor no Creative Mixer e exportar o HTML autónomo.
12. `/design/reference`: carregar uma imagem local (PNG, JPEG, WebP ou GIF até 8 MB) e confirmar que a análise aparece sem qualquer pedido de rede com o ficheiro.
13. `/ia` e `/security/ai`: experimentar as demonstrações locais sem rede e os desafios defensivos com dados fictícios.

## Reportar problemas

Use as Issues do GitHub (templates em `.github/ISSUE_TEMPLATE/`), em português ou inglês. Inclua URL, navegador, passos e captura de ecrã se possível. Não inclua dados pessoais nem chaves.
