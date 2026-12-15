export type ResearchCase = {
  slug: string;
  name: string;
  kind: string;
  whatItIs: string;
  preservationValue: string;
  rightsRisk: string;
  verification: string;
  responsibleUse: string;
  verdict: "Referência editorial" | "Usar com verificação" | "Não catalogado";
};

/**
 * Editorial case studies, not recommendations.
 *
 * These entries explain distribution and rights questions. They carry no
 * download links, mirrors, circumvention advice or instructions to evade
 * enforcement.
 */
export const RESEARCH_CASES: ResearchCase[] = [
  {
    slug: "fmhy",
    name: "FMHY",
    kind: "Diretório comunitário de recursos",
    whatItIs:
      "Uma wiki comunitária que agrega ligações para ferramentas, media e outros recursos. A curadoria é distribuída e heterogénea.",
    preservationValue:
      "Mostra como comunidades mantêm listas de descoberta e como a documentação colaborativa envelhece. É útil para estudar taxonomias e proveniência.",
    rightsRisk:
      "Agregar não valida licenças, segurança ou legalidade de cada destino. Uma lista pode incluir cópias não autorizadas, software descontinuado ou links comprometidos.",
    verification:
      "Cada entrada exigiria validação individual da fonte oficial, licença, binários, manutenção e segurança. A lista não é uma fonte primária.",
    responsibleUse:
      "Pode ser lida como objeto de estudo sobre curadoria e distribuição. Não é usada neste catálogo como índice de downloads nem como atalho para contornar restrições.",
    verdict: "Referência editorial",
  },
  {
    slug: "annas-archive",
    name: "Anna's Archive",
    kind: "Biblioteca-sombra",
    whatItIs:
      "Um metabuscador que agrega cópias de livros e artigos provenientes de várias fontes, incluindo coleções obtidas sem autorização dos titulares.",
    preservationValue:
      "Demonstra a tensão entre preservação, acesso e remuneração. Parte do acervo tem valor documental e versões esgotadas são difíceis de encontrar legalmente.",
    rightsRisk:
      "A distribuição de obras protegidas sem licença viola direitos de autor em muitas jurisdições. O utilizador e o operador assumem riscos legais distintos.",
    verification:
      "Não é possível confirmar a licença de cada ficheiro a partir do agregador. A existência de um registo não converte a obra em domínio público.",
    responsibleUse:
      "Serve apenas como caso de estudo sobre acesso, direito de autor e preservação. Este projeto não fornece ligações, espelhos ou instruções de utilização.",
    verdict: "Referência editorial",
  },
  {
    slug: "myrient",
    name: "Myrient",
    kind: "Arquivo de software e jogos",
    whatItIs:
      "Um arquivo comunitário de imagens de jogos, firmware e outro software, organizado por plataforma.",
    preservationValue:
      "Ilustra a fragilidade de suportes antigos e o trabalho necessário para manter software executável: imagens verificadas, metadados e emulação.",
    rightsRisk:
      "A disponibilização de ROMs e firmware protegidos não é automaticamente legal. Algumas obras estão em domínio público ou têm licença permissiva; muitas não.",
    verification:
      "É necessário verificar plataforma, região, versão, hash e estatuto de direitos. A presença no arquivo não prova autorização.",
    responsibleUse:
      "Estudar o modelo de preservação e a necessidade de emulação é legítimo. Não é um catálogo de downloads nem uma autorização para adquirir cópias.",
    verdict: "Referência editorial",
  },
  {
    slug: "vimms-lair",
    name: "Vimm's Lair",
    kind: "Arquivo de ROMs",
    whatItIs:
      "Um arquivo histórico de ROMs de consolas antigas, com informação sobre plataformas e emuladores.",
    preservationValue:
      "Mostra a relação entre preservação, emulação e comunidade. A documentação de formatos e hashes ajuda a estudar a continuidade do software.",
    rightsRisk:
      "A cópia e distribuição de ROMs protegidas levantam questões de direito de autor. O estatuto varia por obra, país e titular.",
    verification:
      "A origem e a licença de cada ficheiro têm de ser confirmadas na fonte primária. O arquivo não é uma licença global.",
    responsibleUse:
      "Usa apenas como caso de investigação sobre preservação e emulação. Não é incluído como recurso recomendado de download.",
    verdict: "Referência editorial",
  },
];

export const RESEARCH_CONCEPTS: { title: string; body: string }[] = [
  {
    title: "Preservação não é o mesmo que disponibilização",
    body: "Preservar exige integridade, metadados, redundância e um plano de migração. Publicar na internet é uma decisão separada, condicionada por direitos e consentimento.",
  },
  {
    title: "Emulação preserva comportamento",
    body: "Um ficheiro que abre não prova que o software funciona. A emulação documenta o ambiente, as dependências e as diferenças observáveis ao longo do tempo.",
  },
  {
    title: "Formatos têm ciclos de vida",
    body: "Formatos proprietários e descontinuados aumentam o risco. Identifica assinaturas, valida com ferramentas e planeia a migração antes da obsolescência.",
  },
  {
    title: "Domínio público depende da jurisdição",
    body: "Prazos de proteção variam por país e por tipo de obra. 'Está na internet' não significa 'está em domínio público'.",
  },
  {
    title: "Acesso aberto não é o mesmo que gratuito",
    body: "Acesso aberto remove barreiras de leitura, mas pode ter custos de publicação. Open source descreve licenças de software; gratuito descreve preço. São eixos diferentes.",
  },
  {
    title: "Proveniência antes de conclusão",
    body: "Registra URL, data, autor, hash e contexto. Uma captura de arquivo prova o que foi publicado, não quem tem razão nem se o conteúdo é legal.",
  },
];
