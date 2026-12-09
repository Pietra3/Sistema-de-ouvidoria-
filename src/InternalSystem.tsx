import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AdminScreens } from "./AdminScreens";
import { TablePagination } from "./TablePagination";
import { RichTextEditor } from "./RichTextEditor";

type RoleKey =
  | "operador"
  | "gestor"
  | "interlocutor"
  | "etica"
  | "investigador"
  | "admin"
  | "tecnico"
  | "auditor";

const ROLES: Array<[RoleKey, string]> = [
  ["operador", "Operador"],
  ["gestor", "Gestor da Ouvidoria"],
  ["interlocutor", "Interlocutor"],
  ["etica", "Comissão de Ética"],
  ["investigador", "Investigador"],
  ["admin", "Administrador"],
  ["tecnico", "Administrador técnico"],
  ["auditor", "Auditor"],
];

const PEOPLE: Record<RoleKey, [string, string]> = {
  operador: ["Ana Paula Ribeiro", "Operadora · Ouvidoria Empresa 1/GO"],
  gestor: ["Marina Queiroz", "Gestora · Ouvidoria Nacional"],
  interlocutor: ["Rafael Lima", "Interlocutor · Unidade de Capacitação GO"],
  etica: ["Helena Costa", "Comissão de Ética Nacional"],
  investigador: ["Paulo Viana", "Investigador · casos designados"],
  admin: ["Bruno Tavares", "Administrador de negócio"],
  tecnico: ["Sérgio Valadares", "Administrador técnico"],
  auditor: ["Lúcia Andrade", "Auditora · Auditoria Interna"],
};

const MENUS: Record<
  RoleKey,
  Array<{ section: string; den?: boolean; items: Array<[string, string]> }>
> = {
  operador: [
    {
      section: "OUVIDORIA",
      items: [
        ["O1", "Triagem"],
        ["O2", "Caixa de entrada"],
        ["O3", "Registrar atendimento"],
        ["O5", "Melhorias"],
      ],
    },
    {
      section: "RELATÓRIOS",
      items: [
        ["F1", "Dashboards"],
        ["F2", "Relatórios"],
        ["F3", "Exportação"],
      ],
    },
    {
      section: "AUDITORIA",
      items: [["G3", "Anexos bloqueados"]],
    },
    {
      section: "AJUDA",
      items: [["H1", "Central de ajuda"]],
    },
  ],
  gestor: [
    {
      section: "OUVIDORIA",
      items: [
        ["O1", "Triagem"],
        ["O2", "Caixa de entrada"],
        ["O5", "Melhorias"],
      ],
    },
    {
      section: "COMUNICAÇÃO",
      items: [["C1", "Campanhas de e-mail"]],
    },
    {
      section: "RELATÓRIOS",
      items: [
        ["F1", "Dashboards"],
        ["F2", "Relatórios"],
        ["F3", "Exportação"],
        ["F4", "Dicionário e BI"],
      ],
    },
    {
      section: "AJUDA",
      items: [["H1", "Central de ajuda"]],
    },
  ],
  interlocutor: [
    {
      section: "RESPOSTA DA ÁREA",
      items: [
        ["R2", "Minhas demandas"],
        ["R1", "Demanda aberta"],
      ],
    },
    {
      section: "AJUDA",
      items: [["H1", "Central de ajuda"]],
    },
  ],
  etica: [
    {
      section: "CANAL DE DENÚNCIAS",
      den: true,
      items: [
        ["D1", "Caixa de denúncias"],
        ["D2", "Caso aberto"],
        ["D3", "Resultado da apuração"],
        ["D4", "Revelação de identidade"],
      ],
    },
    {
      section: "RELATÓRIOS",
      items: [["F1", "Painel de denúncias"]],
    },
    {
      section: "AJUDA",
      items: [["H1", "Central de ajuda"]],
    },
  ],
  investigador: [
    {
      section: "CANAL DE DENÚNCIAS",
      den: true,
      items: [
        ["D1", "Designados a mim"],
        ["D2", "Caso aberto"],
      ],
    },
    {
      section: "AJUDA",
      items: [["H1", "Central de ajuda"]],
    },
  ],
  admin: [
    {
      section: "ADMINISTRAÇÃO",
      items: [
        ["A1", "Organização e filas"],
        ["A2", "Formulários e classificação"],
        ["A3", "Fluxos e prazos"],
        ["A4", "Textos e notificações"],
        ["A5", "Segurança e privacidade"],
        ["A7", "Importação em bloco"],
      ],
    },
    {
      section: "AJUDA",
      items: [["H1", "Central de ajuda"]],
    },
  ],
  tecnico: [
    {
      section: "ADMINISTRAÇÃO TÉCNICA",
      items: [["A6", "Integrações"]],
    },
    {
      section: "AUDITORIA",
      items: [["G2", "Alertas técnicos"]],
    },
    {
      section: "AJUDA",
      items: [["H1", "Central de ajuda"]],
    },
  ],
  auditor: [
    {
      section: "AUDITORIA",
      items: [
        ["G1", "Trilha de auditoria"],
        ["G2", "Alertas de segurança"],
        ["G3", "Anexos bloqueados"],
      ],
    },
    {
      section: "AJUDA",
      items: [["H1", "Central de ajuda"]],
    },
  ],
};

const ENABLED_SCREENS = new Set<string>([
  "O1", // Triagem
  "O2", // Caixa de entrada
  "O3", // Registrar atendimento
  "O4", // Tratamento da manifestação (detalhe do protocolo)
  "O5", // Melhorias e planos de ação
  "G3", // Anexos bloqueados
  "A1", // Organização e filas
  "A2", // Formulários e classificação
  "A3", // Fluxos e prazos
  "A4", // Textos e notificações
  "A5", // Segurança e privacidade
  "D1", // Caixa de denúncias
  "D2", // Caso de denúncia
  "D3", // Resultado da apuração
  "D4", // Revelação de identidade
  "R1", // Demanda aberta (Resposta da área)
  "R2", // Minhas demandas
  "G1", // Trilha de auditoria (só o Auditor)
  "G2", // Alertas de segurança
]);

const isScreenEnabled = (id: string) => ENABLED_SCREENS.has(id);

const getFirstEnabledScreen = (roleKey: RoleKey): string | null => {
  for (const group of MENUS[roleKey]) {
    for (const [id] of group.items) {
      if (isScreenEnabled(id)) return id;
    }
  }
  return null;
};

type TriageItem = {
  ch: string;
  channelGroup: string;
  when: string;
  prot: string;
  txt: string;
  nat: string;
  cat: string;
  un: string;
  prev: string;
  ident?: string;
  den?: boolean;
  hasAttachment?: boolean;
  flagged?: boolean;
  forMe?: boolean;
  dueToday?: boolean;
  archivedAs?: "Spam" | "Duplicada";
  archiveReason?: string;
  originalProt?: string;
};

const INITIAL_TRIAGE_ITEMS: TriageItem[] = [
  {
    ch: "Portal",
    channelGroup: "Portal",
    when: "há 8 min",
    prot: "2026-000131",
    txt: "Fiz a inscrição no curso Empretec em Anápolis, paguei e até hoje não recebi a confirmação. Ninguém responde meus e-mails…",
    nat: "Reclamação",
    cat: "Capacitação › Cursos presenciais › Inscrição",
    un: "Empresa 1/GO",
    prev: "2 protocolos anteriores deste CPF",
    ident: "***.412.890-**",
    forMe: true,
    dueToday: true,
  },
  {
    ch: "WhatsApp · áudio 0:48 (anexo)",
    channelGroup: "WhatsApp",
    when: "há 21 min",
    prot: "2026-000132",
    txt: "Áudio recebido (0:48), sem transcrição nesta fase. Ouça o anexo para classificar.",
    nat: "Elogio",
    cat: "Atendimento › Consultoria › Gestão financeira",
    un: "Empresa 1/BA",
    prev: "Primeiro contato",
    ident: "WhatsApp · (71) 9****-3421",
    hasAttachment: true,
  },
  {
    ch: "E-mail · ouvidoria@empresa1.com.br",
    channelGroup: "E-mail",
    when: "há 46 min",
    prot: "2026-000133",
    txt: "Assunto: Cobrança indevida feira. Fui cobrado duas vezes pelo estande da Feira do Empreendedor 2026 e preciso do estorno de R$ 1.200,00 referente à segunda fatura debitada no cartão.",
    nat: "Reclamação",
    cat: "Financeiro › Cobranças › Duplicidade",
    un: "Empresa 1/SP",
    prev: "1 protocolo anterior deste CPF",
    ident: "***.715.304-**",
    hasAttachment: true,
    forMe: true,
  },
  {
    ch: "WhatsApp · texto",
    channelGroup: "WhatsApp",
    when: "há 1 h",
    prot: "2026-000134",
    txt: "O analista da agência pediu R$ 500 por fora para aprovar minha participação no programa de crédito orientado.",
    nat: "Escolha…",
    cat: "Escolha…",
    un: "Empresa 1/MG",
    prev: "Primeiro contato",
    ident: "Anônimo",
    den: true,
    flagged: true,
    dueToday: true,
  },
  {
    ch: "Registro manual incompleto · Central 0800",
    channelGroup: "Manual",
    when: "há 2 h",
    prot: "2026-000135",
    txt: "Cliente ligou pedindo a segunda via do certificado do curso de Marketing Digital concluído em julho.",
    nat: "Solicitação",
    cat: "Escolha…",
    un: "Escolha…",
    prev: "Primeiro contato",
    ident: "***.209.118-**",
  },
  {
    ch: "E-mail",
    channelGroup: "E-mail",
    when: "há 3 h",
    prot: "2026-000136",
    txt: "Oferta promocional automatizada de consultoria externa sem relação com a Ouvidoria.",
    nat: "Escolha…",
    cat: "Escolha…",
    un: "Escolha…",
    prev: "Primeiro contato",
    ident: "marketing@exemplo-spam.com",
    archivedAs: "Spam",
    archiveReason: "Mensagem promocional automatizada sem relação com a Empresa 1.",
  },
];

export function InternalSystem({
  goPublic,
  initialRole = "operador",
}: {
  goPublic: (page?: any) => void;
  initialRole?: RoleKey;
}) {
  const [role, setRole] = useState<RoleKey>(initialRole);
  const [screen, setScreen] = useState<string>(() => getFirstEnabledScreen(initialRole) ?? "O1");
  const navigateToScreen = (next: string) => {
    if (!isScreenEnabled(next)) return;
    setScreen(next);
  };
  const [unit, setUnit] = useState("Empresa 1/GO");
  const [searchQuery, setSearchQuery] = useState("");
  const [modal, setModal] = useState<string | null>(null);
  const [triageFilter, setTriageFilter] = useState("Todos");
  const [triageItems, setTriageItems] = useState<TriageItem[]>(INITIAL_TRIAGE_ITEMS);
  const [selectedTriageProt, setSelectedTriageProt] = useState<string>(INITIAL_TRIAGE_ITEMS[0].prot);
  const [openedTriageProts, setOpenedTriageProts] = useState<string[]>([INITIAL_TRIAGE_ITEMS[0].prot]);
  const [triageQueueFilter, setTriageQueueFilter] = useState<
    "Tudo" | "Não lidos" | "Com arquivos" | "Com histórico CPF" | "Arquivadas como spam"
  >("Tudo");
  const [triageFilterMenuOpen, setTriageFilterMenuOpen] = useState(false);
  const [triageSortAsc, setTriageSortAsc] = useState(false);
  const [triageSortBy, setTriageSortBy] = useState<"Por Data" | "Por Canal">("Por Data");
  const [triageCheckedProts, setTriageCheckedProts] = useState<string[]>([]);
  const [showTriageHistory, setShowTriageHistory] = useState(false);
  const [o4MoreOpen, setO4MoreOpen] = useState(false);
  const [o4TimelineFilter, setO4TimelineFilter] = useState<"tudo" | "comunicacao">("tudo");
  const [o4AudioPlaying, setO4AudioPlaying] = useState(false);
  const [o3Channel, setO3Channel] = useState("Telefone");
  const [o3Anon, setO3Anon] = useState(false);
  const [o3Cpf, setO3Cpf] = useState("315.207.664-08");
  const [o3Relato, setO3Relato] = useState(
    "O cliente informa que agendou consultoria de precificação para 28/10 e o consultor não compareceu. Remarcou para 31/10 e novamente não houve atendimento. Pede um novo horário ainda nesta semana.",
  );
  const [inboxView, setInboxView] = useState("Minhas");
  const [o2TextFilter, setO2TextFilter] = useState("");
  const [o2UfFilter, setO2UfFilter] = useState("GO");
  const [o2ChannelFilter, setO2ChannelFilter] = useState("Todos");
  const [o2NatureFilter, setO2NatureFilter] = useState("Todas");
  const [o2StatusFilter, setO2StatusFilter] = useState("Todas");
  const [o2CreatedPeriod, setO2CreatedPeriod] = useState("01/10/2026 – 03/11/2026");
  const [o2ClosedPeriod, setO2ClosedPeriod] = useState("");
  const [o2DatePickerOpen, setO2DatePickerOpen] = useState<"created" | "closed" | null>(null);
  const [o2CreatedStart, setO2CreatedStart] = useState("2026-10-01");
  const [o2CreatedEnd, setO2CreatedEnd] = useState("2026-11-03");
  const [o2ClosedStart, setO2ClosedStart] = useState("");
  const [o2ClosedEnd, setO2ClosedEnd] = useState("");
  const o2FilterBarRef = useRef<HTMLElement | null>(null);
  const [o2SlaAsc, setO2SlaAsc] = useState(true);
  const [o2CheckedProts, setO2CheckedProts] = useState<string[]>([]);
  const [o2BulkAssignee, setO2BulkAssignee] = useState("Ana Paula");
  const [o2RespOverrides, setO2RespOverrides] = useState<Record<string, string>>({});
  const [o4Forwards, setO4Forwards] = useState([
    { area: "Unidade de Capacitação — Empresa 1/GO", interlocutor: "Rafael Lima", deadline: "31/10/2026" },
  ]);
  const [o4ResentInvite, setO4ResentInvite] = useState(false);
  const [r1Feedback, setR1Feedback] = useState<string | null>(null);
  const [r1DemandState, setR1DemandState] = useState<"aberta" | "cancelada" | "vencida">("aberta");
  const [r1AccessKind, setR1AccessKind] = useState<"Interlocutor" | "Temporário">("Interlocutor");
  const [r1SelectedProt, setR1SelectedProt] = useState<string>("2026-000123");
  const [r1Attachments, setR1Attachments] = useState<Array<{ name: string; size: string }>>([
    { name: "conciliacao_outubro.pdf", size: "310 KB" },
  ]);
  const [r1MinutaHtml, setR1MinutaHtml] = useState<string>(
    "Confirmamos a vaga da manifestante na turma Empretec de <strong>18 a 23/11</strong>. O pagamento foi localizado: o boleto foi compensado em 03/10 na conta do convênio e já foi conciliado. A confirmação foi reenviada para carla.mendes@gmail.com hoje."
  );
  const [o4MinutaHtml, setO4MinutaHtml] = useState<string>(
    "<p>Olá, Carla.</p><p>A Unidade de Capacitação da Empresa 1/GO confirmou que sua vaga na turma Empretec de 18 a 23/11 foi garantida. O valor não será cobrado de novo e a confirmação foi enviada para o seu e-mail.</p><p>Pedimos desculpas pela demora no retorno da Central.</p><p>Ouvidoria Empresa 1/GO</p>"
  );
  const [o4FinalResponseHtml, setO4FinalResponseHtml] = useState<string>(
    "<p>Prezada Carla, confirmamos a sua vaga na turma de 18 a 23/11 e o comprovante de matrícula já está disponível.</p>"
  );
  const [o4EmailHtml, setO4EmailHtml] = useState<string>("");
  const [o4Improvement, setO4Improvement] = useState<{
    tipo: "Pontual" | "Estruturante";
    tema: string;
    descricao: string;
  } | null>(null);
  const [o4ImprovTipo, setO4ImprovTipo] = useState<"Pontual" | "Estruturante">("Estruturante");
  const [o4ImprovTema, setO4ImprovTema] = useState<string>("Confirmação de inscrição");
  const [o4ImprovDesc, setO4ImprovDesc] = useState<string>("");
  const [o4ImprovErr, setO4ImprovErr] = useState<string>("");
  const [o5MarkedItems, setO5MarkedItems] = useState<
    Array<{
      prot: string;
      tipo: "Pontual" | "Estruturante";
      tema: string;
      descricao: string;
      unidade: string;
      plano: string;
      marcadaEm: string;
    }>
  >([
    {
      prot: "2026-000123",
      tipo: "Estruturante",
      tema: "Confirmação de inscrição",
      descricao: "Atraso no envio automático de confirmação após compensação do boleto.",
      unidade: "Empresa 1/GO",
      plano: "Confirmar inscrição em até 48 h",
      marcadaEm: "03/11/2026",
    },
    {
      prot: "2026-000087",
      tipo: "Estruturante",
      tema: "Confirmação de inscrição",
      descricao: "Cliente pagou inscrição e não recebeu e-mail de confirmação.",
      unidade: "Empresa 1/GO",
      plano: "Confirmar inscrição em até 48 h",
      marcadaEm: "20/10/2026",
    },
    {
      prot: "2026-000064",
      tipo: "Pontual",
      tema: "Turma lotada",
      descricao: "Falta de orientação padrão na Central quando a turma está cheia.",
      unidade: "Empresa 1/GO",
      plano: "Roteiro da Central para turmas lotadas",
      marcadaEm: "08/10/2026",
    },
  ]);
  const [o5ActionPlans, setO5ActionPlans] = useState<
    Array<{
      id: string;
      acao: string;
      status: "Não iniciado" | "Em andamento" | "Concluído";
      tipo: "Pontual" | "Estruturante";
      tema: string;
      responsavel: string;
      prazo: string;
      manifestacoes: string[];
      progresso: string;
    }>
  >([
    {
      id: "plan-1",
      acao: "Confirmar inscrição em até 48 h",
      status: "Em andamento",
      tipo: "Estruturante",
      tema: "Capacitação",
      responsavel: "Juliana Prado · Capacitação GO",
      prazo: "15/12/2026",
      manifestacoes: ["2026-000123", "2026-000087"],
      progresso: "60%",
    },
    {
      id: "plan-2",
      acao: "Roteiro da Central para turmas lotadas",
      status: "Concluído",
      tipo: "Pontual",
      tema: "Atendimento",
      responsavel: "Central de Relacionamento",
      prazo: "30/10/2026",
      manifestacoes: ["2026-000064"],
      progresso: "100%",
    },
    {
      id: "plan-3",
      acao: "Estorno automático em cobrança dupla",
      status: "Não iniciado",
      tipo: "Estruturante",
      tema: "Financeiro",
      responsavel: "Unidade Financeira Nacional",
      prazo: "31/03/2027",
      manifestacoes: [],
      progresso: "0%",
    },
  ]);
  const [o5NewPlanAcao, setO5NewPlanAcao] = useState("");
  const [o5NewPlanResp, setO5NewPlanResp] = useState("Juliana Prado · Capacitação GO");
  const [o5NewPlanPrazo, setO5NewPlanPrazo] = useState("20/12/2026");
  const [o5NewPlanStatus, setO5NewPlanStatus] = useState<"Não iniciado" | "Em andamento" | "Concluído">("Não iniciado");
  const [o5NewPlanProts, setO5NewPlanProts] = useState<string[]>(["2026-000123"]);
  const [o5NewPlanErr, setO5NewPlanErr] = useState("");
  const r1FileInputRef = useRef<HTMLInputElement | null>(null);
  const [archiveType, setArchiveType] = useState<"Spam" | "Duplicada">("Spam");
  const [archiveOriginalProt, setArchiveOriginalProt] = useState("");
  const [archiveReason, setArchiveReason] = useState("Mensagem sem relação com a Empresa 1.");
  const [archiveError, setArchiveError] = useState("");
  const [unarchiveReason, setUnarchiveReason] = useState("");
  const [unarchiveError, setUnarchiveError] = useState("");
  const [d2Tab, setD2Tab] = useState<"c" | "n" | "h">("c");
  const [d2SelectedEvidence, setD2SelectedEvidence] = useState<string>("mensagens_whatsapp.pdf");
  const [d2CustodyOpen, setD2CustodyOpen] = useState<boolean>(true);
  const [d1View, setD1View] = useState<string>("Todas");
  const [d2CaseMode, setD2CaseMode] = useState<"normal" | "nova" | "critico">("normal");
  const [d2CustodyApproved, setD2CustodyApproved] = useState(false);
  const [d2LinkedThirdParty, setD2LinkedThirdParty] = useState(false);
  const [d2ActionMsg, setD2ActionMsg] = useState<string | null>(null);
  const [d2RiskProb, setD2RiskProb] = useState<"Baixa" | "Média" | "Alta">("Alta");
  const [d2RiskImpact, setD2RiskImpact] = useState<"Leve" | "Moderado" | "Grave" | "Crítico">("Grave");
  const [d2DecisionNote, setD2DecisionNote] = useState(
    "Decidido em 03/11/2026 por Helena Costa: apuração aberta.",
  );
  const [d2Notes, setD2Notes] = useState([
    { author: "Helena Costa", time: "03/11 às 11:30", text: "Pedir à Unidade de Compras da Empresa 1/BA a íntegra dos processos de cotação de agosto e setembro." },
    { author: "Otávio Brandão", time: "03/11 às 12:05", text: "A Alfa Eventos tem o mesmo endereço comercial de uma das concorrentes (Beta Produções). Verificar sócios." },
  ]);
  const [d2NewNote, setD2NewNote] = useState("");
  const [d2Chat, setD2Chat] = useState([
    { from: "Denunciante anônimo · 03/11 10:41", me: false, text: "Relato enviado pelo portal." },
    { from: "Comissão de Ética · 03/11 14:10", me: true, text: "Obrigado pelo relato. Você consegue dizer as datas das mensagens em que o coordenador pede as propostas de cobertura?" },
    { from: "Denunciante anônimo · 03/11 16:52", me: false, text: "Foram em 12/08 e 03/09. Mandei o print das duas no arquivo das mensagens." },
  ]);
  const [d2NewMsg, setD2NewMsg] = useState("");
  const [d3Conclusion, setD3Conclusion] = useState("Parcialmente procedente");
  const [d3Penalties, setD3Penalties] = useState([
    { author: "Marcos A. Ferreira", type: "Suspensão de 15 dias", date: "28/11/2026", doc: "Portaria CEN nº 14/2026" },
    { author: "Alfa Eventos Ltda.", type: "Impedimento de contratar por 2 anos", date: "28/11/2026", doc: "Decisão DIREX nº 77/2026" },
  ]);
  const [d3NewAuthor, setD3NewAuthor] = useState("");
  const [d3NewType, setD3NewType] = useState("");
  const [d3NewDoc, setD3NewDoc] = useState("");
  const [d3AddingPenalty, setD3AddingPenalty] = useState(false);
  const [d3DraftMsg, setD3DraftMsg] = useState<string | null>(null);
  const [d4Justification, setD4Justification] = useState("");
  const [d4Deadline, setD4Deadline] = useState("7 dias");
  const [d4Unlocked, setD4Unlocked] = useState(false);
  const [d4Requests, setD4Requests] = useState<
    Array<{
      status: "Aguardando resposta" | "Recusado pela denunciante";
      date: string;
      author?: string;
      deadlineDate?: string;
      note?: string;
    }>
  >([
    {
      status: "Aguardando resposta",
      date: "05/11/2026",
      author: "Helena Costa",
      deadlineDate: "12/11/2026",
    },
    {
      status: "Recusado pela denunciante",
      date: "12/09/2026",
      note: "Identidade mantida oculta",
    },
  ]);
  const [a1Tab, setA1Tab] = useState<"f" | "e" | "u" | "p" | "t">("f");
  const [a2Tab, setA2Tab] = useState<"c" | "t" | "n" | "m" | "x">("c");
  const [a3Tab, setA3Tab] = useState<"f" | "p" | "c" | "d">("f");
  const [c1Tab, setC1Tab] = useState<"l" | "e" | "s" | "r">("l");
  const [c1Subject, setC1Subject] = useState("Conte como foi o seu Empretec");
  const [c1Sender, setC1Sender] = useState("Ouvidoria Empresa 1 <ouvidoria@empresa1.com.br>");
  const [c1SegExtraRule, setC1SegExtraRule] = useState(false);
  const [c1StatusMsg, setC1StatusMsg] = useState<string | null>(null);
  const [f2ReportType, setF2ReportType] = useState<"nps" | "comunicacao" | "melhorias">("nps");
  const [f3Format, setF3Format] = useState<"CSV" | "XLSX">("CSV");
  const [f3Groups, setF3Groups] = useState<string[]>([
    "Identificação",
    "Classificação",
    "Prazos e status",
    "Manifestante",
    "Encaminhamentos",
    "Pesquisa de satisfação",
  ]);
  const [f4Table, setF4Table] = useState("manifestacao");
  const [g1Tab, setG1Tab] = useState<"t" | "d">("t");
  const [g1UserFilter, setG1UserFilter] = useState("Todos");
  const [g1PeriodFilter, setG1PeriodFilter] = useState("Todos");
  const [g1OpFilter, setG1OpFilter] = useState("Todas");
  const [g1Search, setG1Search] = useState("");
  const [g2TreatedAlerts, setG2TreatedAlerts] = useState<
    Record<string, { decision: string; justification: string }>
  >({});
  const [g2ActiveAlert, setG2ActiveAlert] = useState<string>("");
  const [g2AlertDecision, setG2AlertDecision] = useState<string>(
    "Justificado: manter bloqueio até revisão"
  );
  const [g2AlertJustification, setG2AlertJustification] = useState<string>("");
  const [g2AlertError, setG2AlertError] = useState<string>("");
  const [g2Incidents, setG2Incidents] = useState<
    Array<{ title: string; date: string; deadline: string; businessDaysLeft: number }>
  >([]);
  const [g2IncidentDesc, setG2IncidentDesc] = useState<string>(
    "Acesso indevido detectado em lote de exportação."
  );
  const [g2IncidentError, setG2IncidentError] = useState<string>("");
  const [g2FailedQueue, setG2FailedQueue] = useState<
    Array<{
      id: string;
      tipo: string;
      usuario: string;
      erro: string;
      tentativas: number;
      status: "Falha" | "Reprocessada" | "Descartada";
      justificativa?: string;
    }>
  >([
    {
      id: "MSG-9041",
      tipo: "Notificação por e-mail",
      usuario: "Ana Paula Ribeiro",
      erro: "SMTP 421 Service not available",
      tentativas: 3,
      status: "Falha",
    },
    {
      id: "MSG-9044",
      tipo: "Convite de usuário local",
      usuario: "Diego Martins",
      erro: "Timeout ao conectar ao servidor de saída",
      tentativas: 2,
      status: "Falha",
    },
    {
      id: "MSG-9048",
      tipo: "Alerta de prazo SLA",
      usuario: "Sistema",
      erro: "Fila temporariamente indisponível",
      tentativas: 4,
      status: "Falha",
    },
  ]);
  const [g2DiscardTargetId, setG2DiscardTargetId] = useState<string>("");
  const [g2DiscardReason, setG2DiscardReason] = useState<string>("");
  const [g2DiscardError, setG2DiscardError] = useState<string>("");
  const [h1Tab, setH1Tab] = useState<"op" | "gest" | "int" | "et">("op");

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth > 1024 : true,
  );
  const searchRef = useRef<HTMLInputElement>(null);
  const layoutRef = useRef<HTMLDivElement>(null);
  const mainAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        searchRef.current?.focus();
      }
      if (e.key === "Escape") setUserMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const [userName, userTitle] = PEOPLE[role];
  const initials = userName
    .split(" ")
    .filter((_, i, arr) => i === 0 || i === arr.length - 1)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
  const isDenScreen = ["D1", "D2", "D3", "D4"].includes(screen);
  const isD2FullLayout =
    screen === "D2" && (d2CaseMode === "normal" || (d2CaseMode === "critico" && d2CustodyApproved));

  useLayoutEffect(() => {
    const layoutEl = layoutRef.current;
    const mainEl = mainAreaRef.current;
    if (!layoutEl || !mainEl) return;

    const syncToggleTop = () => {
      const heading =
        mainEl.querySelector<HTMLElement>(".int-page-head h1") ??
        mainEl.querySelector<HTMLElement>(".internal-workspace h1");
      if (!heading) return;
      const layoutRect = layoutEl.getBoundingClientRect();
      const headingRect = heading.getBoundingClientRect();
      const toggleBtn = layoutEl.querySelector<HTMLElement>(".internal-sidebar-toggle");
      const toggleHeight = toggleBtn?.offsetHeight || 44;
      const top = Math.max(
        12,
        Math.round(headingRect.top - layoutRect.top + headingRect.height / 2 - toggleHeight / 2),
      );
      layoutEl.style.setProperty("--sidebar-toggle-top", `${top}px`);
    };

    syncToggleTop();
    const rafId = window.requestAnimationFrame(syncToggleTop);
    const observer = new ResizeObserver(syncToggleTop);
    observer.observe(mainEl);
    window.addEventListener("resize", syncToggleTop);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer.disconnect();
      window.removeEventListener("resize", syncToggleTop);
    };
  }, [screen, role, d2CaseMode, d2CustodyApproved, isDenScreen, sidebarOpen]);

  const handleRoleChange = (nextRole: RoleKey) => {
    const firstItem = getFirstEnabledScreen(nextRole);
    if (!firstItem) return;
    setRole(nextRole);
    setScreen(firstItem);
  };

  useEffect(() => {
    if (!o2DatePickerOpen) return;
    const handlePointerDown = (ev: MouseEvent) => {
      if (o2FilterBarRef.current && !o2FilterBarRef.current.contains(ev.target as Node)) {
        setO2DatePickerOpen(null);
      }
    };
    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setO2DatePickerOpen(null);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [o2DatePickerOpen]);

  const formatBrDate = (iso: string) => {
    if (!iso || !iso.includes("-")) return "";
    const [y, m, d] = iso.split("-");
    return `${d}/${m}/${y}`;
  };

  const formatPeriodRange = (startIso: string, endIso: string) => {
    const s = formatBrDate(startIso);
    const e = formatBrDate(endIso);
    if (s && e) return `${s} – ${e}`;
    return s || e;
  };

  const hasActiveO2Filter = Boolean(
    o2TextFilter.trim() ||
      o2UfFilter !== "Todas" ||
      o2ChannelFilter !== "Todos" ||
      o2NatureFilter !== "Todas" ||
      o2StatusFilter !== "Todas" ||
      o2CreatedPeriod.trim() ||
      o2ClosedPeriod.trim()
  );

  const updateTriageField = (prot: string, field: "nat" | "cat" | "un", value: string) => {
    setTriageItems((prev) =>
      prev.map((item) => (item.prot === prot ? { ...item, [field]: value } : item)),
    );
  };

  const NATS = [
    "Escolha…",
    "Elogio",
    "Reclamação",
    "Solicitação",
    "Sugestão",
    "Consulta ao Código de Ética",
  ];
  const CATS = [
    "Escolha…",
    "Capacitação › Cursos presenciais › Inscrição",
    "Capacitação › Certificado",
    "Atendimento › Consultoria › Gestão financeira",
    "Financeiro › Cobranças › Duplicidade",
    "Conduta › Vantagem indevida",
  ];
  const UNS = ["Escolha…", "Empresa 1/GO", "Empresa 1/BA", "Empresa 1/SP", "Empresa 1/MG", "Empresa 1 Nacional"];

  const filteredTriage = triageItems
    .filter((i) => (triageFilter === "Todos" ? true : i.channelGroup === triageFilter))
    .filter((i) => {
      if (triageQueueFilter === "Arquivadas como spam") {
        return i.archivedAs === "Spam";
      }
      if (i.archivedAs) return false;
      switch (triageQueueFilter) {
        case "Não lidos":
          return !openedTriageProts.includes(i.prot);
        case "Com arquivos":
          return Boolean(i.hasAttachment);
        case "Com histórico CPF":
          return i.prev !== "Primeiro contato";
        default:
          return true;
      }
    });
  const sortedTriage = [...filteredTriage].sort((a, b) => {
    if (triageSortBy === "Por Canal") {
      const cmp = a.channelGroup.localeCompare(b.channelGroup);
      return triageSortAsc ? -cmp : cmp;
    }
    return triageSortAsc ? -a.prot.localeCompare(b.prot) : a.prot.localeCompare(b.prot);
  });
  const selectedTriage =
    sortedTriage.find((item) => item.prot === selectedTriageProt) ?? sortedTriage[0];

  return (
    <div
      ref={layoutRef}
      className={`internal-layout${isDenScreen ? " has-den-strip" : ""}${isD2FullLayout ? " d2-full-layout" : ""}${sidebarOpen ? "" : " sidebar-collapsed"}`}
    >
      {sidebarOpen && (
        <div
          className="internal-sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className="internal-sidebar" aria-label="Menu do perfil">
        <div className="internal-sidebar-clip">
          <div className="internal-sidebar-inner">
            <div className="internal-brand-wrap">
              <button type="button" className="internal-logo-box" onClick={() => goPublic("home")}>
                LOGO DA EMPRESA
              </button>
              <p className="internal-brand-sub">Ouvidoria e Canal de Denúncias</p>
            </div>

            <nav className="internal-nav" aria-label="Menu principal interno">
              {MENUS[role].map((group) => {
                const groupHasEnabled = group.items.some(([id]) => isScreenEnabled(id));
                return (
                  <div
                    className={`internal-nav-group${groupHasEnabled ? "" : " all-disabled"}`}
                    key={group.section}
                  >
                    <span className="internal-nav-section">{group.section}</span>
                    {group.items.map(([id, label]) => {
                      const enabled = isScreenEnabled(id);
                      return (
                        <button
                          key={id + label}
                          type="button"
                          disabled={!enabled}
                          aria-disabled={!enabled}
                          title={enabled ? undefined : id === "C1" ? "Fora do MVP" : "Tela desativada"}
                          className={`internal-nav-item ${screen === id ? "active" : ""} ${group.den ? "den-item" : ""} ${!enabled ? "is-disabled" : ""}`}
                          onClick={() => {
                            if (!enabled) return;
                            navigateToScreen(id);
                            if (window.innerWidth <= 1024) setSidebarOpen(false);
                          }}
                        >
                          <span>{label}</span>
                          {id === "C1" && <span className="adm-backend-tag">Fora do MVP</span>}
                        </button>
                      );
                    })}
                  </div>
                );
              })}
            </nav>

            <div className="internal-sidebar-footer">
              <p>
                Ver como: <b>{userName}</b>
              </p>
              <span>{userTitle}</span>
              <select
                className="internal-role-select"
                value={role}
                aria-label="Alternar perfil de visualização"
                onChange={(e) => handleRoleChange(e.target.value as RoleKey)}
              >
                {ROLES.map(([k, l]) => {
                  const hasEnabled = getFirstEnabledScreen(k) !== null;
                  return (
                    <option key={k} value={k} disabled={!hasEnabled}>
                      Perfil: {l}
                      {hasEnabled ? "" : " (desativado)"}
                    </option>
                  );
                })}
              </select>
              <button
                type="button"
                className="internal-portal-switch"
                onClick={() => goPublic("home")}
              >
                ← Voltar ao Portal Público
              </button>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="internal-sidebar-toggle"
          aria-label={sidebarOpen ? "Fechar menu lateral" : "Abrir menu lateral"}
          aria-expanded={sidebarOpen}
          title={sidebarOpen ? "Fechar menu" : "Abrir menu"}
          onClick={() => setSidebarOpen((prev) => !prev)}
        >
          <span className="material-symbols-outlined">
            {sidebarOpen ? "left_panel_close" : "left_panel_open"}
          </span>
        </button>
      </aside>

      <div ref={mainAreaRef} className="internal-main-area">
        <header className="internal-topbar">
          <div className="internal-topbar-left">
            <label className="internal-unit-select" aria-label="Unidade">
              <select value={unit} onChange={(e) => setUnit(e.target.value)}>
                <option>Todas as unidades (Nacional)</option>
                <option>Empresa 1 Nacional</option>
                <option>Empresa 1/GO</option>
                <option>Empresa 1/BA</option>
                <option>Empresa 1/SP</option>
              </select>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="chev-icon">
                <polyline points="6 9 12 15 18 9" />
              </svg>
            </label>
            <div className="internal-search-box">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
              <input
                ref={searchRef}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && searchQuery.trim()) setScreen("O4");
                }}
                placeholder="Buscar protocolo (ex.: 2026-000123)"
              />
              <button
                type="button"
                className="search-submit-btn"
                onClick={() => setScreen("O4")}
              >
                Pesquisar
              </button>
            </div>
          </div>

          <div className="internal-topbar-right">
            <button
              type="button"
              className="internal-icon-btn"
              disabled={!isScreenEnabled("H1")}
              aria-disabled={!isScreenEnabled("H1")}
              title={isScreenEnabled("H1") ? "Ajuda desta tela" : "Central de ajuda (tela desativada)"}
              aria-label={isScreenEnabled("H1") ? "Ajuda desta tela" : "Central de ajuda desativada"}
              onClick={() => navigateToScreen("H1")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                <line x1="12" y1="17" x2="12.01" y2="17" />
              </svg>
            </button>
            <button
              type="button"
              className="internal-icon-btn"
              title="Notificações"
              aria-label="5 notificações não lidas"
              onClick={() => setModal("notif")}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
                <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
              </svg>
              <span className="notif-badge">5</span>
            </button>
            <span className="topbar-divider" aria-hidden="true" />
            <div className="user-menu-wrap">
              <button
                type="button"
                className="user-chip"
                aria-haspopup="menu"
                aria-expanded={userMenuOpen}
                onClick={() => setUserMenuOpen((v) => !v)}
              >
                <span className="user-chip-text">
                  <strong>{userName}</strong>
                  <span>{userTitle}</span>
                </span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="chev-icon">
                  <polyline points="6 9 12 15 18 9" />
                </svg>
                <span className="user-avatar">{initials}</span>
              </button>
              {userMenuOpen && (
                <div className="user-dropdown" role="menu">
                  <div className="user-dropdown-head">
                    <span className="user-avatar big">{initials}</span>
                    <div>
                      <strong>{userName}</strong>
                      <span>{userTitle}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    role="menuitem"
                    disabled={!isScreenEnabled("H1")}
                    aria-disabled={!isScreenEnabled("H1")}
                    title={isScreenEnabled("H1") ? undefined : "Tela desativada"}
                    onClick={() => {
                      if (!isScreenEnabled("H1")) return;
                      setUserMenuOpen(false);
                      navigateToScreen("H1");
                    }}
                  >
                    Central de ajuda
                  </button>
                  <button
                    type="button"
                    role="menuitem"
                    className="logout"
                    onClick={() => {
                      setUserMenuOpen(false);
                      goPublic("login");
                    }}
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    Sair
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {isDenScreen && (
          <div className="internal-den-strip">
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            <strong>Área sigilosa — acesso registrado</strong>
            <span>· Cada visualização entra na trilha de auditoria · MFA ativo</span>
          </div>
        )}

        <main className="internal-workspace">
          {isScreenEnabled(screen) && (
            <>
          {/* ================= O1: TRIAGEM ================= */}
          {screen === "O1" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Triagem</h1>
                </div>
                <div className="button-row">
                  <button className="button secondary compact" onClick={() => setScreen("O3")}>
                    Registrar atendimento
                  </button>
                  <button className="button primary compact" onClick={() => setScreen("O2")}>
                    Ir para a caixa de entrada
                  </button>
                </div>
              </div>

              <div className="adm-underline-tabs">
                {[
                  ["Todos", 12],
                  ["Portal", 5],
                  ["WhatsApp", 4],
                  ["E-mail", 2],
                  ["Manual", 1],
                ].map(([label, count]) => (
                  <button
                    key={label}
                    type="button"
                    className={triageFilter === label ? "active" : ""}
                    onClick={() => setTriageFilter(String(label))}
                  >
                    {label} ({count})
                  </button>
                ))}
              </div>

              <div className="info">
                <img src="/assets/info.svg" alt="" />
                <span>
                  3 respostas de manifestantes chegaram por e-mail hoje e foram anexadas
                  automaticamente aos protocolos existentes.
                </span>
              </div>

              <div className="triage-split">
                <aside className="triage-queue-panel" aria-label="Fila de triagem">
                  <div className="triage-queue-toolbar">
                    <div className="triage-toolbar-left">
                      <input
                        type="checkbox"
                        className="triage-checkbox"
                        aria-label="Selecionar todos na fila"
                        checked={
                          sortedTriage.length > 0 &&
                          sortedTriage.every((i) => triageCheckedProts.includes(i.prot))
                        }
                        onChange={(e) => {
                          if (e.target.checked) {
                            setTriageCheckedProts(sortedTriage.map((i) => i.prot));
                          } else {
                            setTriageCheckedProts([]);
                          }
                        }}
                      />
                      <span className="triage-toolbar-title">Fila de triagem</span>
                    </div>

                    <div className="triage-toolbar-actions">
                      <button
                        type="button"
                        className="triage-tool-icon-btn"
                        title={triageSortAsc ? "Ordem crescente" : "Ordem decrescente"}
                        onClick={() => setTriageSortAsc((v) => !v)}
                      >
                        <span
                          className="material-symbols-outlined"
                          style={triageSortAsc ? { transform: "scaleY(-1)" } : undefined}
                        >
                          sort
                        </span>
                      </button>

                      <div className="triage-filter-wrap">
                        <button
                          type="button"
                          className={
                            triageFilterMenuOpen || triageQueueFilter !== "Tudo"
                              ? "triage-tool-btn active"
                              : "triage-tool-btn"
                          }
                          onClick={() => setTriageFilterMenuOpen((v) => !v)}
                        >
                          <span className="material-symbols-outlined">filter_list</span>
                          Filtrar
                        </button>

                        {triageFilterMenuOpen && (
                          <div className="triage-filter-menu" role="menu">
                            {(
                              [
                                ["Tudo", "mail"],
                                ["Não lidos", "mark_email_unread"],
                                ["Com arquivos", "attach_file"],
                                ["Com histórico CPF", "alternate_email"],
                                ["Arquivadas como spam", "report"],
                              ] as const
                            ).map(([label, iconName]) => {
                              const active = triageQueueFilter === label;
                              return (
                                <button
                                  key={label}
                                  type="button"
                                  role="menuitemradio"
                                  aria-checked={active}
                                  className={
                                    active
                                      ? "triage-filter-option active"
                                      : "triage-filter-option"
                                  }
                                  onClick={() => {
                                    setTriageQueueFilter(label);
                                    setTriageFilterMenuOpen(false);
                                  }}
                                >
                                  <span className="triage-filter-check">
                                    {active && (
                                      <span className="material-symbols-outlined">check</span>
                                    )}
                                  </span>
                                  <span
                                    className="material-symbols-outlined triage-filter-ico"
                                    aria-hidden="true"
                                  >
                                    {iconName}
                                  </span>
                                  <span>{label}</span>
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      <button
                        type="button"
                        className="triage-tool-btn sort-select"
                        onClick={() =>
                          setTriageSortBy((prev) =>
                            prev === "Por Data" ? "Por Canal" : "Por Data",
                          )
                        }
                      >
                        {triageSortBy}
                        <span className="material-symbols-outlined">keyboard_arrow_down</span>
                      </button>
                    </div>
                  </div>

                  {triageQueueFilter !== "Tudo" && (
                    <div className="triage-active-filter-bar">
                      <span>{triageQueueFilter}</span>
                      <button
                        type="button"
                        className="triage-active-filter-close"
                        title="Limpar filtro"
                        aria-label="Limpar filtro"
                        onClick={() => setTriageQueueFilter("Tudo")}
                      >
                        <span className="material-symbols-outlined">close</span>
                      </button>
                    </div>
                  )}

                  {triageCheckedProts.length > 0 && (
                    <div className="triage-bulk-bar">
                      <span className="triage-bulk-count">
                        {triageCheckedProts.length}{" "}
                        {triageCheckedProts.length === 1
                          ? "item selecionado"
                          : "itens selecionados"}
                      </span>
                      <div className="triage-bulk-actions">
                        <button
                          type="button"
                          className="triage-bulk-clear"
                          onClick={() => setTriageCheckedProts([])}
                        >
                          Limpar
                        </button>
                        <button
                          type="button"
                          className="triage-bulk-btn"
                          onClick={() => setModal("arquivar")}
                        >
                          <span className="material-symbols-outlined">archive</span>
                          Arquivar
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="triage-queue-head">
                    <span>ENTRADA POR ORDEM DE CHEGADA</span>
                    <span>SUGESTÃO</span>
                  </div>
                  <div className="triage-queue-list">
                    {sortedTriage.length === 0 ? (
                      <div className="triage-queue-empty">
                        Nenhuma manifestação encontrada com este filtro.
                      </div>
                    ) : (
                      sortedTriage.map((item) => {
                        const isSelected = selectedTriage?.prot === item.prot;
                        const isChecked = triageCheckedProts.includes(item.prot);
                        const isUnread = !openedTriageProts.includes(item.prot);
                        const prevMatch = item.prev.match(/^(\d+)/);
                        const badgeTone =
                          item.channelGroup === "Portal"
                            ? "green"
                            : item.channelGroup === "E-mail"
                              ? "blue"
                              : item.channelGroup === "WhatsApp"
                                ? "green"
                                : "";
                        const itemClass = [
                          "triage-queue-item",
                          isSelected ? "active" : "",
                          !isSelected && isUnread ? "unread" : "",
                          isChecked ? "checked" : "",
                        ]
                          .filter(Boolean)
                          .join(" ");
                        return (
                          <div
                            key={item.prot}
                            role="button"
                            tabIndex={0}
                            className={itemClass}
                            onClick={() => {
                              setSelectedTriageProt(item.prot);
                              setOpenedTriageProts((prev) =>
                                prev.includes(item.prot) ? prev : [...prev, item.prot],
                              );
                              setShowTriageHistory(false);
                            }}
                            onKeyDown={(e) => {
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                setSelectedTriageProt(item.prot);
                                setOpenedTriageProts((prev) =>
                                  prev.includes(item.prot) ? prev : [...prev, item.prot],
                                );
                                setShowTriageHistory(false);
                              }
                            }}
                          >
                            <div className="triage-queue-top">
                              <div className="triage-queue-id">
                                <input
                                  type="checkbox"
                                  className="triage-checkbox"
                                  aria-label={`Selecionar ${item.prot}`}
                                  checked={triageCheckedProts.includes(item.prot)}
                                  onClick={(e) => e.stopPropagation()}
                                  onChange={(e) => {
                                    setTriageCheckedProts((prev) =>
                                      e.target.checked
                                        ? [...prev, item.prot]
                                        : prev.filter((p) => p !== item.prot),
                                    );
                                  }}
                                />
                                <span className={`int-badge ${badgeTone}`}>
                                  {item.channelGroup}
                                </span>
                                <strong className="protocol-number">{item.prot}</strong>
                              </div>
                              <span className="triage-queue-time">
                                {item.hasAttachment && (
                                  <span
                                    className="material-symbols-outlined triage-attach-ico"
                                    title="Com anexo"
                                  >
                                    attach_file
                                  </span>
                                )}
                                {item.when}
                              </span>
                            </div>
                            <p className="triage-queue-snippet">{item.txt}</p>
                            <div className="triage-queue-foot">
                              <span
                                className={
                                  item.nat !== "Escolha…" && item.un !== "Escolha…"
                                    ? "triage-queue-sugg"
                                    : "triage-queue-sugg pending"
                                }
                              >
                                {item.nat !== "Escolha…" ? item.nat : "A classificar"} ·{" "}
                                {item.un !== "Escolha…" ? item.un : "Sem unidade"}
                              </span>
                              {prevMatch && (
                                <span className="triage-prev-pill">+{prevMatch[1]} ant.</span>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </aside>

                {selectedTriage && (
                  <div className="triage-detail-panel">
                    {(() => {
                      const ok =
                        selectedTriage.nat !== "Escolha…" &&
                        selectedTriage.cat !== "Escolha…" &&
                        selectedTriage.un !== "Escolha…";
                      return (
                        <>
                          <section className="int-card triage-detail-card">
                            <div className="triage-detail-top">
                              <span className="int-badge blue">{selectedTriage.ch}</span>
                              {selectedTriage.ident && (
                                <span className="triage-ident-pill">
                                  Identificação: {selectedTriage.ident}
                                </span>
                              )}
                            </div>

                            <div>
                              <h2 className="triage-detail-prot">{selectedTriage.prot}</h2>
                              <div className="field-hint">Recebido {selectedTriage.when}</div>
                            </div>

                            <div className="triage-relato-box">{selectedTriage.txt}</div>

                            {selectedTriage.prev !== "Primeiro contato" && (
                              <div className="triage-history-wrap">
                                <div className="triage-history-banner">
                                  <span className="triage-history-label">
                                    <svg
                                      width="15"
                                      height="15"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <circle cx="12" cy="12" r="10" />
                                      <polyline points="12 6 12 12 16 14" />
                                    </svg>
                                    {selectedTriage.prev}
                                  </span>
                                  <button
                                    type="button"
                                    className="triage-history-toggle"
                                    onClick={() => setShowTriageHistory((v) => !v)}
                                  >
                                    Ver histórico {showTriageHistory ? "▲" : "▾"}
                                  </button>
                                </div>
                                {showTriageHistory && (
                                  <div className="triage-history-drawer">
                                    <div>
                                      <strong className="protocol-number">2026-000084</strong> ·{" "}
                                      {selectedTriage.nat !== "Escolha…"
                                        ? selectedTriage.nat
                                        : "Reclamação"}{" "}
                                      · Concluída em 12/10/2026
                                    </div>
                                    <span className="field-hint">
                                      Atendida por {selectedTriage.un !== "Escolha…" ? selectedTriage.un : "Empresa 1/GO"}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}
                          </section>

                          <section className="int-card triage-classify-card">
                            <div className="triage-classify-head">
                              <span className="classify-eyebrow">
                                CLASSIFICAÇÃO E ENCAMINHAMENTO
                              </span>
                              <span className="field-hint">* Campos obrigatórios</span>
                            </div>

                            <div className="triage-classify-grid">
                              <label>
                                <span className="triage-field-label">
                                  Natureza <span className="req-star">*</span>
                                </span>
                                <select
                                  value={selectedTriage.nat}
                                  onChange={(e) =>
                                    updateTriageField(selectedTriage.prot, "nat", e.target.value)
                                  }
                                >
                                  {NATS.map((o) => (
                                    <option key={o}>{o}</option>
                                  ))}
                                </select>
                              </label>

                              <label>
                                <span className="triage-field-label">
                                  Unidade responsável <span className="req-star">*</span>
                                </span>
                                <select
                                  value={selectedTriage.un}
                                  onChange={(e) =>
                                    updateTriageField(selectedTriage.prot, "un", e.target.value)
                                  }
                                >
                                  {UNS.map((o) => (
                                    <option key={o}>{o}</option>
                                  ))}
                                </select>
                              </label>

                              <div className="triage-cat-field">
                                <div className="triage-cat-label-row">
                                  <span className="triage-field-label">
                                    Categoria e subassunto <span className="req-star">*</span>
                                  </span>
                                  <button
                                    type="button"
                                    className="triage-search-cat-btn"
                                    onClick={() => setModal("categoria")}
                                  >
                                    <svg
                                      width="13"
                                      height="13"
                                      viewBox="0 0 24 24"
                                      fill="none"
                                      stroke="currentColor"
                                      strokeWidth="2.2"
                                      strokeLinecap="round"
                                      strokeLinejoin="round"
                                    >
                                      <circle cx="11" cy="11" r="8" />
                                      <path d="m21 21-4.3-4.3" />
                                    </svg>
                                    Buscar categoria
                                  </button>
                                </div>
                                <select
                                  aria-label="Categoria e subassunto"
                                  value={selectedTriage.cat}
                                  onChange={(e) =>
                                    updateTriageField(selectedTriage.prot, "cat", e.target.value)
                                  }
                                >
                                  {CATS.map((o) => (
                                    <option key={o}>{o}</option>
                                  ))}
                                </select>
                              </div>
                            </div>

                            {!ok && (
                              <span className="triage-error">
                                Confirmar fica bloqueado até natureza, categoria e unidade estarem
                                preenchidas.
                              </span>
                            )}

                            <div className="triage-actions">
                              {selectedTriage.archivedAs === "Spam" ? (
                                <>
                                  <span className="int-badge red">Arquivada como spam</span>
                                  <button
                                    type="button"
                                    className="button primary compact"
                                    onClick={() => {
                                      setUnarchiveReason("");
                                      setUnarchiveError("");
                                      setModal("desarquivar");
                                    }}
                                  >
                                    Desarquivar
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    className="button primary compact"
                                    disabled={!ok}
                                    style={!ok ? { opacity: 0.45, cursor: "not-allowed" } : undefined}
                                    title={
                                      !ok
                                        ? "Preencha natureza, categoria e unidade"
                                        : "Confirmar triagem"
                                    }
                                    onClick={() => ok && setScreen("O2")}
                                  >
                                    ✓ Confirmar triagem
                                  </button>
                                  <button
                                    type="button"
                                    className={`button ${selectedTriage.den ? "red" : "secondary"} compact`}
                                    onClick={() => setModal("converter")}
                                  >
                                    Converter em denúncia
                                  </button>
                                  <button
                                    type="button"
                                    className="button secondary compact"
                                    onClick={() => setModal("juntar")}
                                  >
                                    Juntar a protocolo
                                  </button>
                                  <button
                                    type="button"
                                    className="int-ghost-btn"
                                    onClick={() => {
                                      setArchiveType("Spam");
                                      setArchiveOriginalProt("");
                                      setArchiveReason("Mensagem sem relação com a Empresa 1.");
                                      setArchiveError("");
                                      setModal("arquivar");
                                    }}
                                  >
                                    Arquivar (spam/duplicada)
                                  </button>
                                </>
                              )}
                            </div>
                          </section>
                        </>
                      );
                    })()}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= O2: CAIXA DE ENTRADA ================= */}
          {screen === "O2" && (() => {
            const o2Rows = [
              { tone: "r", sla: "Vencida há 1 dia", slaDays: -1, prot: "2026-000098", uf: "GO", created: "15/10/2026", ch: "E-mail", nat: "Reclamação", cat: "Financeiro › Cobranças", person: "João Pedro Alves", status: "Aguardando área", resp: o2RespOverrides["2026-000098"] ?? "Ana Paula" },
              { tone: "y", sla: "3 dias úteis", slaDays: 3, prot: "2026-000117", uf: "GO", created: "20/10/2026", ch: "WhatsApp", nat: "Solicitação", cat: "Atendimento › 2ª via", person: "Anônimo", status: "Aguardando manifestante", resp: o2RespOverrides["2026-000117"] ?? "Ana Paula" },
              { tone: "g", sla: "8 dias úteis", slaDays: 8, prot: "2026-000126", uf: "GO", created: "25/10/2026", ch: "Portal", nat: "Sugestão", cat: "Eventos › Programação", person: "Renata Lopes", status: "Em tratamento", resp: o2RespOverrides["2026-000126"] ?? "Diego Martins" },
              { tone: "g", sla: "9 dias úteis", slaDays: 9, prot: "2026-000128", uf: "GO", created: "27/10/2026", ch: "Telefone 0800", nat: "Reclamação", cat: "Consultoria › Agendamento", person: "Marcelo Vieira", status: "Aguardando área", resp: o2RespOverrides["2026-000128"] ?? "Ana Paula" },
              { tone: "g", sla: "11 dias úteis", slaDays: 11, prot: "2026-000129", uf: "BA", created: "29/10/2026", ch: "Presencial", nat: "Elogio", cat: "Atendimento › Presencial", person: "Sônia Ramos", status: "Em tratamento", resp: o2RespOverrides["2026-000129"] ?? "Diego Martins" },
              { tone: "g", sla: "12 dias úteis", slaDays: 12, prot: "2026-000130", uf: "SP", created: "30/10/2026", ch: "Portal", nat: "Consulta ao Código de Ética", cat: "Conduta › Brindes", person: "Felipe Andrade", status: "Em tratamento", resp: o2RespOverrides["2026-000130"] ?? "Ana Paula" },
              { tone: "g", sla: "14 dias úteis", slaDays: 14, prot: "2026-000131", uf: "GO", created: "01/11/2026", ch: "Portal", nat: "Reclamação", cat: "Capacitação › Inscrição", person: "Lívia Castro", status: "Em tratamento", resp: o2RespOverrides["2026-000131"] ?? "" },
              { tone: "g", sla: "17 dias", slaDays: 17, prot: "2026-000123", uf: "GO", created: "21/10/2026", ch: "Portal", nat: "Reclamação", cat: "Capacitação › Inscrição", person: "Carla Mendes de Souza", status: "Minuta recebida", resp: o2RespOverrides["2026-000123"] ?? "Ana Paula" },
            ];
            const norm = (s: string) =>
              s
                .normalize("NFD")
                .replace(/[\u0300-\u036f]/g, "")
                .toLowerCase();
            const filteredO2 = o2Rows
              .filter((r) => {
                if (inboxView === "Vencendo em 3 dias" && (r.slaDays < 0 || r.slaDays > 3)) return false;
                if (inboxView === "Vencidas" && r.slaDays >= 0) return false;
                if (inboxView === "Aguardando área" && r.status !== "Aguardando área") return false;
                if (inboxView === "Aguardando manifestante" && r.status !== "Aguardando manifestante") return false;
                if (inboxView === "Minuta recebida" && r.status !== "Minuta recebida") return false;
                if (o2UfFilter && o2UfFilter !== "Todas" && r.uf !== o2UfFilter) return false;
                if (o2CreatedPeriod.trim() && !o2CreatedPeriod.includes("01/10/2026") && !r.created.includes(o2CreatedPeriod.trim())) return false;
                if (o2ClosedPeriod.trim() && r.status !== "Encerrada") return false;
                if (o2ChannelFilter !== "Todos" && r.ch !== o2ChannelFilter) return false;
                if (o2NatureFilter !== "Todas" && r.nat !== o2NatureFilter) return false;
                if (o2StatusFilter !== "Todas" && r.status !== o2StatusFilter) return false;
                const q = norm(o2TextFilter.trim());
                if (q && !norm(`${r.prot} ${r.ch} ${r.nat} ${r.cat} ${r.person} ${r.status} ${r.resp}`).includes(q)) {
                  return false;
                }
                return true;
              })
              .sort((a, b) => (o2SlaAsc ? a.slaDays - b.slaDays : b.slaDays - a.slaDays));

            return (
              <div className="int-page">
                <div className="int-page-head">
                  <div>
                    <h1>Caixa de entrada</h1>
                  </div>
                  <div className="button-row">
                    <button className="button secondary compact" onClick={() => setScreen("O1")}>
                      Triagem
                    </button>
                    <button className="button primary compact" onClick={() => setScreen("O3")}>
                      Registrar atendimento
                    </button>
                  </div>
                </div>

                <div className="o2-views-bar">
                  {[
                    ["18", "Minhas", ""],
                    ["7", "Vencendo em 3 dias", "warn"],
                    ["3", "Vencidas", "bad"],
                    ["11", "Aguardando área", ""],
                    ["4", "Aguardando manifestante", ""],
                    ["5", "Minuta recebida", "green"],
                    ["142", "Todas da unidade", ""],
                  ].map(([num, label, tone]) => (
                    <button
                      key={label}
                      type="button"
                      className={`o2-view-pill ${inboxView === label ? "active" : ""}`}
                      onClick={() => setInboxView(label)}
                    >
                      <span>{label}</span>
                      <b className={`o2-view-count ${tone}`}>{num}</b>
                    </button>
                  ))}
                </div>

                <section className="o2-filter-bar" ref={o2FilterBarRef}>
                  <div className="o2-search-input-wrap">
                    <span className="material-symbols-outlined">search</span>
                    <input
                      placeholder="Buscar protocolo, manifestante ou relato..."
                      value={o2TextFilter}
                      onChange={(e) => setO2TextFilter(e.target.value)}
                    />
                  </div>
                  <select
                    aria-label="UF"
                    value={o2UfFilter}
                    onChange={(e) => setO2UfFilter(e.target.value)}
                  >
                    <option value="Todas">UF: Todas</option>
                    <option value="GO">UF: GO</option>
                    <option value="BA">UF: BA</option>
                    <option value="SP">UF: SP</option>
                    <option value="MG">UF: MG</option>
                    <option value="DF">UF: DF</option>
                  </select>
                  <select
                    aria-label="Canal"
                    value={o2ChannelFilter}
                    onChange={(e) => setO2ChannelFilter(e.target.value)}
                  >
                    <option value="Todos">Canal: Todos</option>
                    <option value="Portal">Canal: Portal</option>
                    <option value="E-mail">Canal: E-mail</option>
                    <option value="WhatsApp">Canal: WhatsApp</option>
                    <option value="Telefone 0800">Canal: Telefone 0800</option>
                    <option value="Presencial">Canal: Presencial</option>
                  </select>
                  <select
                    aria-label="Natureza"
                    value={o2NatureFilter}
                    onChange={(e) => setO2NatureFilter(e.target.value)}
                  >
                    <option value="Todas">Natureza: Todas</option>
                    <option value="Reclamação">Natureza: Reclamação</option>
                    <option value="Solicitação">Natureza: Solicitação</option>
                    <option value="Sugestão">Natureza: Sugestão</option>
                    <option value="Elogio">Natureza: Elogio</option>
                    <option value="Consulta ao Código de Ética">Natureza: Código de Ética</option>
                  </select>
                  <select
                    aria-label="Situação"
                    value={o2StatusFilter}
                    onChange={(e) => setO2StatusFilter(e.target.value)}
                  >
                    <option value="Todas">Situação: Todas</option>
                    <option value="Em tratamento">Situação: Em tratamento</option>
                    <option value="Aguardando área">Situação: Aguardando área</option>
                    <option value="Aguardando manifestante">Situação: Aguardando manifestante</option>
                    <option value="Minuta recebida">Situação: Minuta recebida</option>
                    <option value="Encerrada">Situação: Encerrada</option>
                  </select>
                  <div className="o2-date-input-wrap" title="Período de cadastro">
                    <button
                      type="button"
                      className="o2-date-icon-btn"
                      aria-label="Abrir calendário de cadastro"
                      onClick={() =>
                        setO2DatePickerOpen((v) => (v === "created" ? null : "created"))
                      }
                    >
                      <span className="material-symbols-outlined">calendar_today</span>
                    </button>
                    <input
                      aria-label="Período de cadastro"
                      placeholder="Cadastro: dd/mm – dd/mm"
                      value={o2CreatedPeriod}
                      onFocus={() => setO2DatePickerOpen("created")}
                      onChange={(e) => setO2CreatedPeriod(e.target.value)}
                    />
                    {o2DatePickerOpen === "created" && (
                      <div className="o2-date-popover" role="dialog" aria-label="Período de cadastro">
                        <div className="o2-date-popover-grid">
                          <label>
                            De
                            <input
                              type="date"
                              value={o2CreatedStart}
                              onChange={(e) => {
                                const val = e.target.value;
                                setO2CreatedStart(val);
                                setO2CreatedPeriod(formatPeriodRange(val, o2CreatedEnd));
                              }}
                            />
                          </label>
                          <label>
                            Até
                            <input
                              type="date"
                              value={o2CreatedEnd}
                              onChange={(e) => {
                                const val = e.target.value;
                                setO2CreatedEnd(val);
                                setO2CreatedPeriod(formatPeriodRange(o2CreatedStart, val));
                              }}
                            />
                          </label>
                        </div>
                        <div className="o2-date-popover-foot">
                          <button
                            type="button"
                            className="button secondary compact"
                            onClick={() => {
                              setO2CreatedStart("");
                              setO2CreatedEnd("");
                              setO2CreatedPeriod("");
                              setO2DatePickerOpen(null);
                            }}
                          >
                            Limpar datas
                          </button>
                          <button
                            type="button"
                            className="button primary compact"
                            onClick={() => setO2DatePickerOpen(null)}
                          >
                            Aplicar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  <div className="o2-date-input-wrap" title="Período de conclusão">
                    <button
                      type="button"
                      className="o2-date-icon-btn"
                      aria-label="Abrir calendário de conclusão"
                      onClick={() =>
                        setO2DatePickerOpen((v) => (v === "closed" ? null : "closed"))
                      }
                    >
                      <span className="material-symbols-outlined">event_available</span>
                    </button>
                    <input
                      aria-label="Período de conclusão"
                      placeholder="Conclusão: dd/mm – dd/mm"
                      value={o2ClosedPeriod}
                      onFocus={() => setO2DatePickerOpen("closed")}
                      onChange={(e) => setO2ClosedPeriod(e.target.value)}
                    />
                    {o2DatePickerOpen === "closed" && (
                      <div className="o2-date-popover" role="dialog" aria-label="Período de conclusão">
                        <div className="o2-date-popover-grid">
                          <label>
                            De
                            <input
                              type="date"
                              value={o2ClosedStart}
                              onChange={(e) => {
                                const val = e.target.value;
                                setO2ClosedStart(val);
                                setO2ClosedPeriod(formatPeriodRange(val, o2ClosedEnd));
                              }}
                            />
                          </label>
                          <label>
                            Até
                            <input
                              type="date"
                              value={o2ClosedEnd}
                              onChange={(e) => {
                                const val = e.target.value;
                                setO2ClosedEnd(val);
                                setO2ClosedPeriod(formatPeriodRange(o2ClosedStart, val));
                              }}
                            />
                          </label>
                        </div>
                        <div className="o2-date-popover-foot">
                          <button
                            type="button"
                            className="button secondary compact"
                            onClick={() => {
                              setO2ClosedStart("");
                              setO2ClosedEnd("");
                              setO2ClosedPeriod("");
                              setO2DatePickerOpen(null);
                            }}
                          >
                            Limpar datas
                          </button>
                          <button
                            type="button"
                            className="button primary compact"
                            onClick={() => setO2DatePickerOpen(null)}
                          >
                            Aplicar
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className="button primary compact"
                    onClick={() => {
                      setO2DatePickerOpen(null);
                      setO2TextFilter((v) => v);
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: "16px", marginRight: "4px" }}>
                      filter_list
                    </span>
                    Filtrar
                  </button>
                  {hasActiveO2Filter && (
                    <button
                      type="button"
                      className="button secondary compact"
                      onClick={() => {
                        setO2TextFilter("");
                        setO2UfFilter("Todas");
                        setO2ChannelFilter("Todos");
                        setO2NatureFilter("Todas");
                        setO2StatusFilter("Todas");
                        setO2CreatedStart("");
                        setO2CreatedEnd("");
                        setO2ClosedStart("");
                        setO2ClosedEnd("");
                        setO2CreatedPeriod("");
                        setO2ClosedPeriod("");
                        setO2DatePickerOpen(null);
                        setInboxView("Minhas");
                      }}
                    >
                      Limpar
                    </button>
                  )}
                </section>

                <div className="o2-table-card">
                  <div className="o2-table-top">
                    <div className="o2-table-top-left">
                      <strong>Mostrando {filteredO2.length} protocolos</strong>
                      {o2CheckedProts.length > 0 && (
                        <div className="o2-bulk-inline">
                          <span className="field-hint">
                            · {o2CheckedProts.length}{" "}
                            {o2CheckedProts.length === 1 ? "selecionado" : "selecionados"}
                          </span>
                          <button
                            type="button"
                            className="button secondary compact"
                            onClick={() => setModal("atribuirLote")}
                          >
                            Atribuir responsável
                          </button>
                          <button
                            type="button"
                            className="button secondary compact"
                            disabled={!isScreenEnabled("F3")}
                            aria-disabled={!isScreenEnabled("F3")}
                            title={isScreenEnabled("F3") ? undefined : "Tela desativada"}
                            onClick={() => navigateToScreen("F3")}
                          >
                            Exportar seleção
                          </button>
                        </div>
                      )}
                    </div>
                    <span className="field-hint">Clique em uma linha para abrir os detalhes</span>
                  </div>

                  <div className="o2-table-scroll">
                    <table className="o2-table">
                      <thead>
                        <tr>
                          <th style={{ width: "42px" }}>
                            <input
                              type="checkbox"
                              className="triage-checkbox"
                              aria-label="Selecionar todos"
                              checked={
                                filteredO2.length > 0 &&
                                filteredO2.every((r) => o2CheckedProts.includes(r.prot))
                              }
                              onChange={(e) => {
                                if (e.target.checked) {
                                  setO2CheckedProts(filteredO2.map((r) => r.prot));
                                } else {
                                  setO2CheckedProts([]);
                                }
                              }}
                            />
                          </th>
                          <th>
                            <button
                              type="button"
                              className="o2-sort-th"
                              onClick={() => setO2SlaAsc((v) => !v)}
                            >
                              PRAZO
                              <span className="material-symbols-outlined">unfold_more</span>
                            </button>
                          </th>
                          <th>PROTOCOLO</th>
                          <th>NATUREZA</th>
                          <th>CATEGORIA</th>
                          <th>CANAL</th>
                          <th>MANIFESTANTE</th>
                          <th>SITUAÇÃO</th>
                          <th>RESPONSÁVEL</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredO2.map((r) => (
                          <tr
                            key={r.prot}
                            className="clickable-row"
                            onClick={() => setScreen("O4")}
                          >
                            <td onClick={(e) => e.stopPropagation()}>
                              <input
                                type="checkbox"
                                className="triage-checkbox"
                                aria-label={`Selecionar ${r.prot}`}
                                checked={o2CheckedProts.includes(r.prot)}
                                onChange={(e) => {
                                  setO2CheckedProts((prev) =>
                                    e.target.checked
                                      ? [...prev, r.prot]
                                      : prev.filter((p) => p !== r.prot),
                                  );
                                }}
                              />
                            </td>
                            <td>
                              {r.tone === "r" ? (
                                <span className="o2-sla-cell bad">
                                  <span className="material-symbols-outlined">warning</span>
                                  {r.sla}
                                </span>
                              ) : r.tone === "y" ? (
                                <span className="o2-sla-cell warn">
                                  <span className="material-symbols-outlined">schedule</span>
                                  {r.sla}
                                </span>
                              ) : (
                                <span className="o2-sla-cell ok">
                                  <i />
                                  {r.sla}
                                </span>
                              )}
                            </td>
                            <td className="protocol-number">{r.prot}</td>
                            <td>{r.nat}</td>
                            <td>{r.cat}</td>
                            <td>{r.ch}</td>
                            <td>{r.person}</td>
                            <td>
                              <span
                                className={`o2-status-badge ${
                                  r.status === "Minuta recebida" ? "green" : ""
                                }`}
                              >
                                {r.status}
                              </span>
                            </td>
                            <td>
                              {r.resp ? (
                                r.resp
                              ) : (
                                <span className="o2-no-resp">— Sem responsável</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <TablePagination totalItems={filteredO2.length} />
                </div>
              </div>
            );
          })()}

          {/* ================= O3: REGISTRAR ATENDIMENTO ================= */}
          {screen === "O3" && (
            <div className="int-page">
              <div className="int-page-head" style={{ alignItems: "center" }}>
                <div className="o4-header-left">
                  <button
                    type="button"
                    className="o4-back-btn"
                    title="Voltar à caixa de entrada"
                    aria-label="Voltar à caixa de entrada"
                    onClick={() => setScreen("O2")}
                  >
                    <span className="material-symbols-outlined">arrow_back</span>
                  </button>
                  <div>
                    <h1>Registrar atendimento</h1>
                    <div className="o3-head-sub">
                      Abertura manual de manifestação · {o3Channel}
                    </div>
                  </div>
                </div>
                <span className="o3-unit-pill">Unidade: {unit}</span>
              </div>

              <div className="int-grid-aside o3-grid-aside">
                <div className="o3-main-stack">
                  <section className="int-card o3-section-card">
                    <div className="o3-section-head">
                      <span className="o3-section-title">IDENTIFICAÇÃO DO MANIFESTANTE</span>
                      <label className="o3-anon-toggle">
                        <input
                          type="checkbox"
                          checked={o3Anon}
                          onChange={(e) => setO3Anon(e.target.checked)}
                        />
                        <span>Manifestante pediu anonimato</span>
                      </label>
                    </div>
                    <div className="o3-ident-grid">
                      <label>
                        CPF do manifestante
                        <input
                          value={o3Cpf}
                          onChange={(e) => setO3Cpf(e.target.value)}
                          placeholder="000.000.000-00"
                          disabled={o3Anon}
                        />
                      </label>
                      <label>
                        Nome completo
                        <input
                          defaultValue="Marcelo Vieira dos Santos"
                          disabled={o3Anon}
                        />
                      </label>
                      <label>
                        E-mail
                        <input
                          defaultValue="marcelo.vieira@outlook.com"
                          disabled={o3Anon}
                        />
                      </label>
                      <label>
                        Telefone
                        <input
                          defaultValue="(62) 98144-3019"
                          disabled={o3Anon}
                        />
                      </label>
                    </div>
                    {!o3Anon && o3Cpf.replace(/\D/g, "") === "31520766408" && (
                      <div className="o3-cpf-alert">
                        <div className="o3-cpf-alert-head">
                          <span className="material-symbols-outlined">schedule</span>
                          <strong>Este CPF já possui 2 protocolos anteriores:</strong>
                        </div>
                        <div className="o3-cpf-alert-rows">
                          <button
                            type="button"
                            className="o3-cpf-row"
                            onClick={() => setScreen("O4")}
                          >
                            <span>
                              <strong className="protocol-number">2026-000128</strong> · Reclamação ·
                              Consultoria › Agendamento
                            </span>
                            <span className="o3-cpf-status open">Em aberto</span>
                          </button>
                          <div className="o3-cpf-row">
                            <span>
                              <strong className="protocol-number">2025-004812</strong> · Solicitação ·
                              encerrada em 14/03/2025
                            </span>
                            <span className="o3-cpf-status closed">Encerrada</span>
                          </div>
                        </div>
                      </div>
                    )}
                    <label className="retaliation-check">
                      <input type="checkbox" defaultChecked disabled={o3Anon} />
                      <span>Manifestante autorizou contato (LGPD)</span>
                    </label>
                  </section>

                  <div className="o3-mid-grid">
                    <section className="int-card o3-section-card">
                      <div className="o3-section-head">
                        <span className="o3-section-title">ORIGEM E CLASSIFICAÇÃO</span>
                        <span className="field-hint">* Campos obrigatórios</span>
                      </div>
                      <div className="o3-class-stack">
                        <label>
                          Canal de entrada <span className="req-star">*</span>
                          <select
                            value={o3Channel}
                            onChange={(e) => setO3Channel(e.target.value)}
                          >
                            <option>Telefone</option>
                            <option>Presencial</option>
                            <option>Carta</option>
                            <option>E-mail</option>
                            <option>WhatsApp</option>
                          </select>
                        </label>
                        <label>
                          Natureza <span className="req-star">*</span>
                          <select defaultValue="Reclamação">
                            <option>Elogio</option>
                            <option>Reclamação</option>
                            <option>Solicitação</option>
                            <option>Sugestão</option>
                            <option>Consulta ao Código de Ética</option>
                          </select>
                        </label>
                        <label>
                          Categoria
                          <select defaultValue="Consultoria › Agendamento">
                            <option>Consultoria › Agendamento</option>
                            <option>Capacitação › Inscrição</option>
                            <option>Financeiro › Cobranças</option>
                          </select>
                        </label>
                      </div>
                    </section>

                    <section className="int-card o3-section-card o3-relato-card">
                      <div className="o3-section-head">
                        <span className="o3-section-title">
                          RELATO DA MANIFESTAÇÃO <span className="req-star">*</span>
                        </span>
                        <span className="field-hint">{o3Relato.length} caracteres</span>
                      </div>
                      <textarea
                        aria-label="Relato da manifestação"
                        rows={6}
                        value={o3Relato}
                        onChange={(e) => setO3Relato(e.target.value)}
                      />
                    </section>
                  </div>

                  <section className="int-card o3-section-card">
                    <div className="o3-section-head">
                      <span className="o3-section-title">ANEXOS</span>
                      <span className="field-hint">0 arquivos</span>
                    </div>
                    <div className="o3-dropzone">
                      <span className="material-symbols-outlined">cloud_upload</span>
                      <strong>Arraste a gravação da ligação ou documentos</strong>
                      <span>
                        ou <u>clique para escolher arquivo</u> (MP3, WAV, PDF, PNG)
                      </span>
                    </div>
                  </section>
                </div>

                <div className="o3-side-stack">
                  <section className="int-card o3-section-card">
                    <div className="o3-section-head">
                      <h3 style={{ margin: 0, fontSize: "14px" }}>Gravado automaticamente</h3>
                      <span className="o3-audit-pill">
                        <i /> Auditoria ativa
                      </span>
                    </div>
                    <dl className="o3-auto-dl">
                      <dt>Operador</dt>
                      <dd>{userName}</dd>
                      <dt>Unidade</dt>
                      <dd>{unit}</dd>
                      <dt>Canal</dt>
                      <dd>{o3Channel}</dd>
                      <dt>Registro</dt>
                      <dd>03/11/2026 09:26</dd>
                    </dl>
                  </section>

                  <section className="int-card o3-section-card">
                    <div className="o3-section-head">
                      <h3 style={{ margin: 0, fontSize: "14px" }}>Resumo do atendimento</h3>
                    </div>
                    <dl className="o3-auto-dl">
                      <dt>Identificação</dt>
                      <dd>{o3Anon ? "Anônimo" : "Identificado"}</dd>
                      <dt>Relato</dt>
                      <dd>{o3Relato.trim() ? "Preenchido" : "Pendente"}</dd>
                      <dt>Anexos</dt>
                      <dd>Opcional (0)</dd>
                    </dl>
                  </section>
                </div>
              </div>

              <div className="o3-footer-actions">
                <button
                  type="button"
                  className="button secondary compact"
                  onClick={() => setScreen("O2")}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  className="button primary compact"
                  onClick={() => setScreen("O4")}
                >
                  Registrar e abrir tratamento
                  <span className="material-symbols-outlined" style={{ fontSize: "16px", marginLeft: "6px" }}>
                    arrow_forward
                  </span>
                </button>
              </div>
            </div>
          )}

          {/* ================= O4: TRATAMENTO DA MANIFESTAÇÃO ================= */}
          {screen === "O4" && (
            <div className="int-page">
              <div className="o4-header">
                <div className="o4-header-left">
                  <button
                    type="button"
                    className="o4-back-btn"
                    title="Voltar à caixa de entrada"
                    aria-label="Voltar à caixa de entrada"
                    onClick={() => setScreen("O2")}
                  >
                    <span className="material-symbols-outlined">arrow_back</span>
                  </button>
                  <div>
                    <div className="o4-title-row">
                      <h1 className="protocol-number">2026-000123</h1>
                      <span className="o4-status-pill">
                        Minuta recebida{" "}
                        <span className="material-symbols-outlined">check</span>
                      </span>
                      {o4Improvement && (
                        <span
                          className="int-badge green"
                          title="Marcação interna: o cidadão não vê"
                        >
                          Gerou melhoria · {o4Improvement.tipo}
                        </span>
                      )}
                    </div>
                    <div className="o4-sla-sub">17 dias · vence 20/11/2026</div>
                  </div>
                </div>

                <div className="o4-header-actions">
                  <button
                    type="button"
                    className="button primary compact"
                    onClick={() => setModal("minuta")}
                  >
                    Revisar minuta
                  </button>
                  <button
                    type="button"
                    className="button secondary compact"
                    onClick={() => setModal("encerrar")}
                  >
                    Encerrar com resposta conclusiva
                  </button>
                  <div className="o4-more-wrap">
                    <button
                      type="button"
                      className="o4-more-trigger"
                      onClick={() => setO4MoreOpen((v) => !v)}
                    >
                      Mais ações
                      <span className="material-symbols-outlined" style={{ fontSize: "17px", marginLeft: "4px" }}>
                        keyboard_arrow_down
                      </span>
                    </button>
                    {o4MoreOpen && (
                      <div className="o4-more-menu" role="menu">
                        <button
                          type="button"
                          role="menuitem"
                          className="primary-tile"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("encaminhar");
                          }}
                        >
                          <span className="o4-more-circle">
                            <span className="material-symbols-outlined">send</span>
                          </span>
                          <span className="o4-more-label">Encaminhar para área</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("complemento");
                          }}
                        >
                          <span className="o4-more-circle">
                            <span className="material-symbols-outlined">chat</span>
                          </span>
                          <span className="o4-more-label">Pedir complemento</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("prorrogacao");
                          }}
                        >
                          <span className="o4-more-circle">
                            <span className="material-symbols-outlined">schedule</span>
                          </span>
                          <span className="o4-more-label">Pedir prorrogação</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("emailManifestante");
                          }}
                        >
                          <span className="o4-more-circle">
                            <span className="material-symbols-outlined">mail</span>
                          </span>
                          <span className="o4-more-label">Enviar e-mail</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("obsInterna");
                          }}
                        >
                          <span className="o4-more-circle">
                            <span className="material-symbols-outlined">sticky_note_2</span>
                          </span>
                          <span className="o4-more-label">Observação interna</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("convidarTemp");
                          }}
                        >
                          <span className="o4-more-circle">
                            <span className="material-symbols-outlined">person_add</span>
                          </span>
                          <span className="o4-more-label">Convidar usuário</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setO4ImprovTipo(o4Improvement?.tipo ?? "Estruturante");
                            setO4ImprovTema(o4Improvement?.tema ?? "Confirmação de inscrição");
                            setO4ImprovDesc(o4Improvement?.descricao ?? "");
                            setO4ImprovErr("");
                            setModal("marcarMelhoria");
                          }}
                        >
                          <span className="o4-more-circle">
                            <span className="material-symbols-outlined">lightbulb</span>
                          </span>
                          <span className="o4-more-label">Marcar melhoria</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("bloqueioUsuario");
                          }}
                        >
                          <span className="o4-more-circle">
                            <span className="material-symbols-outlined">block</span>
                          </span>
                          <span className="o4-more-label">Bloquear usuário</span>
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          className="danger"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("converter");
                          }}
                        >
                          <span className="o4-more-circle">
                            <span className="material-symbols-outlined">warning</span>
                          </span>
                          <span className="o4-more-label">Converter em denúncia</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="o4-stepper-card">
                <div className="o4-step done">
                  <span className="o4-step-circle">
                    <span className="material-symbols-outlined">check</span>
                  </span>
                  <div className="o4-step-text">
                    <strong>Triagem</strong>
                  </div>
                </div>
                <div className="o4-step-line done" />
                <div className="o4-step done">
                  <span className="o4-step-circle">
                    <span className="material-symbols-outlined">check</span>
                  </span>
                  <div className="o4-step-text">
                    <strong>Análise da Área (GO)</strong>
                  </div>
                </div>
                <div className="o4-step-line done" />
                <div className="o4-step current">
                  <span className="o4-step-circle">3</span>
                  <div className="o4-step-text">
                    <strong>Revisão da Minuta</strong>
                    <span>Etapa atual</span>
                  </div>
                </div>
                <div className="o4-step-line" />
                <div className="o4-step">
                  <span className="o4-step-circle">4</span>
                  <div className="o4-step-text">
                    <strong>Encerramento</strong>
                  </div>
                </div>
              </div>

              <div className="o4-layout">
                <div className="o4-side-col">
                  <section className="int-card">
                    <div className="int-toolbar" style={{ marginBottom: "12px" }}>
                      <h3 style={{ margin: 0 }}>O caso</h3>
                      <a onClick={() => setModal("categoria")}>Editar classificação</a>
                    </div>
                    <dl className="o4-case-dl">
                      <dt>Manifestante</dt>
                      <dd>Carla Mendes de Souza</dd>
                      <dt>CPF</dt>
                      <dd>048.•••.•••-30</dd>
                      <dt>E-mail</dt>
                      <dd>carla.mendes@gmail.com</dd>
                      <dt>UF / Canal</dt>
                      <dd>GO · Portal</dd>
                      <dt>Natureza</dt>
                      <dd>Reclamação</dd>
                      <dt>Categoria</dt>
                      <dd>Capacitação › Cursos presenciais › Inscrição</dd>
                      <dt>Unidade</dt>
                      <dd>Empresa 1/GO</dd>
                      <dt>Recebida</dt>
                      <dd>21/10/2026 14:32</dd>
                    </dl>
                  </section>

                  <section className="int-card">
                    <div className="int-toolbar" style={{ marginBottom: "12px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <h3 style={{ margin: 0 }}>Anexos</h3>
                        <span className="o4-count-pill">3</span>
                      </div>
                      <button className="button secondary compact">+ Incluir</button>
                    </div>
                    <div className="o4-attach-list">
                      <div className="o4-attach-item">
                        <span className="o4-file-badge pdf">PDF</span>
                        <div className="o4-file-meta">
                          <strong>comprovante_pagamento.pdf</strong>
                          <span>420 KB</span>
                        </div>
                        <div className="o4-file-actions">
                          <button type="button" className="o4-icon-btn" title="Baixar">
                            <span className="material-symbols-outlined">download</span>
                          </button>
                          <button type="button" className="o4-icon-btn" title="Excluir">
                            <span className="material-symbols-outlined">close</span>
                          </button>
                        </div>
                      </div>

                      <div className="o4-attach-item">
                        <span className="o4-file-badge img">IMG</span>
                        <div className="o4-file-meta">
                          <strong>print_email_inscricao.png</strong>
                          <span>1.1 MB</span>
                        </div>
                        <div className="o4-file-actions">
                          <button type="button" className="o4-icon-btn" title="Baixar">
                            <span className="material-symbols-outlined">download</span>
                          </button>
                          <button type="button" className="o4-icon-btn" title="Excluir">
                            <span className="material-symbols-outlined">close</span>
                          </button>
                        </div>
                      </div>

                      <div className="o4-attach-item">
                        <span className="o4-file-badge audio">AUDIO</span>
                        <div className="o4-file-meta">
                          <strong>audio_ligacao_central.mp3</strong>
                          <span>2.4 MB</span>
                        </div>
                        <div className="o4-file-actions">
                          <button
                            type="button"
                            className="o4-listen-btn"
                            onClick={() => setO4AudioPlaying((v) => !v)}
                          >
                            <span className="material-symbols-outlined">
                              {o4AudioPlaying ? "pause" : "play_arrow"}
                            </span>
                            {o4AudioPlaying ? "Pausar" : "Ouvir"}
                          </button>
                          <button type="button" className="o4-icon-btn" title="Excluir">
                            <span className="material-symbols-outlined">close</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </section>

                  <details className="int-card" open>
                    <summary style={{ cursor: "pointer", fontWeight: 700 }}>
                      Notas internas restritas (2)
                    </summary>
                    <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                      <p style={{ fontSize: "13px", margin: 0 }}>
                        <b>Diego Martins · 22/10:</b> a Central informou que o boleto caiu na conta
                        errada do convênio. Não citar na resposta.
                      </p>
                      <p className="field-hint" style={{ margin: 0 }}>
                        Invisível a interlocutores e ao manifestante (RN-27).
                      </p>
                    </div>
                  </details>

                  <details className="int-card" open>
                    <summary style={{ cursor: "pointer", fontWeight: 700 }}>
                      Evidências restritas (1)
                    </summary>
                    <div style={{ marginTop: "10px", display: "flex", flexDirection: "column", gap: "6px" }}>
                      <p style={{ fontSize: "13px", margin: 0 }}>
                        <b>extrato_conciliacao_out.xlsx</b> · incluído por Ana Paula · 24/10
                      </p>
                      <p className="field-hint" style={{ margin: 0 }}>
                        Repositório restrito da Ouvidoria; não liberado à área (RN-27).
                      </p>
                    </div>
                  </details>
                </div>

                <div className="o4-main-col">
                  <div className="o4-top-cards-grid">
                    <section className="int-card o4-relato-card">
                      <div className="o4-relato-head">
                        <div className="o4-relato-author">
                          <span className="o4-avatar">CM</span>
                          <div>
                            <strong>Relato original - Carla Mendes de Souza</strong>
                            <span className="o4-relato-date">21/10/2026 às 14:32</span>
                          </div>
                        </div>
                        <span className="o4-manifest-pill">Manifestação #1</span>
                      </div>
                      <p className="o4-relato-body">
                        Fiz a inscrição no curso presencial Empretec de Goiânia no dia 02/10, paguei o
                        boleto no mesmo dia e até agora não recebi a confirmação da vaga. Liguei duas
                        vezes para a Central e me disseram que a turma está cheia, mas o valor ainda
                        não foi devolvido. Quero a confirmação da vaga ou o reembolso.
                      </p>
                    </section>

                    <section className="o4-minuta-card">
                      <div className="o4-minuta-head">
                        <strong>Minuta devolvida pela área · Aguardando revisão</strong>
                        <span>03/11/2026 às 08:40 · Rafael Lima (Unidade de Capacitação GO)</span>
                      </div>
                      <div className="o4-minuta-body">
                        <div className="o4-minuta-quote">
                          “Confirmamos a vaga da manifestante na turma de 18 a 23/11. O pagamento foi
                          localizado e o comprovante de matrícula já foi vinculado ao cadastro da
                          participante.”
                        </div>
                        <div className="o4-checklist-box">
                          <div className="o4-checklist-col">
                            <span className="o4-checklist-eyebrow">
                              CHECKLIST DESTA ETAPA (2 DE 3 CONCLUÍDOS)
                            </span>
                            <ul className="o4-checklist-items">
                              <li className="done">
                                <span className="material-symbols-outlined">check</span>
                                Classificação confirmada
                              </li>
                              <li className="done">
                                <span className="material-symbols-outlined">check</span>
                                Resposta da área recebida
                              </li>
                              <li className="pending">
                                <span className="material-symbols-outlined">check_box_outline_blank</span>
                                Revisar e aprovar minuta final
                              </li>
                            </ul>
                          </div>
                          <div className="o4-checklist-actions">
                            <button
                              type="button"
                              className="button secondary compact"
                              onClick={() => setModal("complemento")}
                            >
                              Devolver para ajustes
                            </button>
                            <button
                              type="button"
                              className="button primary compact"
                              onClick={() => setModal("minuta")}
                            >
                              Revisar e aprovar minuta
                            </button>
                          </div>
                        </div>
                      </div>
                    </section>
                  </div>

                  <section className="int-card">
                    <div className="int-toolbar" style={{ marginBottom: "14px" }}>
                      <h3 style={{ margin: 0 }}>Linha do tempo</h3>
                      <div className="o4-seg-toggle">
                        <button
                          type="button"
                          className={o4TimelineFilter === "tudo" ? "active" : ""}
                          onClick={() => setO4TimelineFilter("tudo")}
                        >
                          Tudo
                        </button>
                        <button
                          type="button"
                          className={o4TimelineFilter === "comunicacao" ? "active" : ""}
                          onClick={() => setO4TimelineFilter("comunicacao")}
                        >
                          Só comunicação
                        </button>
                      </div>
                    </div>
                    <ul className="int-events-list">
                      <li>
                        <span className="when">03/11 08:40</span>
                        <div>
                          <b>Minuta devolvida pela área</b>
                          <p className="field-hint">Rafael Lima · Unidade de Capacitação GO</p>
                          <blockquote className="int-quote" style={{ marginTop: "6px" }}>
                            “Confirmamos a vaga da manifestante na turma de 18 a 23/11. O pagamento
                            foi localizado…”
                          </blockquote>
                        </div>
                      </li>
                      <li>
                        <span className="when">30/10 16:15</span>
                        <div>
                          <b>Pedido de complemento enviado</b>
                          <p className="field-hint">Prazo para resposta: 10/11/2026</p>
                        </div>
                      </li>
                      {o4TimelineFilter === "tudo" && (
                        <>
                          <li>
                            <span className="when">24/10 11:30</span>
                            <div>
                              <b>Encaminhada para Unidade de Capacitação GO</b>
                              <p className="field-hint">Interlocutor Rafael Lima · prazo 31/10</p>
                            </div>
                          </li>
                          <li>
                            <span className="when">23/10 09:05</span>
                            <div>
                              <b>Classificação alterada</b>
                              <p className="field-hint" style={{ fontFamily: "monospace" }}>
                                categoria:{" "}
                                <del style={{ color: "var(--red)" }}>Cursos online</del> →{" "}
                                <ins style={{ color: "var(--green)", textDecoration: "none" }}>
                                  Cursos presenciais
                                </ins>
                              </p>
                              <p className="field-hint">Ana Paula Ribeiro (RN-09)</p>
                            </div>
                          </li>
                          <li>
                            <span className="when">21/10 15:10</span>
                            <div>
                              <b>Triagem confirmada</b>
                              <p className="field-hint">
                                Classificada por Ana Paula Ribeiro · prazo: 20/11/2026
                              </p>
                            </div>
                          </li>
                        </>
                      )}
                      <li>
                        <span className="when">21/10 14:32</span>
                        <div>
                          <b>Registrada pelo portal</b>
                          <p className="field-hint">E-mail automático de abertura enviado</p>
                        </div>
                      </li>
                    </ul>
                  </section>
                </div>
              </div>
            </div>
          )}

          {/* ================= O5: MELHORIAS E PLANOS DE AÇÃO ================= */}
          {screen === "O5" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Melhorias e planos de ação</h1>
                  <p className="field-hint" style={{ margin: "4px 0 0" }}>
                    Manifestações marcadas internamente como “gerou melhoria” e planos de ação vinculados.
                  </p>
                </div>
                <div className="button-row">
                  <button
                    type="button"
                    className="button primary compact"
                    onClick={() => {
                      setO5NewPlanAcao("");
                      setO5NewPlanResp("Juliana Prado · Capacitação GO");
                      setO5NewPlanPrazo("20/12/2026");
                      setO5NewPlanStatus("Não iniciado");
                      setO5NewPlanProts(o5MarkedItems[0] ? [o5MarkedItems[0].prot] : []);
                      setO5NewPlanErr("");
                      setModal("novoPlanoAcao");
                    }}
                  >
                    + Novo plano de ação
                  </button>
                </div>
              </div>

              <div className="how-grid">
                {o5ActionPlans.map((plan) => (
                  <section className="int-card" key={plan.id}>
                    <div className="int-toolbar" style={{ marginBottom: "8px" }}>
                      <strong style={{ fontSize: "15.5px" }}>{plan.acao}</strong>
                      <select
                        aria-label={`Status de ${plan.acao}`}
                        value={plan.status}
                        onChange={(e) => {
                          const nextStatus = e.target.value as "Não iniciado" | "Em andamento" | "Concluído";
                          setO5ActionPlans((prev) =>
                            prev.map((item) =>
                              item.id === plan.id
                                ? {
                                    ...item,
                                    status: nextStatus,
                                    progresso:
                                      nextStatus === "Concluído"
                                        ? "100%"
                                        : nextStatus === "Em andamento"
                                          ? "60%"
                                          : "0%",
                                  }
                                : item
                            )
                          );
                        }}
                        style={{ width: "auto", minHeight: "30px", height: "30px", fontSize: "12px", padding: "2px 24px 2px 8px" }}
                      >
                        <option value="Não iniciado">Não iniciado</option>
                        <option value="Em andamento">Em andamento</option>
                        <option value="Concluído">Concluído</option>
                      </select>
                    </div>
                    <p className="field-hint" style={{ marginBottom: "10px" }}>
                      {plan.tipo} · {plan.tema}
                    </p>
                    <dl className="privacy-dl" style={{ gridTemplateColumns: "110px 1fr", gap: "6px 10px" }}>
                      <dt>Responsável</dt>
                      <dd>{plan.responsavel}</dd>
                      <dt>Prazo</dt>
                      <dd>{plan.prazo}</dd>
                      <dt>Manifestações</dt>
                      <dd>
                        {plan.manifestacoes.length > 0
                          ? `${plan.manifestacoes.length} vinculada(s) (${plan.manifestacoes.join(", ")})`
                          : "Nenhuma vinculada"}
                      </dd>
                    </dl>
                    <div className="int-toolbar" style={{ marginTop: "12px", fontSize: "12.5px" }}>
                      <span>Progresso</span>
                      <b>{plan.progresso}</b>
                    </div>
                    <div className="int-progress-bar">
                      <div style={{ width: plan.progresso }} />
                    </div>
                  </section>
                ))}
              </div>

              <h3 style={{ marginTop: "8px" }}>Manifestações marcadas como “gerou melhoria”</h3>
              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>PROTOCOLO</th>
                      <th>TIPO</th>
                      <th>TEMA</th>
                      <th>DESCRIÇÃO</th>
                      <th>UNIDADE</th>
                      <th>PLANO DE AÇÃO</th>
                      <th>MARCADA EM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {o5MarkedItems.map((item) => (
                      <tr
                        key={item.prot}
                        className="clickable-row"
                        onClick={() => setScreen("O4")}
                      >
                        <td className="protocol-number">{item.prot}</td>
                        <td>
                          <span className={`int-badge ${item.tipo === "Estruturante" ? "blue" : ""}`}>
                            {item.tipo}
                          </span>
                        </td>
                        <td>{item.tema}</td>
                        <td>{item.descricao}</td>
                        <td>{item.unidade}</td>
                        <td>{item.plano}</td>
                        <td>{item.marcadaEm}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <TablePagination totalItems={o5MarkedItems.length} />
              </div>
            </div>
          )}

          {/* ================= R1 & R2: RESPOSTA DA ÁREA ================= */}
          {screen === "R1" && (
              <div className="int-page">
                <div className="int-page-head">
                  <div className="o4-header-left">
                    <button
                      type="button"
                      className="o4-back-btn"
                      title="Voltar para Minhas demandas"
                      aria-label="Voltar para Minhas demandas"
                      onClick={() => setScreen("R2")}
                    >
                      <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <div>
                      <div className="o4-title-row">
                        <h1 className="protocol-number">{r1SelectedProt}</h1>
                        <span className="int-badge green">
                          Link do e-mail · {r1AccessKind}
                        </span>
                      </div>
                      <p className="field-hint" style={{ margin: "2px 0 0" }}>
                        Acesso direto pelo link de encaminhamento · mesma tela para Interlocutor e Temporário
                      </p>
                    </div>
                  </div>
                  <div className="button-row" style={{ alignItems: "center" }}>
                    <select
                      aria-label="Perfil de acesso"
                      value={r1AccessKind}
                      onChange={(e) => setR1AccessKind(e.target.value as "Interlocutor" | "Temporário")}
                      style={{ height: "34px", minHeight: "34px", fontSize: "12.5px" }}
                    >
                      <option value="Interlocutor">Acesso: Interlocutor</option>
                      <option value="Temporário">Acesso: Temporário</option>
                    </select>
                    <select
                      aria-label="Estado da demanda"
                      value={r1DemandState}
                      onChange={(e) => {
                        setR1DemandState(e.target.value as "aberta" | "cancelada" | "vencida");
                        setR1Feedback(null);
                      }}
                      style={{ height: "34px", minHeight: "34px", fontSize: "12.5px" }}
                    >
                      <option value="aberta">Estado: Demanda aberta</option>
                      <option value="cancelada">Estado: Encaminhamento cancelado</option>
                      <option value="vencida">Estado: Acesso vencido</option>
                    </select>
                    {r1DemandState === "aberta" ? (
                      <span className="int-sem y">
                        <i /> Responder até 31/10/2026 · 1 dia útil
                      </span>
                    ) : (
                      <span className="int-sem r">
                        <i /> Demanda encerrada
                      </span>
                    )}
                  </div>
                </div>

                {r1Feedback && (
                  <div className="int-alert info" role="status">
                    <span>{r1Feedback}</span>
                  </div>
                )}

                {r1DemandState !== "aberta" ? (
                  <section className="int-card r1-closed-card" role="status">
                    <span className="material-symbols-outlined r1-closed-icon" aria-hidden="true">
                      {r1DemandState === "cancelada" ? "cancel" : "schedule"}
                    </span>
                    <h2 style={{ margin: 0 }}>Demanda encerrada</h2>
                    <p style={{ margin: 0, maxWidth: "520px", color: "#475569", fontSize: "14px" }}>
                      {r1DemandState === "cancelada"
                        ? "Este encaminhamento foi cancelado pela Ouvidoria (por encerramento, devolução ou conversão do protocolo). Não é mais possível enviar minuta ou anexos por este link."
                        : "O prazo de acesso deste link expirou. Caso ainda precise responder, solicite um novo encaminhamento à Ouvidoria."}
                    </p>
                    <div className="button-row" style={{ marginTop: "6px" }}>
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() => setScreen("R2")}
                      >
                        Ver minhas demandas
                      </button>
                    </div>
                  </section>
                ) : (
                  <div className="two-cols">
                    <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                      <section className="int-card">
                        <h3>Orientação da Ouvidoria</h3>
                        <p style={{ marginTop: "8px" }}>
                          Rafael, confirme se o pagamento da Carla foi localizado e se há vaga na turma
                          de novembro. Se não houver, informe o prazo de reembolso.
                        </p>
                        <p className="field-hint">Ana Paula Ribeiro · 24/10/2026</p>
                      </section>
                      <section className="int-card">
                        <h3>Relato</h3>
                        <p style={{ marginTop: "8px" }}>
                          Fiz a inscrição no curso presencial Empretec de Goiânia no dia 02/10, paguei o
                          boleto no mesmo dia e até agora não recebi a confirmação da vaga…
                        </p>
                      </section>
                      <section className="int-card">
                        <h3>Anexos liberados pela Ouvidoria</h3>
                        <div className="r1-shared-files">
                          <div className="r1-file-chip">
                            <span className="material-symbols-outlined">description</span>
                            <span>comprovante_pagamento.pdf</span>
                          </div>
                          <div className="r1-file-chip">
                            <span className="material-symbols-outlined">image</span>
                            <span>print_email_inscricao.png</span>
                          </div>
                        </div>
                        <p className="field-hint" style={{ marginTop: "8px" }}>
                          Você vê apenas o relato e os anexos liberados pela Ouvidoria (RN-27).
                        </p>
                      </section>
                    </div>

                    <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                      <div className="int-toolbar">
                        <h3 style={{ margin: 0 }}>Minuta de resposta</h3>
                        <span className="field-hint">Editor rico</span>
                      </div>

                      <RichTextEditor
                        resetKey={`${r1SelectedProt}-${r1DemandState}`}
                        value={r1MinutaHtml}
                        onChange={setR1MinutaHtml}
                        ariaLabel="Minuta de resposta"
                        minHeight={150}
                      />

                      <div className="r1-attach-box">
                        <div className="int-toolbar">
                          <strong style={{ fontSize: "13px" }}>
                            Anexos da resposta ({r1Attachments.length})
                          </strong>
                          <input
                            ref={r1FileInputRef}
                            type="file"
                            multiple
                            style={{ display: "none" }}
                            onChange={(e) => {
                              const files = Array.from(e.target.files ?? []);
                              if (files.length === 0) return;
                              setR1Attachments((prev) => [
                                ...prev,
                                ...files.map((f) => ({
                                  name: f.name,
                                  size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
                                })),
                              ]);
                              e.target.value = "";
                            }}
                          />
                          <button
                            type="button"
                            className="button secondary compact"
                            onClick={() => r1FileInputRef.current?.click()}
                          >
                            <span className="material-symbols-outlined" style={{ fontSize: "16px", marginRight: "4px" }}>
                              attach_file
                            </span>
                            Anexar
                          </button>
                        </div>
                        {r1Attachments.length > 0 && (
                          <div className="r1-attach-list">
                            {r1Attachments.map((file, idx) => (
                              <div className="r1-file-chip" key={`${file.name}-${idx}`}>
                                <span className="material-symbols-outlined">description</span>
                                <span>
                                  {file.name} <small className="field-hint">({file.size})</small>
                                </span>
                                <button
                                  type="button"
                                  className="r1-file-remove"
                                  aria-label={`Remover ${file.name}`}
                                  onClick={() =>
                                    setR1Attachments((prev) => prev.filter((_, i) => i !== idx))
                                  }
                                >
                                  ×
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="button-row" style={{ justifyContent: "flex-end", flexWrap: "wrap" }}>
                        <button
                          type="button"
                          className="button secondary compact"
                          onClick={() => setModal("r1NaoArea")}
                        >
                          Não é da minha área
                        </button>
                        <button
                          type="button"
                          className="button secondary compact"
                          onClick={() => setModal("r1Prorrog")}
                        >
                          Pedir prorrogação
                        </button>
                        <button
                          type="button"
                          className="button primary compact"
                          onClick={() =>
                            setR1Feedback(
                              `Minuta e ${r1Attachments.length} anexo(s) devolvidos à Ouvidoria no protocolo ${r1SelectedProt}.`
                            )
                          }
                        >
                          Devolver à Ouvidoria
                        </button>
                      </div>
                    </section>
                  </div>
                )}
              </div>
          )}

          {screen === "R2" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Minhas demandas</h1>
                  <p className="field-hint" style={{ marginTop: "4px" }}>
                    Demandas encaminhadas para sua área ou acessadas por link temporário.
                  </p>
                </div>
              </div>
              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>PRAZO</th>
                      <th>PROTOCOLO</th>
                      <th>ASSUNTO</th>
                      <th>ENCAMINHADA POR</th>
                      <th>SITUAÇÃO</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr
                      className="clickable-row"
                      onClick={() => {
                        setR1SelectedProt("2026-000123");
                        setR1DemandState("aberta");
                        setR1Feedback(null);
                        setScreen("R1");
                      }}
                    >
                      <td>
                        <span className="int-sem y">
                          <i /> 1 dia útil · 31/10
                        </span>
                      </td>
                      <td className="protocol-number">2026-000123</td>
                      <td>Confirmação de vaga Empretec</td>
                      <td>Ana Paula Ribeiro</td>
                      <td>
                        <span className="int-badge green">Rascunho salvo</span>
                      </td>
                    </tr>
                    <tr
                      className="clickable-row"
                      onClick={() => {
                        setR1SelectedProt("2026-000098");
                        setR1DemandState("aberta");
                        setR1Feedback(null);
                        setScreen("R1");
                      }}
                    >
                      <td>
                        <span className="int-sem r">
                          <i /> Vencida · 30/10
                        </span>
                      </td>
                      <td className="protocol-number">2026-000098</td>
                      <td>Reembolso de curso cancelado</td>
                      <td>Ana Paula Ribeiro</td>
                      <td>
                        <span className="int-badge red">Sem resposta</span>
                      </td>
                    </tr>
                    <tr
                      className="clickable-row"
                      onClick={() => {
                        setR1SelectedProt("2026-000115");
                        setR1DemandState("cancelada");
                        setR1Feedback(null);
                        setScreen("R1");
                      }}
                    >
                      <td>
                        <span className="field-hint">—</span>
                      </td>
                      <td className="protocol-number">2026-000115</td>
                      <td>Agendamento de consultoria financeira</td>
                      <td>Ana Paula Ribeiro</td>
                      <td>
                        <span className="int-badge">Demanda encerrada · cancelada</span>
                      </td>
                    </tr>
                    <tr
                      className="clickable-row"
                      onClick={() => {
                        setR1SelectedProt("2026-000109");
                        setR1DemandState("vencida");
                        setR1Feedback(null);
                        setScreen("R1");
                      }}
                    >
                      <td>
                        <span className="field-hint">—</span>
                      </td>
                      <td className="protocol-number">2026-000109</td>
                      <td>Solicitação de parecer técnico (acesso temporário)</td>
                      <td>Diego Martins</td>
                      <td>
                        <span className="int-badge">Demanda encerrada · acesso vencido</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
                <TablePagination />
              </div>
            </div>
          )}

          {/* ================= D1..D4: CANAL DE DENÚNCIAS INTERNO ================= */}
          {screen === "D1" && (() => {
            const d1Rows = [
              { prot: "2026-000141", mode: "nova" as const, view: "Novas", tone: "", sla: "Ainda não aberta", crit: "Nova · convertida", badge: "red", theme: "A classificar", unit: "Empresa 1/MG", date: "10/11/2026", resp: "Comissão padrão" },
              { prot: "2026-000140", mode: "normal" as const, view: "Em apuração", tone: "g", sla: "60 dias · 02/01/2027", crit: "Alta", badge: "red", theme: "Licitações e contratos", unit: "Empresa 1/BA", date: "03/11/2026", resp: "Helena Costa" },
              { prot: "2026-000102", mode: "critico" as const, view: "Críticas", tone: "y", sla: "9 dias · 12/11/2026", crit: "Crítica · dupla custódia", badge: "red", theme: "Conflito de interesse", unit: "Empresa 1 Nacional", date: "14/09/2026", resp: "Comissão Nacional" },
              { prot: "2026-000091", mode: "normal" as const, view: "Prazo vencendo", tone: "y", sla: "5 dias · 08/11/2026", crit: "Média", badge: "amber", theme: "Assédio moral", unit: "Empresa 1/MG", date: "02/09/2026", resp: "Helena Costa", target: "D4" },
              { prot: "2026-000079", mode: "normal" as const, view: "Em apuração", tone: "r", sla: "Vencido há 2 dias", crit: "Alta", badge: "red", theme: "Vantagem indevida", unit: "Empresa 1/MG", date: "18/08/2026", resp: "Otávio Brandão" },
            ];
            const filteredD1 = d1View === "Todas" ? d1Rows : d1Rows.filter((r) => r.view === d1View);
            return (
              <div className="int-page">
                <div className="int-page-head">
                  <div>
                    <h1 style={{ color: "var(--red)" }}>Caixa de denúncias</h1>
                  </div>
                </div>
                <div className="adm-underline-tabs">
                  {[
                    "Todas",
                    "Novas",
                    "Em apuração",
                    "Prazo vencendo",
                    "Críticas",
                    "Encerradas",
                  ].map((l) => {
                    const count =
                      l === "Todas"
                        ? d1Rows.length
                        : d1Rows.filter((r) => r.view === l).length;
                    return (
                      <button
                        key={l}
                        type="button"
                        className={d1View === l ? "active denuncias-tab" : "denuncias-tab"}
                        onClick={() => setD1View(l)}
                      >
                        {l} ({count})
                      </button>
                    );
                  })}
                </div>
                <div className="complaint-notice" style={{ marginTop: 0 }}>
                  <span>
                    Casos em que você tem conflito de interesse não aparecem nesta lista, na busca,
                    nos contadores nem nos relatórios (RN-33).
                  </span>
                </div>
                <div className="int-table-wrap">
                  <table className="int-table">
                    <thead>
                      <tr>
                        <th>PRAZO DE APURAÇÃO</th>
                        <th>PROTOCOLO</th>
                        <th>CRITICIDADE</th>
                        <th>TEMA</th>
                        <th>UNIDADE</th>
                        <th>RECEBIDA</th>
                        <th>RESPONSÁVEL</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredD1.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="field-hint">
                            Nenhum caso nesta visão no momento.
                          </td>
                        </tr>
                      ) : (
                        filteredD1.map((row) => (
                          <tr
                            key={row.prot}
                            className="clickable-row"
                            onClick={() => {
                              setD2ActionMsg(null);
                              if (row.target === "D4") {
                                setScreen("D4");
                              } else {
                                setD2CaseMode(row.mode);
                                setScreen("D2");
                              }
                            }}
                          >
                            <td>
                              <span className={`int-sem ${row.tone}`}>
                                <i /> {row.sla}
                              </span>
                            </td>
                            <td className="protocol-number">{row.prot}</td>
                            <td>
                              <span className={`int-badge ${row.badge}`}>{row.crit}</span>
                            </td>
                            <td>{row.theme}</td>
                            <td>{row.unit}</td>
                            <td>{row.date}</td>
                            <td>{row.resp}</td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                  <TablePagination />
                </div>
              </div>
            );
          })()}

          {screen === "D2" && (() => {
            const sendD2Message = () => {
              if (!d2NewMsg.trim()) return;
              setD2Chat((prev) => [
                ...prev,
                { from: "Comissão de Ética · agora", me: true, text: d2NewMsg.trim() },
              ]);
              setD2NewMsg("");
            };

            const evidences = [
              {
                name: "mensagens_whatsapp.pdf",
                meta: "Denunciante · 03/11",
                hash: "# 9f2c...a71e",
                custody: [
                  ["03/11 10:41", "Incluído", "hash registrado"],
                  ["03/11 11:02", "Visualizado", "Helena Costa"],
                  ["03/11 11:05", "Download", "Helena Costa (motivo: análise offline)"],
                  ["03/11 11:20", "Compartilhado", "Otávio Brandão"],
                ],
              },
              {
                name: "cotacoes_ago_set.xlsx",
                meta: "Helena Costa · 03/11",
                hash: "# 41bd...0c93",
                custody: [
                  ["03/11 11:12", "Incluído", "Helena Costa · hash registrado"],
                  ["03/11 11:25", "Visualizado", "Otávio Brandão"],
                ],
              },
              {
                name: "contrato_0912_2026.pdf",
                meta: "Helena Costa · 03/11",
                hash: "# e07a...5d28",
                custody: [
                  ["03/11 11:15", "Incluído", "Helena Costa · hash registrado"],
                ],
              },
            ];

            return (
              <div className="int-page d2-page">
                <div className="int-page-head">
                  <div className="o4-header-left">
                    <button
                      type="button"
                      className="o4-back-btn"
                      title="Voltar à caixa de denúncias"
                      aria-label="Voltar à caixa de denúncias"
                      onClick={() => setScreen("D1")}
                    >
                      <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <h1 className="protocol-number" style={{ color: "var(--red)" }}>
                      {d2CaseMode === "nova"
                        ? "2026-000141"
                        : d2CaseMode === "critico"
                          ? "2026-000102"
                          : "2026-000140"}
                    </h1>
                    {d2ActionMsg && (
                      <span className="int-badge green" role="status">
                        {d2ActionMsg}
                      </span>
                    )}
                  </div>
                  <div className="button-row" style={{ alignItems: "center" }}>
                    {d2CaseMode === "normal" && (
                      <button className="button red compact" onClick={() => setScreen("D3")}>
                        <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>
                          check_circle
                        </span>
                        Registrar resultado da apuração
                      </button>
                    )}
                    <select
                      className="d2-mode-select"
                      aria-label="Modo de visualização do caso"
                      value={d2CaseMode}
                      onChange={(e) => {
                        setD2ActionMsg(null);
                        setD2CaseMode(e.target.value as "normal" | "nova" | "critico");
                      }}
                    >
                      <option value="normal">Em apuração</option>
                      <option value="nova">Caso novo</option>
                      <option value="critico">Dupla custódia</option>
                    </select>
                  </div>
                </div>

                {d2CaseMode === "nova" && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    <section className="d2-immutable-banner">
                      <strong>Relato original · não pode ser editado (RN-08)</strong>
                      <p>
                        O analista da agência pediu R$ 500 por fora para aprovar minha participação no
                        programa de crédito orientado.
                      </p>
                      <small>
                        Convertida da Ouvidoria em 10/11/2026 · Comissão padrão · início automático
                        da análise desligado em A3.
                      </small>
                    </section>
                    <div className="button-row">
                      <button
                        type="button"
                        className="button red compact"
                        onClick={() => {
                          setD2CaseMode("normal");
                          setD2ActionMsg("Análise iniciada (recebida → em_analise).");
                        }}
                      >
                        Iniciar análise
                      </button>
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() => setModal("redistribuirDen")}
                      >
                        Redistribuir a outra Comissão
                      </button>
                    </div>
                  </div>
                )}

                {d2CaseMode === "critico" && !d2CustodyApproved && (
                  <section
                    className="int-card"
                    style={{
                      textAlign: "center",
                      padding: "32px 24px",
                      border: "2px dashed #e8bcc4",
                      background: "#fdf2f4",
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "12px",
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: "38px", color: "var(--red)" }}>
                      lock
                    </span>
                    <h2 style={{ margin: 0, color: "var(--red)" }}>
                      Conteúdo fechado (Dupla custódia · RN-35)
                    </h2>
                    <p style={{ maxWidth: "560px", margin: 0, fontSize: "14px" }}>
                      Este caso envolve nível <b>Diretoria</b>. Para abrir relato, evidências e
                      notas, solicite acesso com justificativa; outro membro da Comissão sem
                      conflito aprova e o acesso vale pelo tempo configurado na A5 (padrão 8 horas).
                    </p>
                    <button
                      type="button"
                      className="button red compact"
                      onClick={() => setModal("duplaCustodia")}
                    >
                      Pedir acesso
                    </button>
                    <span className="field-hint">
                      Último acesso: Otávio Brandão, 28/10/2026, 4 horas, aprovado por Helena Costa
                    </span>
                  </section>
                )}

                {(d2CaseMode === "normal" || (d2CaseMode === "critico" && d2CustodyApproved)) && (
                  <div className="d2-workspace-grid">
                    {/* Coluna principal: barra de subvisão + relato imutável + chat sigiloso */}
                    <div className="d2-workspace-main">
                      <div className="d2-event-divider">
                        <span>
                          <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>
                            schedule
                          </span>
                          03/11 10:41 · Análise iniciada (recebida → em_analise)
                        </span>
                        <div className="d2-subview-pills">
                          {[
                            ["c", "Comunicação"],
                            ["n", `Notas investigativas (${d2Notes.length})`],
                            ["h", "Histórico"],
                          ].map(([k, l]) => (
                            <button
                              key={k}
                              type="button"
                              className={d2Tab === k ? "active" : ""}
                              onClick={() => setD2Tab(k as "c" | "n" | "h")}
                            >
                              {l}
                            </button>
                          ))}
                        </div>
                      </div>

                      <section className="d2-immutable-banner">
                        <strong>Relato original · não pode ser editado (RN-08)</strong>
                        <p>
                          Desde agosto, as cotações para eventos da Empresa 1/BA chegam sempre com
                          as mesmas três empresas e a Alfa Eventos vence todas. Vi mensagens em que
                          o coordenador pede à Alfa para mandar as outras duas propostas com valores
                          maiores.
                        </p>
                        <small>Recebido em 03/11/2026 às 10:41</small>
                      </section>

                      {d2Tab === "c" && (
                        <>
                          <div className="d2-chat-stream">
                            {d2Chat.map((m, idx) => (
                              <div key={idx} className={`d2-chat-bubble ${m.me ? "me" : "them"}`}>
                                <div className="d2-chat-meta">
                                  <b>{m.me ? "Comissão de Ética" : "Denunciante anônimo"}</b>
                                  {m.me && <span className="d2-avatar-mini">CE</span>}
                                </div>
                                <p>{m.text}</p>
                                <span className="d2-chat-time">
                                  {m.from.split("·")[1]?.trim() || "agora"}
                                </span>
                              </div>
                            ))}
                            <div className="d2-p5-hint">
                              <span className="material-symbols-outlined" style={{ fontSize: "15px" }}>
                                visibility
                              </span>
                              O denunciante poderá ler via protocolo P5
                            </div>
                          </div>

                          <div className="d2-chat-composer">
                            <div className="d2-chat-composer-box">
                              <textarea
                                rows={2}
                                value={d2NewMsg}
                                onChange={(e) => setD2NewMsg(e.target.value)}
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" && !e.shiftKey) {
                                    e.preventDefault();
                                    sendD2Message();
                                  }
                                }}
                                placeholder="Escreva uma mensagem sigilosa ao denunciante (lida pelo protocolo em P5)..."
                              />
                              <div className="d2-chat-composer-foot">
                                <span className="field-hint">
                                  Pressione Enter para enviar ou Shift + Enter para quebrar linha
                                </span>
                                <button
                                  type="button"
                                  className="button primary compact"
                                  onClick={sendD2Message}
                                >
                                  <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>
                                    send
                                  </span>
                                  Enviar mensagem
                                </button>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {d2Tab === "n" && (
                        <>
                          <div className="d2-chat-stream">
                            <div className="d2-notes-lock-banner">
                              <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>
                                lock
                              </span>
                              <span>
                                Visível só à Comissão de Ética e investigadores designados. Fora do
                                fluxo geral (RN-27).
                              </span>
                            </div>

                            <div className="d2-notes-list">
                              {d2Notes.map((note, idx) => (
                                <div key={idx} className="d2-note-entry">
                                  <div className="d2-note-bubble">
                                    <strong>{note.author}</strong>
                                    <p>{note.text}</p>
                                  </div>
                                  <div className="d2-note-meta">
                                    <span>{note.time}</span>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>

                          <div className="d2-notes-composer-wrap">
                            <strong className="d2-notes-composer-title">
                              Nova nota investigativa
                            </strong>
                            <div className="d2-notes-composer-box">
                              <textarea
                                rows={2}
                                value={d2NewNote}
                                onChange={(e) => setD2NewNote(e.target.value)}
                                placeholder="Escreva uma nota investigativa..."
                              />
                              <div className="d2-notes-composer-foot">
                                <span>Registro interno auditável</span>
                                <button
                                  type="button"
                                  className="button red compact"
                                  onClick={() => {
                                    if (!d2NewNote.trim()) return;
                                    setD2Notes((prev) => [
                                      ...prev,
                                      {
                                        author: "Helena Costa",
                                        time: "agora",
                                        text: d2NewNote.trim(),
                                      },
                                    ]);
                                    setD2NewNote("");
                                  }}
                                >
                                  Salvar nota
                                </button>
                              </div>
                            </div>
                          </div>
                        </>
                      )}

                      {d2Tab === "h" && (
                        <div className="d2-chat-stream">
                          <ul className="int-events-list">
                            <li>
                              <span className="when">03/11 16:52</span>
                              <div>
                                <b>Mensagem do denunciante</b>
                              </div>
                            </li>
                            <li>
                              <span className="when">03/11 14:10</span>
                              <div>
                                <b>Mensagem enviada ao denunciante</b> · Helena Costa
                              </div>
                            </li>
                            <li>
                              <span className="when">03/11 11:30</span>
                              <div>
                                <b>Nota investigativa incluída</b> · Helena Costa
                              </div>
                            </li>
                            <li>
                              <span className="when">03/11 11:02</span>
                              <div>
                                <b>Análise iniciada na primeira abertura</b> · Helena Costa · MFA
                                confirmado (<code>recebida → em_analise</code>)
                              </div>
                            </li>
                            <li>
                              <span className="when">03/11 10:45</span>
                              <div>
                                <b>Distribuída</b> · Comissão de Ética Nacional, pelo fluxograma
                              </div>
                            </li>
                            <li>
                              <span className="when">03/11 10:41</span>
                              <div>
                                <b>Recebida pelo portal</b> · Anônima · sem IP nem metadados
                              </div>
                            </li>
                          </ul>
                        </div>
                      )}
                    </div>

                    {/* Painel lateral direito: classificação, nota de risco, decisão, envolvidos, ações e evidências */}
                    <aside className="d2-workspace-aside">
                      {(() => {
                        const riskMatrix: Record<string, Record<string, number>> = {
                          Baixa: { Leve: 18, Moderado: 32, Grave: 48, Crítico: 62 },
                          Média: { Leve: 30, Moderado: 46, Grave: 64, Crítico: 82 },
                          Alta: { Leve: 44, Moderado: 62, Grave: 78, Crítico: 94 },
                        };
                        const riskScore = riskMatrix[d2RiskProb]?.[d2RiskImpact] ?? 78;
                        const riskInfo =
                          riskScore >= 85
                            ? { label: "Risco crítico", priority: "Crítica", color: "#8a1f2b" }
                            : riskScore >= 65
                              ? { label: "Risco alto", priority: "Alta", color: "#dc4c46" }
                              : riskScore >= 40
                                ? { label: "Risco moderado", priority: "Média", color: "#d97706" }
                                : { label: "Risco baixo", priority: "Baixa", color: "#15803d" };
                        const radius = 24;
                        const circumference = 2 * Math.PI * radius;
                        const dashOffset = circumference * (1 - riskScore / 100);

                        return (
                          <>
                            <section className="d2-aside-section">
                              <span className="d2-aside-label">CLASSIFICAÇÃO E PRIORIDADE</span>
                              <dl className="d2-class-dl">
                                <div>
                                  <dt>Tema</dt>
                                  <dd>Licitações, contratos e parcerias</dd>
                                </div>
                                <div>
                                  <dt>Matriz da Empresa 1</dt>
                                  <dd>Grave · Lei 12.846/2013</dd>
                                </div>
                                <div>
                                  <dt>Prioridade</dt>
                                  <dd style={{ color: riskInfo.color }}>{riskInfo.priority}</dd>
                                </div>
                                <div>
                                  <dt>Distribuição</dt>
                                  <dd>Comissão de Ética Nacional · denunciado nível coordenação</dd>
                                </div>
                              </dl>
                            </section>

                            <section className="d2-aside-section">
                              <span className="d2-aside-label">
                                NOTA DE RISCO (MATRIZ DA EMPRESA 1)
                              </span>
                              <div className="d2-risk-selects">
                                <label>
                                  Probabilidade
                                  <select
                                    value={d2RiskProb}
                                    onChange={(e) =>
                                      setD2RiskProb(e.target.value as "Baixa" | "Média" | "Alta")
                                    }
                                  >
                                    <option value="Baixa">Baixa</option>
                                    <option value="Média">Média</option>
                                    <option value="Alta">Alta</option>
                                  </select>
                                </label>
                                <label>
                                  Impacto
                                  <select
                                    value={d2RiskImpact}
                                    onChange={(e) =>
                                      setD2RiskImpact(
                                        e.target.value as
                                          | "Leve"
                                          | "Moderado"
                                          | "Grave"
                                          | "Crítico",
                                      )
                                    }
                                  >
                                    <option value="Leve">Leve</option>
                                    <option value="Moderado">Moderado</option>
                                    <option value="Grave">Grave</option>
                                    <option value="Crítico">Crítico</option>
                                  </select>
                                </label>
                              </div>

                              <div className="d2-risk-summary">
                                <div
                                  className="d2-risk-ring"
                                  aria-label={`Nota de risco ${riskScore} de 100`}
                                >
                                  <svg width="60" height="60" viewBox="0 0 60 60">
                                    <circle
                                      cx="30"
                                      cy="30"
                                      r={radius}
                                      fill="none"
                                      stroke="#e2e8f0"
                                      strokeWidth="5"
                                    />
                                    <circle
                                      cx="30"
                                      cy="30"
                                      r={radius}
                                      fill="none"
                                      stroke={riskInfo.color}
                                      strokeWidth="5"
                                      strokeLinecap="round"
                                      strokeDasharray={circumference}
                                      strokeDashoffset={dashOffset}
                                      transform="rotate(-90 30 30)"
                                    />
                                  </svg>
                                  <strong>{riskScore}</strong>
                                </div>
                                <div className="d2-risk-info">
                                  <strong style={{ color: riskInfo.color }}>{riskInfo.label}</strong>
                                  <p>
                                    Indícios de direcionamento em 4 cotações, com documento e valor
                                    citados.
                                  </p>
                                  <small>Preenchida por Helena Costa em 03/11/2026 11:40</small>
                                </div>
                              </div>
                            </section>

                            <section className="d2-aside-section">
                              <span className="d2-aside-label">DECISÃO DA ANÁLISE</span>
                              <div className="d2-action-stack">
                                <button
                                  type="button"
                                  className="button red full compact d2-gov-btn"
                                  onClick={() => {
                                    setD2ActionMsg("Apuração confirmada (em_apuracao).");
                                    setD2DecisionNote(
                                      "Decidido em 03/11/2026 por Helena Costa: apuração aberta.",
                                    );
                                  }}
                                >
                                  <span className="material-symbols-outlined">play_circle</span>
                                  Abrir apuração
                                </button>
                                <button
                                  type="button"
                                  className="button secondary full compact d2-gov-btn"
                                  onClick={() => setModal("arquivarDen")}
                                >
                                  <span className="material-symbols-outlined">archive</span>
                                  Arquivar por falta de elementos
                                </button>
                                <button
                                  type="button"
                                  className="button secondary full compact d2-gov-btn"
                                  title="Reclassificar para o fluxo da Ouvidoria (RN-07)"
                                  onClick={() => {
                                    setRole("operador");
                                    setScreen("O1");
                                  }}
                                >
                                  <span className="material-symbols-outlined">alt_route</span>
                                  Reclassificar como Ouvidoria
                                </button>
                              </div>
                              <p className="d2-decision-note">{d2DecisionNote}</p>
                            </section>

                            <section className="d2-aside-section">
                              <span className="d2-aside-label">
                                <span
                                  className="material-symbols-outlined"
                                  style={{ fontSize: "15px" }}
                                >
                                  group
                                </span>
                                PESSOAS ENVOLVIDAS
                                <span className="int-badge">2</span>
                              </span>
                              <div className="d2-people-list">
                                <div className="d2-person-item">
                                  <div>
                                    <b>Marcos A. Ferreira</b>
                                    <span>Gerência · Empresa 1/BA</span>
                                  </div>
                                  <span className="int-badge red">Vinculado · bloqueado</span>
                                </div>
                                <div className="d2-person-item">
                                  <div>
                                    <b>Alfa Eventos Ltda.</b>
                                    <span>Terceiro · Fornecedor</span>
                                  </div>
                                  {d2LinkedThirdParty ? (
                                    <span className="int-badge red">Vinculado (RN-33)</span>
                                  ) : (
                                    <button
                                      type="button"
                                      className="button secondary compact"
                                      onClick={() => setD2LinkedThirdParty(true)}
                                    >
                                      Vincular a usuário
                                    </button>
                                  )}
                                </div>
                              </div>
                            </section>
                          </>
                        );
                      })()}

                      <section className="d2-aside-section">
                        <span className="d2-aside-label">AÇÕES DE GOVERNANÇA</span>
                        <div className="d2-action-stack">
                          <button
                            type="button"
                            className="button secondary full compact d2-gov-btn"
                            onClick={() => setModal("designarInv")}
                          >
                            <span className="material-symbols-outlined">person_add</span>
                            Designar investigador (RN-54)
                          </button>
                          <button
                            type="button"
                            className="button secondary full compact d2-gov-btn"
                            onClick={() => setModal("redistribuirDen")}
                          >
                            <span className="material-symbols-outlined">swap_horiz</span>
                            Redistribuir (RN-52)
                          </button>
                          <button
                            type="button"
                            className="button secondary full compact d2-gov-btn"
                            disabled
                            title="Disponível apenas em denúncia identificada (RN-37)"
                          >
                            <span className="material-symbols-outlined" style={{ color: "#d97706" }}>
                              key
                            </span>
                            Pedir revelação de identidade
                          </button>
                          <button
                            type="button"
                            className="button secondary full compact d2-gov-btn d2-gov-btn-split"
                            onClick={() => setScreen("D4")}
                          >
                            <span style={{ display: "inline-flex", alignItems: "center", gap: "8px" }}>
                              <span className="material-symbols-outlined">article</span>
                              Exemplo identificada (D4)
                            </span>
                            <span className="material-symbols-outlined" style={{ fontSize: "16px", color: "#94a3b8" }}>
                              open_in_new
                            </span>
                          </button>
                        </div>
                      </section>

                      <section className="d2-aside-section">
                        <button
                          type="button"
                          className="d2-custody-toggle"
                          onClick={() => setD2CustodyOpen((prev) => !prev)}
                        >
                          <span className="d2-aside-label" style={{ margin: 0 }}>
                            <span className="material-symbols-outlined" style={{ fontSize: "15px" }}>
                              history_edu
                            </span>
                            EVIDÊNCIAS E CUSTÓDIA
                            <span className="int-badge">{evidences.length}</span>
                          </span>
                          <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                            {d2CustodyOpen ? "expand_less" : "expand_more"}
                          </span>
                        </button>
                        {d2CustodyOpen && (
                          <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "8px" }}>
                            <span className="field-hint">
                              Clique em um arquivo para auditar a cadeia de custódia (RN-36):
                            </span>
                            {evidences.map((ev) => {
                              const isOpen = d2SelectedEvidence === ev.name;
                              return (
                                <div
                                  key={ev.name}
                                  className={`d2-evidence-card ${isOpen ? "open" : ""}`}
                                >
                                  <button
                                    type="button"
                                    className="d2-evidence-head"
                                    onClick={() =>
                                      setD2SelectedEvidence(isOpen ? "" : ev.name)
                                    }
                                  >
                                    <span className="d2-evidence-icon">
                                      <span className="material-symbols-outlined">description</span>
                                    </span>
                                    <span className="d2-evidence-meta">
                                      <b>{ev.name}</b>
                                      <small>{ev.meta}</small>
                                      <code>{ev.hash}</code>
                                    </span>
                                    <span className="material-symbols-outlined" style={{ fontSize: "18px", color: "#64748b" }}>
                                      {isOpen ? "expand_less" : "expand_more"}
                                    </span>
                                  </button>
                                  {isOpen && (
                                    <div className="d2-custody-body">
                                      <strong>Cadeia de Custódia · {ev.name} (RN-36)</strong>
                                      <ul>
                                        {ev.custody.map(([when, action, who], idx) => (
                                          <li key={idx}>
                                            <small>{when}</small>
                                            <span>
                                              <b>{action}</b> · {who}
                                            </span>
                                          </li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </section>
                    </aside>
                  </div>
                )}
              </div>
            );
          })()}

          {screen === "D3" && (
            <div className="int-page d3-page">
              <div className="d3-gform-wrap">
                <section className="int-card d3-gform-header-card">
                  <div className="d3-gform-header-top">
                    <button
                      type="button"
                      className="o4-back-btn"
                      title="Voltar ao caso"
                      aria-label="Voltar ao caso"
                      onClick={() => setScreen("D2")}
                    >
                      <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <div>
                      <h1 style={{ color: "var(--red)" }}>Resultado da apuração · 2026-000140</h1>
                      <p className="d3-gform-subtitle">
                        Registre a conclusão, as providências adotadas, eventuais penalidades e os textos de encerramento.
                      </p>
                    </div>
                  </div>
                  <div className="d3-gform-required-note">* Indica pergunta obrigatória</div>
                </section>

                <div className="d3-stack">
                <section className="int-card d3-section-card">
                  <div className="d3-card-head">
                    <h3>Conclusão e providências <span className="d3-required-star">*</span></h3>
                  </div>
                  <div className="d3-conclusion-pills" role="radiogroup" aria-label="Conclusão">
                    {["Procedente", "Parcialmente procedente", "Improcedente"].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        role="radio"
                        aria-checked={d3Conclusion === opt}
                        className={d3Conclusion === opt ? "selected" : ""}
                        onClick={() => setD3Conclusion(opt)}
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                  <label className="d3-field-label">
                    Providências
                    <textarea
                      rows={2}
                      defaultValue="Anulação da cotação de setembro e nova contratação por pregão. Revisão do processo de cotação de eventos na Empresa 1/BA."
                    />
                  </label>
                </section>

                <section className="int-card d3-section-card">
                  <div className="d3-card-head">
                    <div className="d3-card-head-left">
                      <h3>Penalidades aplicadas (RN-39)</h3>
                      <span className="int-badge">{d3Penalties.length} registradas</span>
                    </div>
                    <button
                      type="button"
                      className="button secondary compact"
                      disabled={d3AddingPenalty}
                      onClick={() => setD3AddingPenalty(true)}
                    >
                      + Penalidade
                    </button>
                  </div>
                  <div className="int-table-wrap d3-table-wrap">
                    <table className="int-table d3-table">
                      <thead>
                        <tr>
                          <th>AUTOR DO FATO</th>
                          <th>TIPO</th>
                          <th>DATA</th>
                          <th>DOCUMENTO</th>
                        </tr>
                      </thead>
                      <tbody>
                        {d3Penalties.map((p, i) => (
                          <tr key={i}>
                            <td>{p.author}</td>
                            <td>{p.type}</td>
                            <td>{p.date}</td>
                            <td style={{ fontFamily: "monospace", fontSize: "12px" }}>{p.doc}</td>
                          </tr>
                        ))}
                        {d3AddingPenalty && (
                          <tr
                            className="d3-inline-add-row"
                            onKeyDown={(e) => {
                              if (e.key === "Escape") {
                                setD3AddingPenalty(false);
                                setD3NewAuthor("");
                                setD3NewType("");
                                setD3NewDoc("");
                              } else if (e.key === "Enter") {
                                e.preventDefault();
                                if (!d3NewAuthor.trim() || !d3NewType.trim()) return;
                                setD3Penalties((prev) => [
                                  ...prev,
                                  {
                                    author: d3NewAuthor.trim(),
                                    type: d3NewType.trim(),
                                    date: "24/11/2026",
                                    doc: d3NewDoc.trim() || "Registro CEN",
                                  },
                                ]);
                                setD3NewAuthor("");
                                setD3NewType("");
                                setD3NewDoc("");
                                setD3AddingPenalty(false);
                              }
                            }}
                          >
                            <td>
                              <input
                                autoFocus
                                placeholder="Autor do fato"
                                value={d3NewAuthor}
                                onChange={(e) => setD3NewAuthor(e.target.value)}
                              />
                            </td>
                            <td>
                              <input
                                placeholder="Penalidade"
                                value={d3NewType}
                                onChange={(e) => setD3NewType(e.target.value)}
                              />
                            </td>
                            <td className="d3-inline-date">24/11/2026</td>
                            <td>
                              <div className="d3-inline-doc-cell">
                                <input
                                  placeholder="Documento"
                                  value={d3NewDoc}
                                  onChange={(e) => setD3NewDoc(e.target.value)}
                                />
                                <button
                                  type="button"
                                  className="button primary compact"
                                  disabled={!d3NewAuthor.trim() || !d3NewType.trim()}
                                  onClick={() => {
                                    if (!d3NewAuthor.trim() || !d3NewType.trim()) return;
                                    setD3Penalties((prev) => [
                                      ...prev,
                                      {
                                        author: d3NewAuthor.trim(),
                                        type: d3NewType.trim(),
                                        date: "24/11/2026",
                                        doc: d3NewDoc.trim() || "Registro CEN",
                                      },
                                    ]);
                                    setD3NewAuthor("");
                                    setD3NewType("");
                                    setD3NewDoc("");
                                    setD3AddingPenalty(false);
                                  }}
                                >
                                  Salvar
                                </button>
                                <button
                                  type="button"
                                  className="button secondary compact"
                                  onClick={() => {
                                    setD3AddingPenalty(false);
                                    setD3NewAuthor("");
                                    setD3NewType("");
                                    setD3NewDoc("");
                                  }}
                                >
                                  Cancelar
                                </button>
                              </div>
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </section>

                <section className="int-card d3-section-card">
                  <h3>Textos de encerramento (RN-39)</h3>
                  <div className="d3-texts-grid">
                    <label className="d3-text-panel">
                      <span className="d3-text-panel-head">
                        <strong>Feedback ao denunciante</strong>
                        <small>Texto público · lido pelo protocolo em P5</small>
                      </span>
                      <textarea
                        rows={3}
                        defaultValue="Sua denúncia foi apurada e considerada parcialmente procedente. Foram adotadas medidas administrativas e o processo de contratação foi revisto."
                      />
                    </label>
                    <label className="d3-text-panel d3-text-panel-internal">
                      <span className="d3-text-panel-head">
                        <strong>Texto interno</strong>
                        <small>Visível só para a Comissão</small>
                      </span>
                      <textarea
                        rows={3}
                        defaultValue="Ficou comprovado o direcionamento nas cotações de agosto e setembro. Não houve prova de vantagem financeira pessoal, o que levou à conclusão parcial."
                      />
                    </label>
                  </div>
                </section>
              </div>
              </div>

              <div className="d3-footer-bar">
                <div className="d3-footer-status">
                  {d3DraftMsg ? (
                    <span className="int-badge green" role="status">
                      {d3DraftMsg}
                    </span>
                  ) : (
                    <span className="field-hint">
                      Alterações pendentes de encerramento · protocolo 2026-000140
                    </span>
                  )}
                </div>
                <div className="d3-footer-buttons">
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() =>
                      setD3DraftMsg("Rascunho salvo com sucesso · protocolo 2026-000140.")
                    }
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: "17px" }}>
                      save
                    </span>
                    Salvar rascunho
                  </button>
                  <button
                    type="button"
                    className="button red"
                    onClick={() => {
                      setD3DraftMsg(null);
                      setScreen("D1");
                    }}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: "17px" }}>
                      check_circle
                    </span>
                    Registrar resultado e encerrar
                  </button>
                </div>
              </div>
            </div>
          )}

          {screen === "D4" &&
            (() => {
              const pendingReq = d4Requests.find((r) => r.status === "Aguardando resposta");
              const isFormLocked = Boolean(pendingReq) && !d4Unlocked;
              const deadlineMap: Record<string, string> = {
                "5 dias": "02/12/2026",
                "7 dias": "04/12/2026",
                "15 dias": "12/12/2026",
              };
              const computedDeadlineDate = deadlineMap[d4Deadline] ?? "04/12/2026";
              const canSubmit = !isFormLocked && d4Justification.trim().length > 0;

              return (
                <div className="int-page d4-page">
                  <div className="int-page-head d4-page-head">
                    <div className="o4-header-left">
                      <button
                        type="button"
                        className="o4-back-btn"
                        title="Voltar ao caso"
                        aria-label="Voltar ao caso"
                        onClick={() => setScreen("D2")}
                      >
                        <span className="material-symbols-outlined">arrow_back</span>
                      </button>
                      <h1 style={{ color: "var(--red)" }}>
                        Revelação de identidade · 2026-000091
                      </h1>
                    </div>
                    <span className="d4-protected-pill">
                      <span className="material-symbols-outlined">lock</span>
                      Identidade protegida · RN-37
                    </span>
                  </div>

                  <div className="d4-layout">
                    <div className="d4-main-col">
                      {/* Card 1: Identificação do denunciante */}
                      <section className="int-card d4-identity-card">
                        <div className="d4-identity-body">
                          <div className="d4-card-title-row">
                            <h3 className="d4-card-title-icon">
                              <span className="material-symbols-outlined">person</span>
                              Identificação do denunciante
                            </h3>
                            <span className="d4-secrecy-tag">SIGILO ATIVO</span>
                          </div>
                          <div className="d4-masked-grid">
                            <div className="d4-masked-box">
                              <span>NOME</span>
                              <strong>••••••••• ••••••</strong>
                            </div>
                            <div className="d4-masked-box">
                              <span>CPF</span>
                              <strong>•••.•••.•••-••</strong>
                            </div>
                            <div className="d4-masked-box">
                              <span>E-MAIL</span>
                              <strong>•••••@•••••</strong>
                            </div>
                            <div className="d4-masked-box">
                              <span>TELEFONE</span>
                              <strong>(••) •••••-••••</strong>
                            </div>
                          </div>
                        </div>
                        <div className="d4-identity-foot">
                          <span className="material-symbols-outlined">info</span>
                          <span>
                            Os dados continuam mascarados até o denunciante concordar na P5 (RN-37).
                          </span>
                        </div>
                      </section>

                      {/* Card 2: Novo pedido de revelação (RN-37) */}
                      <section className="int-card d4-form-card">
                        <h3>Novo pedido de revelação (RN-37)</h3>

                        {isFormLocked && pendingReq && (
                          <div className="d4-duplicate-alert" role="alert">
                            <span className="material-symbols-outlined d4-alert-icon">warning</span>
                            <div className="d4-alert-text">
                              <strong>
                                Já existe um pedido aguardando resposta (enviado em {pendingReq.date}
                                {pendingReq.author ? ` por ${pendingReq.author}` : ""}
                                {pendingReq.deadlineDate
                                  ? `, prazo até ${pendingReq.deadlineDate}`
                                  : ""}
                                ).
                              </strong>
                              <span>
                                O formulário está bloqueado para evitar solicitações duplicadas.
                              </span>
                            </div>
                            <button
                              type="button"
                              className="d4-unlock-btn"
                              onClick={() => setD4Unlocked(true)}
                            >
                              Enviar novo pedido mesmo assim
                            </button>
                          </div>
                        )}

                        <div className={`d4-field-group${isFormLocked ? " is-locked" : ""}`}>
                          <div className="d4-label-row">
                            <label htmlFor="d4-justification">
                              Justificativa <span className="req-star">*</span>
                            </label>
                            <span className="d4-char-count">
                              {d4Justification.length} / 1000
                            </span>
                          </div>
                          <textarea
                            id="d4-justification"
                            rows={4}
                            maxLength={1000}
                            disabled={isFormLocked}
                            value={d4Justification}
                            onChange={(e) => setD4Justification(e.target.value)}
                            placeholder="Por que a apuração precisa conhecer a identidade do denunciante"
                          />
                        </div>

                        <div className={`d4-field-group${isFormLocked ? " is-locked" : ""}`}>
                          <label htmlFor="d4-deadline">Prazo para resposta</label>
                          <div className="d4-deadline-row">
                            <select
                              id="d4-deadline"
                              disabled={isFormLocked}
                              value={d4Deadline}
                              onChange={(e) => setD4Deadline(e.target.value)}
                            >
                              <option value="5 dias">5 dias</option>
                              <option value="7 dias">7 dias</option>
                              <option value="15 dias">15 dias</option>
                            </select>
                            <div className="d4-deadline-pill">
                              <span className="material-symbols-outlined">calendar_today</span>
                              <span>
                                Prazo limite: <strong>{computedDeadlineDate}</strong>
                              </span>
                            </div>
                          </div>
                          <p className="d4-deadline-hint">
                            Só em denúncia identificada durante a apuração. Sem resposta no prazo,
                            conta como recusa.
                          </p>
                        </div>

                        <div className="d4-form-foot">
                          <span className="d4-form-foot-hint">
                            {isFormLocked
                              ? "Desbloqueie o aviso acima para habilitar o envio."
                              : d4Justification.trim()
                                ? "Pronto para enviar a solicitação ao denunciante via protocolo P5."
                                : "Preencha a justificativa obrigatória para habilitar o envio."}
                          </span>
                          <button
                            type="button"
                            className={`button d4-send-btn ${canSubmit ? "red" : "d4-send-disabled"}`}
                            disabled={!canSubmit}
                            onClick={() => {
                              if (!canSubmit) return;
                              setD4Requests((prev) => [
                                {
                                  status: "Aguardando resposta",
                                  date: "27/11/2026",
                                  author: userName,
                                  deadlineDate: computedDeadlineDate,
                                  note: d4Justification.trim(),
                                },
                                ...prev,
                              ]);
                              setD4Justification("");
                              setD4Unlocked(false);
                            }}
                          >
                            <span className="material-symbols-outlined">send</span>
                            Enviar pedido ao denunciante
                          </button>
                        </div>
                      </section>
                    </div>

                    {/* Lateral direita: Histórico de pedidos */}
                    <aside className="int-card d4-history-card">
                      <div className="d4-card-title-row">
                        <h3>Histórico de pedidos</h3>
                        <span className="d4-history-count">
                          {d4Requests.length}{" "}
                          {d4Requests.length === 1 ? "registro" : "registros"}
                        </span>
                      </div>
                      <ul className="d4-timeline">
                        {d4Requests.map((req, idx) => {
                          const isWaiting = req.status === "Aguardando resposta";
                          return (
                            <li key={idx} className="d4-timeline-item">
                              <span
                                className={`d4-timeline-dot ${isWaiting ? "waiting" : "refused"}`}
                                aria-hidden="true"
                              />
                              <div className="d4-timeline-content">
                                <div className="d4-timeline-top">
                                  <span
                                    className={`d4-status-pill ${isWaiting ? "waiting" : "refused"}`}
                                  >
                                    <span className="d4-status-mini-dot" aria-hidden="true" />
                                    {req.status}
                                  </span>
                                  <time className="d4-timeline-date">{req.date}</time>
                                </div>
                                <p className="d4-timeline-desc">
                                  {req.author ? (
                                    <>
                                      Pedido de <strong>{req.author}</strong>
                                      {req.deadlineDate && (
                                        <>
                                          {" "}
                                          · prazo <strong>{req.deadlineDate}</strong>
                                        </>
                                      )}
                                    </>
                                  ) : (
                                    req.note
                                  )}
                                </p>
                                {req.author && req.note && (
                                  <p className="d4-timeline-note">{req.note}</p>
                                )}
                              </div>
                            </li>
                          );
                        })}
                      </ul>
                    </aside>
                  </div>
                </div>
              );
            })()}

          {/* ================= F1: DASHBOARDS ================= */}
          {screen === "F1" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Dashboards</h1>
                </div>
                <div className="button-row">
                  <button className="button secondary compact" onClick={() => setScreen("F2")}>
                    Relatórios
                  </button>
                  <button className="button primary compact" onClick={() => setScreen("F3")}>
                    Exportar
                  </button>
                </div>
              </div>

              <div className="int-kpi-grid">
                <div className="int-card int-kpi">
                  <span>Recebidas</span>
                  <b>2.788</b>
                  <small>+6% sobre setembro</small>
                </div>
                <div className="int-card int-kpi">
                  <span>Tempo médio de resposta</span>
                  <b>8,4 dias úteis</b>
                  <small style={{ color: "var(--green)" }}>−0,9 dia</small>
                </div>
                <div className="int-card int-kpi">
                  <span>Resolutividade</span>
                  <b>81%</b>
                </div>
                <div className="int-card int-kpi">
                  <span>Vencidas</span>
                  <b style={{ color: "#dc2626" }}>37</b>
                  <a onClick={() => setScreen("O2")}>Ver lista</a>
                </div>
                <div className="int-card int-kpi">
                  <span>NPS</span>
                  <b>62</b>
                  <small>1.904 respostas</small>
                </div>
              </div>

              <div className="two-cols">
                <section className="int-card">
                  <h3>Por natureza</h3>
                  <div className="int-bars" style={{ marginTop: "12px" }}>
                    {[
                      ["Reclamação", 1284, "100%"],
                      ["Solicitação", 812, "63%"],
                      ["Elogio", 455, "35%"],
                      ["Sugestão", 196, "15%"],
                      ["Consulta ao Código de Ética", 41, "4%"],
                    ].map(([label, val, w]) => (
                      <div className="int-bar-row" key={label}>
                        <span>{label}</span>
                        <div className="int-progress-bar">
                          <div style={{ width: String(w) }} />
                        </div>
                        <b>{val}</b>
                      </div>
                    ))}
                  </div>
                </section>
                <section className="int-card">
                  <h3>Por canal</h3>
                  <div className="int-bars" style={{ marginTop: "12px" }}>
                    {[
                      ["Portal", 1402, "100%"],
                      ["WhatsApp", 688, "49%"],
                      ["E-mail", 401, "29%"],
                      ["Telefone 0800", 236, "17%"],
                      ["Presencial", 61, "5%"],
                    ].map(([label, val, w]) => (
                      <div className="int-bar-row" key={label}>
                        <span>{label}</span>
                        <div className="int-progress-bar">
                          <div style={{ width: String(w) }} />
                        </div>
                        <b>{val}</b>
                      </div>
                    ))}
                  </div>
                </section>
              </div>

              {role === "etica" && (
                <section className="int-card" style={{ borderColor: "#e8bcc4" }}>
                  <div className="int-toolbar">
                    <h3 style={{ color: "var(--red)", margin: 0 }}>
                      Painel de denúncias (Comissão de Ética)
                    </h3>
                    <button type="button" className="button red compact" onClick={() => setScreen("D1")}>
                      Ir para caixa de denúncias
                    </button>
                  </div>
                  <div className="int-kpi-grid" style={{ marginTop: "12px" }}>
                    <div className="int-card int-kpi">
                      <span>Recebidas</span>
                      <b>14</b>
                    </div>
                    <div className="int-card int-kpi">
                      <span>Em apuração</span>
                      <b>9</b>
                    </div>
                    <div className="int-card int-kpi">
                      <span>Prazo vencendo</span>
                      <b style={{ color: "#d97706" }}>2</b>
                    </div>
                    <div className="int-card int-kpi">
                      <span>Críticas / Retaliação</span>
                      <b style={{ color: "var(--red)" }}>3</b>
                    </div>
                  </div>
                </section>
              )}
            </div>
          )}

          {/* ================= F2: RELATÓRIOS ================= */}
          {screen === "F2" && (
            <div className="int-page">
              <div className="int-page-head">
                <div className="o4-header-left">
                  <button
                    type="button"
                    className="o4-back-btn"
                    title="Voltar aos dashboards"
                    aria-label="Voltar aos dashboards"
                    onClick={() => setScreen("F1")}
                  >
                    <span className="material-symbols-outlined">arrow_back</span>
                  </button>
                  <h1>Relatórios</h1>
                </div>
                <div className="button-row">
                  {role === "gestor" && (
                    <button
                      type="button"
                      className="button secondary compact"
                      disabled
                      aria-disabled="true"
                      title="Fora do MVP"
                    >
                      Campanhas de e-mail
                      <span className="adm-backend-tag">Fora do MVP</span>
                    </button>
                  )}
                  <button className="button primary compact" onClick={() => setScreen("F3")}>
                    Exportar este relatório
                  </button>
                </div>
              </div>

              <div className="adm-underline-tabs">
                <button
                  type="button"
                  className={f2ReportType === "nps" ? "active" : ""}
                  onClick={() => setF2ReportType("nps")}
                >
                  Relatório de NPS
                </button>
                <button
                  type="button"
                  className={f2ReportType === "comunicacao" ? "active" : ""}
                  onClick={() => setF2ReportType("comunicacao")}
                >
                  Relatório de Comunicação
                </button>
                <button
                  type="button"
                  className={f2ReportType === "melhorias" ? "active" : ""}
                  onClick={() => setF2ReportType("melhorias")}
                >
                  Relatório de Melhorias
                </button>
              </div>

              {f2ReportType === "nps" && (
                <section className="int-card">
                  <h3>Relatório de NPS</h3>
                  <div className="int-table-wrap" style={{ marginTop: "14px" }}>
                    <table className="int-table">
                      <thead>
                        <tr>
                          <th>MÊS</th>
                          <th>RESPOSTAS</th>
                          <th>PROMOTORES</th>
                          <th>DETRATORES</th>
                          <th>NPS</th>
                          <th>RESOLVIDA</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>Agosto</td>
                          <td>1.712</td>
                          <td>66%</td>
                          <td>12%</td>
                          <td>
                            <b>54</b>
                          </td>
                          <td>76%</td>
                        </tr>
                        <tr>
                          <td>Setembro</td>
                          <td>1.835</td>
                          <td>69%</td>
                          <td>10%</td>
                          <td>
                            <b>59</b>
                          </td>
                          <td>79%</td>
                        </tr>
                        <tr>
                          <td>Outubro</td>
                          <td>1.904</td>
                          <td>71%</td>
                          <td>9%</td>
                          <td>
                            <b>62</b>
                          </td>
                          <td>81%</td>
                        </tr>
                      </tbody>
                    </table>
                    <TablePagination />
                  </div>
                </section>
              )}

              {f2ReportType === "comunicacao" && (
                <section className="int-card">
                  <div className="int-toolbar">
                    <h3>Relatório consolidado de comunicação</h3>
                    {role === "gestor" && (
                      <button
                        type="button"
                        className="button secondary compact"
                        disabled
                        aria-disabled="true"
                        title="Fora do MVP"
                      >
                        Abrir campanha em C1
                        <span className="adm-backend-tag">Fora do MVP</span>
                      </button>
                    )}
                  </div>
                  <div className="int-table-wrap" style={{ marginTop: "14px" }}>
                    <table className="int-table">
                      <thead>
                        <tr>
                          <th>CAMPANHA</th>
                          <th>PERÍODO</th>
                          <th>ENVIADOS</th>
                          <th>ENTREGUES</th>
                          <th>ABERTURA</th>
                          <th>CLIQUES</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>
                            <b>Pesquisa Empretec 2026</b>
                          </td>
                          <td>Outubro/2026</td>
                          <td>15.929</td>
                          <td>15.611 (98,0%)</td>
                          <td>54,6%</td>
                          <td>11,2%</td>
                        </tr>
                        <tr>
                          <td>
                            <b>Lembrete: pesquisa de satisfação</b>
                          </td>
                          <td>Contínua</td>
                          <td>2.140</td>
                          <td>2.118 (99,0%)</td>
                          <td>61,3%</td>
                          <td>38,9%</td>
                        </tr>
                      </tbody>
                    </table>
                    <TablePagination />
                  </div>
                </section>
              )}

              {f2ReportType === "melhorias" && (
                <section className="int-card">
                  <div className="int-toolbar">
                    <h3>Relatório anual de melhorias (O5)</h3>
                    <button
                      type="button"
                      className="button secondary compact"
                      onClick={() => setScreen("O5")}
                    >
                      Ver planos em O5
                    </button>
                  </div>
                  <div className="int-table-wrap" style={{ marginTop: "14px" }}>
                    <table className="int-table">
                      <thead>
                        <tr>
                          <th>PLANO DE AÇÃO</th>
                          <th>TIPO</th>
                          <th>RESPONSÁVEL</th>
                          <th>PRAZO</th>
                          <th>MANIFESTAÇÕES</th>
                          <th>STATUS</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><b>Confirmar inscrição em até 48 h</b></td>
                          <td>Estruturante</td>
                          <td>Juliana Prado · Capacitação GO</td>
                          <td>15/12/2026</td>
                          <td>14</td>
                          <td><span className="int-badge amber">Em andamento (60%)</span></td>
                        </tr>
                        <tr>
                          <td><b>Roteiro da Central para turmas lotadas</b></td>
                          <td>Pontual</td>
                          <td>Central de Relacionamento</td>
                          <td>30/10/2026</td>
                          <td>6</td>
                          <td><span className="int-badge green">Concluído (100%)</span></td>
                        </tr>
                      </tbody>
                    </table>
                    <TablePagination />
                  </div>
                </section>
              )}
            </div>
          )}

          {/* ================= F3: EXPORTAÇÃO ================= */}
          {screen === "F3" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <div className="o4-header-left">
                    <button
                      type="button"
                      className="o4-back-btn"
                      title="Voltar aos dashboards"
                      aria-label="Voltar aos dashboards"
                      onClick={() => setScreen("F1")}
                    >
                      <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <h1>Exportação</h1>
                  </div>
                </div>
              </div>
              <div className="int-grid-aside o3-grid-aside">
                <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  <div className="int-toolbar">
                    <h3 style={{ margin: 0 }}>Grupos de campos para exportação</h3>
                    <button
                      type="button"
                      className="button secondary compact"
                      onClick={() =>
                        setF3Groups((prev) =>
                          prev.length === 6
                            ? []
                            : [
                                "Identificação",
                                "Classificação",
                                "Prazos e status",
                                "Manifestante",
                                "Encaminhamentos",
                                "Pesquisa de satisfação",
                              ],
                        )
                      }
                    >
                      {f3Groups.length === 6 ? "Desmarcar todos" : "Selecionar todos (48 campos)"}
                    </button>
                  </div>
                  <div className="two-cols">
                    {[
                      ["Identificação", "5 campos · Protocolo, Data, Canal, Unidade, Operador"],
                      ["Classificação", "4 campos · Natureza, Categoria, Subcategoria, Tags"],
                      ["Prazos e status", "5 campos · Situação, Prazo, Conclusão, Dias úteis"],
                      ["Manifestante", "7 campos · Nome, CPF, E-mail, UF, Tipo, Gênero"],
                      ["Encaminhamentos", "4 campos · Área, Interlocutor, Envio, Devolução"],
                      ["Pesquisa de satisfação", "3 campos · Nota NPS, Resolvida, Comentário"],
                    ].map(([groupName, desc]) => (
                      <label
                        key={groupName}
                        style={{
                          flexDirection: "row",
                          alignItems: "flex-start",
                          gap: "8px",
                          padding: "10px",
                          borderRadius: "8px",
                          border: "1px solid #e2e8f0",
                          cursor: "pointer",
                        }}
                      >
                        <input
                          type="checkbox"
                          checked={f3Groups.includes(groupName)}
                          onChange={() =>
                            setF3Groups((prev) =>
                              prev.includes(groupName)
                                ? prev.filter((g) => g !== groupName)
                                : [...prev, groupName],
                            )
                          }
                        />
                        <span>
                          <b>{groupName}</b>
                          <small className="field-hint" style={{ display: "block" }}>
                            {desc}
                          </small>
                        </span>
                      </label>
                    ))}
                  </div>
                </section>
                <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <h3>Formato</h3>
                  <div className="two-cols">
                    <button
                      type="button"
                      className="int-card"
                      style={{
                        textAlign: "left",
                        cursor: "pointer",
                        borderColor: f3Format === "CSV" ? "var(--green)" : undefined,
                        background: f3Format === "CSV" ? "#e9f8ef" : undefined,
                      }}
                      onClick={() => setF3Format("CSV")}
                    >
                      <b>CSV</b>
                      <p className="field-hint">UTF-8, separador ;</p>
                    </button>
                    <button
                      type="button"
                      className="int-card"
                      style={{
                        textAlign: "left",
                        cursor: "pointer",
                        borderColor: f3Format === "XLSX" ? "var(--green)" : undefined,
                        background: f3Format === "XLSX" ? "#e9f8ef" : undefined,
                      }}
                      onClick={() => setF3Format("XLSX")}
                    >
                      <b>XLSX</b>
                      <p className="field-hint">Planilha Excel</p>
                    </button>
                  </div>
                  <div className="int-alert warn">
                    <span className="material-symbols-outlined">shield</span>
                    <span>
                      Volumes acima de <b>5.000 registros</b> geram alerta automático de segurança
                      para o auditor em G2 (RN-45).
                    </span>
                  </div>
                  <button
                    className="button primary full"
                    disabled={f3Groups.length === 0}
                    onClick={() => setModal("gerado")}
                  >
                    Gerar arquivo ({f3Format})
                  </button>
                </section>
              </div>
            </div>
          )}

          {/* ================= F4: DICIONÁRIO DE DADOS E BI ================= */}
          {screen === "F4" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <div className="o4-header-left">
                    <button
                      type="button"
                      className="o4-back-btn"
                      title="Voltar aos dashboards"
                      aria-label="Voltar aos dashboards"
                      onClick={() => setScreen("F1")}
                    >
                      <span className="material-symbols-outlined">arrow_back</span>
                    </button>
                    <h1>Dicionário de dados e conector de BI</h1>
                  </div>
                </div>
              </div>
              <div className="two-cols" style={{ gridTemplateColumns: "240px minmax(0, 1fr)", alignItems: "start" }}>
                <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                  <strong style={{ fontSize: "12px", color: "#64748b", marginBottom: "4px" }}>
                    TABELAS EXPOSTAS AO BI
                  </strong>
                  {[
                    "manifestacao",
                    "evento_linha_tempo",
                    "encaminhamento",
                    "anexo",
                    "pesquisa_satisfacao",
                    "categoria",
                    "unidade",
                    "usuario",
                  ].map((tbl) => (
                    <button
                      key={tbl}
                      type="button"
                      className={`internal-nav-item ${f4Table === tbl ? "active" : ""}`}
                      onClick={() => setF4Table(tbl)}
                    >
                      <span style={{ fontFamily: "monospace", fontSize: "13px" }}>{tbl}</span>
                    </button>
                  ))}
                  <p className="field-hint" style={{ marginTop: "8px" }}>
                    Esquema <code>den.*</code> nunca é exposto ao BI (RN-32).
                  </p>
                </section>
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <section className="int-card">
                    <h3 style={{ fontFamily: "monospace" }}>Tabela: {f4Table}</h3>
                    <div className="int-table-wrap" style={{ marginTop: "12px" }}>
                      <table className="int-table">
                        <thead>
                          <tr>
                            <th>CAMPO</th>
                            <th>TIPO</th>
                            <th>CHAVE</th>
                            <th>DESCRIÇÃO</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td style={{ fontFamily: "monospace" }}>id</td>
                            <td>uuid</td>
                            <td><span className="int-badge green">PK</span></td>
                            <td>Identificador único do registro</td>
                          </tr>
                          <tr>
                            <td style={{ fontFamily: "monospace" }}>protocolo</td>
                            <td>char(11)</td>
                            <td>único</td>
                            <td>Formato AAAA-NNNNNN (ex.: 2026-000123)</td>
                          </tr>
                          <tr>
                            <td style={{ fontFamily: "monospace" }}>natureza_id</td>
                            <td>int</td>
                            <td><span className="int-badge">FK</span></td>
                            <td>→ natureza.id</td>
                          </tr>
                          <tr>
                            <td style={{ fontFamily: "monospace" }}>categoria_id</td>
                            <td>int</td>
                            <td><span className="int-badge">FK</span></td>
                            <td>→ categoria.id (árvore)</td>
                          </tr>
                          <tr>
                            <td style={{ fontFamily: "monospace" }}>unidade_id</td>
                            <td>int</td>
                            <td><span className="int-badge">FK</span></td>
                            <td>→ unidade.id</td>
                          </tr>
                          <tr>
                            <td style={{ fontFamily: "monospace" }}>prazo_em</td>
                            <td>date</td>
                            <td>—</td>
                            <td>Vencimento calculado pelo motor de prazos</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </section>
                  <section className="int-card">
                    <h3>Conector OData (Power BI · QlikSense)</h3>
                    <p className="field-hint" style={{ marginTop: "6px" }}>
                      Endpoint OData: <code>https://api.ouvidoria.empresa1.com.br/bi/v1/odata</code> ·
                      Extração incremental por <code>atualizado_em</code>.
                    </p>
                  </section>
                </div>
              </div>
            </div>
          )}

          {/* ================= G1, G2, G3: AUDITORIA ================= */}
          {screen === "G1" && (() => {
            if (role !== "auditor") {
              return (
                <div className="int-page">
                  <section className="int-card r1-closed-card" role="alert">
                    <span className="material-symbols-outlined r1-closed-icon" aria-hidden="true">
                      lock
                    </span>
                    <h2 style={{ margin: 0 }}>Acesso restrito ao Auditor</h2>
                    <p style={{ margin: 0, color: "#475569", fontSize: "14px" }}>
                      A Trilha de auditoria (G1) é acessível exclusivamente pelo perfil Auditor.
                    </p>
                  </section>
                </div>
              );
            }

            const auditRows = [
              { dt: "03/11 10:52:07", period: "hoje", user: "Ana Paula Ribeiro", op: "Exportação", target: "342 registros · CSV", diff: "—", isDen: false },
              { dt: "03/11 11:02:44", period: "hoje", user: "Helena Costa", op: "Visualização de denúncia", target: "id: #den-94821", diff: "—", isDen: true },
              { dt: "23/10 09:05:12", period: "30d", user: "Ana Paula Ribeiro", op: "Alteração de classificação", target: "2026-000123", diff: "Cursos online → Cursos presenciais", isDen: false },
              { dt: "03/11 09:58:31", period: "hoje", user: "Bruno Tavares", op: "Permissões", target: "Perfil Interlocutor", diff: "exportar: sim → exportar: não", isDen: false },
              { dt: "29/10 16:14:09", period: "7d", user: "Paulo Viana", op: "Atualização em denúncia", target: "id: #den-94810", diff: "—", isDen: true },
              { dt: "03/11 09:41:02", period: "hoje", user: "desconhecido", op: "Tentativa negada", target: "Login · IP 187.•••.•••.12", diff: "—", isDen: false },
            ].filter((r) => {
              if (g1UserFilter !== "Todos" && r.user !== g1UserFilter) return false;
              if (g1PeriodFilter === "Hoje (03/11)" && r.period !== "hoje") return false;
              if (g1PeriodFilter === "Últimos 7 dias" && r.period === "30d") return false;
              if (g1OpFilter !== "Todas" && r.op !== g1OpFilter) return false;
              if (g1Search.trim() && !`${r.user} ${r.op} ${r.target} ${r.diff}`.toLowerCase().includes(g1Search.trim().toLowerCase())) return false;
              return true;
            });

            const activeDeviations = [
              {
                dt: "02/11/2026 14:20",
                origem: "A3 · Regras de prazo",
                regra: "Solicitação · Atendimento › 2ª via (5 dias úteis)",
                justificativa: "SLA reduzido para atender demanda regulatória de emissão de certificados.",
                autor: "Bruno Tavares",
                status: "Ativo",
              },
              {
                dt: "28/10/2026 09:15",
                origem: "A3 · Regras de prazo",
                regra: "Consulta ao Código de Ética · Empresa 1 Nacional (20 dias úteis)",
                justificativa: "Prazo diferenciado acordado com a Comissão de Ética Nacional.",
                autor: "Helena Costa",
                status: "Ativo",
              },
              {
                dt: "24/10/2026 17:45",
                origem: "O4 · Prorrogação excepcional",
                regra: "Protocolo 2026-000117 (+10 dias)",
                justificativa: "Aguardando retorno de convênio bancário externo para conciliação.",
                autor: "Ana Paula Ribeiro",
                status: "Ativo",
              },
            ];

            return (
              <div className="int-page">
                <div className="int-page-head">
                  <div>
                    <h1>Trilha de auditoria</h1>
                    <p className="field-hint" style={{ margin: "4px 0 0" }}>
                      Eventos imutáveis e desvios ativos (somente leitura · RN-44).
                    </p>
                  </div>
                  <span className="int-badge">Somente leitura</span>
                </div>

                <div className="adm-underline-tabs">
                  <button
                    type="button"
                    className={g1Tab === "t" ? "active" : ""}
                    onClick={() => setG1Tab("t")}
                  >
                    Trilha de auditoria
                  </button>
                  <button
                    type="button"
                    className={g1Tab === "d" ? "active" : ""}
                    onClick={() => setG1Tab("d")}
                  >
                    Desvios ativos ({activeDeviations.length})
                  </button>
                </div>

                {g1Tab === "t" && (
                  <>
                    <section className="int-card">
                      <div className="two-cols" style={{ gridTemplateColumns: "1fr 1fr 1fr 1.2fr" }}>
                        <label>
                          Usuário
                          <select value={g1UserFilter} onChange={(e) => setG1UserFilter(e.target.value)}>
                            <option>Todos</option>
                            <option>Ana Paula Ribeiro</option>
                            <option>Helena Costa</option>
                            <option>Paulo Viana</option>
                            <option>Bruno Tavares</option>
                            <option>desconhecido</option>
                          </select>
                        </label>
                        <label>
                          Período
                          <select value={g1PeriodFilter} onChange={(e) => setG1PeriodFilter(e.target.value)}>
                            <option>Todos</option>
                            <option>Hoje (03/11)</option>
                            <option>Últimos 7 dias</option>
                            <option>Últimos 30 dias</option>
                          </select>
                        </label>
                        <label>
                          Operação
                          <select value={g1OpFilter} onChange={(e) => setG1OpFilter(e.target.value)}>
                            <option>Todas</option>
                            <option>Exportação</option>
                            <option>Visualização de denúncia</option>
                            <option>Atualização em denúncia</option>
                            <option>Alteração de classificação</option>
                            <option>Permissões</option>
                            <option>Tentativa negada</option>
                          </select>
                        </label>
                        <label>
                          Buscar registro ou id
                          <input
                            placeholder="Ex.: 2026-000123 ou #den-"
                            value={g1Search}
                            onChange={(e) => setG1Search(e.target.value)}
                          />
                        </label>
                      </div>
                    </section>
                    <div className="int-table-wrap">
                      <table className="int-table">
                        <thead>
                          <tr>
                            <th>DATA E HORA</th>
                            <th>USUÁRIO</th>
                            <th>OPERAÇÃO</th>
                            <th>REGISTRO AFETADO</th>
                            <th>VALOR ANTERIOR → NOVO</th>
                          </tr>
                        </thead>
                        <tbody>
                          {auditRows.map((r, i) => (
                            <tr key={i}>
                              <td className="protocol-number">{r.dt}</td>
                              <td>{r.user}</td>
                              <td>{r.op}</td>
                              <td className="protocol-number">
                                {r.target}{" "}
                                {r.isDen && (
                                  <span className="int-badge" title="Sigilo de denúncia: protocolo e conteúdo ocultos">
                                    sigilo
                                  </span>
                                )}
                              </td>
                              <td>{r.diff}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <TablePagination totalItems={auditRows.length} />
                    </div>
                  </>
                )}

                {g1Tab === "d" && (
                  <div className="int-table-wrap">
                    <table className="int-table">
                      <thead>
                        <tr>
                          <th>DATA</th>
                          <th>ORIGEM</th>
                          <th>REGRA / DESVIO</th>
                          <th>JUSTIFICATIVA</th>
                          <th>RESPONSÁVEL</th>
                          <th>SITUAÇÃO</th>
                        </tr>
                      </thead>
                      <tbody>
                        {activeDeviations.map((d, i) => (
                          <tr key={i}>
                            <td className="protocol-number">{d.dt}</td>
                            <td>{d.origem}</td>
                            <td><b>{d.regra}</b></td>
                            <td>{d.justificativa}</td>
                            <td>{d.autor}</td>
                            <td>
                              <span className="int-badge green">{d.status}</span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <TablePagination totalItems={activeDeviations.length} />
                  </div>
                )}
              </div>
            );
          })()}

          {screen === "G2" && (() => {
            if (role === "tecnico") {
              const techAlerts = [
                {
                  id: "smtp-falha",
                  tipo: "Falha no servidor de e-mail (SMTP)",
                  usuario: "Sistema",
                  quantidade: "14 mensagens na fila",
                  quando: "03/11 10:25",
                },
                {
                  id: "fila-timeout",
                  tipo: "Timeout na fila de notificações",
                  usuario: "Serviço de mensageria",
                  quantidade: "9 tentativas expiradas",
                  quando: "03/11 09:50",
                },
                {
                  id: "antivirus-indisp",
                  tipo: "Latência no scanner de anexos",
                  usuario: "Sistema",
                  quantidade: "3 arquivos em espera",
                  quando: "03/11 09:12",
                },
              ];

              return (
                <div className="int-page">
                  <div className="int-page-head">
                    <div>
                      <h1>Alertas técnicos</h1>
                    </div>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    {techAlerts.map((al) => (
                      <article className="int-card int-toolbar" key={al.id}>
                        <div>
                          <b>{al.tipo}</b> <span className="field-hint">· {al.quando}</span>
                          <p style={{ margin: "4px 0 0", fontSize: "13.5px" }}>
                            <b>Usuário / Origem:</b> {al.usuario} · <b>Quantidade:</b> {al.quantidade}
                          </p>
                        </div>
                        <span className="int-badge">Técnico</span>
                      </article>
                    ))}
                  </div>

                  <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                    <div className="int-toolbar">
                      <h3 style={{ margin: 0 }}>Mensagens com falha na fila</h3>
                      <span className="field-hint">
                        {g2FailedQueue.filter((m) => m.status === "Falha").length} pendentes
                      </span>
                    </div>
                    <div className="int-table-wrap">
                      <table className="int-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>TIPO</th>
                            <th>USUÁRIO</th>
                            <th>ERRO</th>
                            <th>TENTATIVAS</th>
                            <th>SITUAÇÃO</th>
                            <th>AÇÕES</th>
                          </tr>
                        </thead>
                        <tbody>
                          {g2FailedQueue.map((msg) => (
                            <tr key={msg.id}>
                              <td className="protocol-number">{msg.id}</td>
                              <td>{msg.tipo}</td>
                              <td>{msg.usuario}</td>
                              <td>{msg.erro}</td>
                              <td>{msg.tentativas}</td>
                              <td>
                                {msg.status === "Falha" && (
                                  <span className="int-badge red">Falha</span>
                                )}
                                {msg.status === "Reprocessada" && (
                                  <span className="int-badge green">Reprocessada</span>
                                )}
                                {msg.status === "Descartada" && (
                                  <div>
                                    <span className="int-badge">Descartada</span>
                                    {msg.justificativa && (
                                      <div className="field-hint" style={{ marginTop: "2px" }}>
                                        {msg.justificativa}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </td>
                              <td>
                                {msg.status === "Falha" ? (
                                  <div className="button-row" style={{ gap: "6px" }}>
                                    <button
                                      type="button"
                                      className="button primary compact"
                                      onClick={() =>
                                        setG2FailedQueue((prev) =>
                                          prev.map((item) =>
                                            item.id === msg.id
                                              ? {
                                                  ...item,
                                                  tentativas: item.tentativas + 1,
                                                  status: "Reprocessada",
                                                }
                                              : item
                                          )
                                        )
                                      }
                                    >
                                      Reprocessar
                                    </button>
                                    <button
                                      type="button"
                                      className="button secondary compact"
                                      onClick={() => {
                                        setG2DiscardTargetId(msg.id);
                                        setG2DiscardReason("");
                                        setG2DiscardError("");
                                        setModal("descartarFila");
                                      }}
                                    >
                                      Descartar
                                    </button>
                                  </div>
                                ) : (
                                  <span className="field-hint">Concluído</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <TablePagination totalItems={g2FailedQueue.length} />
                    </div>
                  </section>
                </div>
              );
            }

            const auditorAlerts = [
              {
                id: "exportacao-massa",
                tipo: "Exportação em massa",
                usuario: "Diego Martins",
                quantidade: "6.420 registros",
                quando: "03/11 10:14",
                status: "Bloqueio automático aplicado",
              },
              {
                id: "downloads-excesso",
                tipo: "Downloads em excesso",
                usuario: "Rafael Lima",
                quantidade: "48 anexos em 10 min",
                quando: "03/11 10:02",
                status: "Aguardando tratamento",
              },
              {
                id: "fora-horario",
                tipo: "Fora do horário",
                usuario: "Carlos Eduardo Pinto",
                quantidade: "1 acesso às 02:14",
                quando: "03/11 02:14",
                status: "Aguardando justificativa",
              },
              {
                id: "negacoes-repetidas",
                tipo: "Negações repetidas",
                usuario: "Juliana Prado",
                quantidade: "7 tentativas negadas",
                quando: "03/11 08:47",
                status: "Aguardando tratamento",
              },
              {
                id: "consultas-denuncias",
                tipo: "Consultas seguidas a denúncias",
                usuario: "Usuário de Empresa 1/MG",
                quantidade: "12 consultas em 40 min",
                quando: "03/11 09:30",
                status: "Bloqueio automático aplicado",
              },
            ];

            return (
              <div className="int-page">
                <div className="int-page-head">
                  <div>
                    <h1>Alertas de segurança</h1>
                    <p className="field-hint" style={{ margin: "4px 0 0" }}>
                      Exibe usuário, tipo e quantidade (nunca protocolo nem conteúdo de denúncia).
                    </p>
                  </div>
                  <button
                    type="button"
                    className="button secondary compact"
                    onClick={() => {
                      setG2IncidentDesc("Acesso indevido detectado em lote de exportação.");
                      setG2IncidentError("");
                      setModal("incidenteAnpd");
                    }}
                  >
                    Registrar incidente (ANPD · 3 dias úteis)
                  </button>
                </div>

                {g2Incidents.length > 0 && (
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    {g2Incidents.map((inc, idx) => (
                      <div className="int-alert warn" key={idx} style={{ justifyContent: "space-between" }}>
                        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                          <span className="material-symbols-outlined">warning</span>
                          <span>
                            <b>Incidente registrado (RN-46):</b> {inc.title} · prazo de comunicação ANPD/titulares:{" "}
                            <b>{inc.deadline}</b>
                          </span>
                        </div>
                        <span className="int-sem y">
                          <i /> Contagem: {inc.businessDaysLeft} dias úteis
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                  {auditorAlerts.map((al) => {
                    const treated = g2TreatedAlerts[al.tipo];
                    return (
                      <article className="int-card int-toolbar" key={al.id}>
                        <div>
                          <b>{al.tipo}</b> <span className="field-hint">· {al.quando}</span>
                          <p style={{ margin: "4px 0", fontSize: "13.5px" }}>
                            <b>Usuário:</b> {al.usuario} · <b>Quantidade:</b> {al.quantidade}
                          </p>
                          <span className="field-hint">
                            {treated
                              ? `${treated.decision} — ${treated.justification}`
                              : al.status}
                          </span>
                        </div>
                        {treated ? (
                          <span className="int-badge green">Tratado</span>
                        ) : (
                          <button
                            type="button"
                            className="button primary compact"
                            onClick={() => {
                              setG2ActiveAlert(al.tipo);
                              setG2AlertDecision("Justificado: manter bloqueio até revisão");
                              setG2AlertJustification("");
                              setG2AlertError("");
                              setModal("tratarAlerta");
                            }}
                          >
                            Tratar
                          </button>
                        )}
                      </article>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {screen === "G3" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Anexos bloqueados</h1>
                  <p className="field-hint" style={{ margin: "4px 0 0" }}>
                    Tabela somente leitura com os arquivos barrados pelo antivírus. Não há download
                    do arquivo.
                  </p>
                </div>
              </div>
              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>DATA E HORA</th>
                      <th>ARQUIVO</th>
                      <th>ORIGEM</th>
                      <th>DESTINATÁRIO</th>
                      <th>AÇÃO TOMADA</th>
                      <th>MOTIVO</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="protocol-number">30/10 08:12</td>
                      <td>notas.docm</td>
                      <td>E-mail · ouvidoria@empresa1.com.br</td>
                      <td>Triagem</td>
                      <td>
                        <span className="int-badge red">Quarentena</span>
                      </td>
                      <td>Macro maliciosa</td>
                    </tr>
                    <tr>
                      <td className="protocol-number">28/10 19:47</td>
                      <td>video_reuniao.avi</td>
                      <td>WhatsApp · 2026-000102</td>
                      <td>Ouvidoria Empresa 1/BA</td>
                      <td>
                        <span className="int-badge">Descartado</span>
                      </td>
                      <td>Arquivo corrompido</td>
                    </tr>
                    <tr>
                      <td className="protocol-number">25/10 11:03</td>
                      <td>planilha.xls.exe</td>
                      <td>Portal · 2026-000119</td>
                      <td>Comissão de Ética</td>
                      <td>
                        <span className="int-badge red">Quarentena</span>
                      </td>
                      <td>Extensão dupla executável</td>
                    </tr>
                    <tr>
                      <td className="protocol-number">21/10 14:31</td>
                      <td>boleto_2via.pdf</td>
                      <td>Portal · 2026-000123</td>
                      <td>Ouvidoria Empresa 1/GO</td>
                      <td>
                        <span className="int-badge red">Quarentena</span>
                      </td>
                      <td>Trojan.PDF.Agent</td>
                    </tr>
                  </tbody>
                </table>
                <TablePagination />
              </div>
              <p className="field-hint">O remetente foi avisado na hora do envio.</p>
            </div>
          )}

          {/* ================= A1..A7 & C1: ADMINISTRAÇÃO E COMUNICAÇÃO ================= */}
          {isScreenEnabled(screen) && ["A1", "A2", "A3", "A4", "A5", "A6", "A7"].includes(screen) && (
            <AdminScreens screen={screen} setScreen={navigateToScreen} setModal={setModal} />
          )}

          {screen === "C1" && (
            <div className="int-page adm-gforms-backend-shell">
              <dialog
                open
                className="adm-backend-floating-dialog"
                aria-labelledby="c1-mvp-title"
              >
                <div className="adm-backend-floating-head">
                  <div className="adm-backend-floating-title-wrap">
                    <span className="material-symbols-outlined adm-backend-floating-icon" aria-hidden="true">
                      block
                    </span>
                    <h2 id="c1-mvp-title">Fora do MVP</h2>
                  </div>
                </div>
                <p className="adm-backend-floating-body">
                  A página <strong>Campanhas de e-mail (C1)</strong> está desativada e marcada como{" "}
                  <strong>fora do MVP</strong>.
                </p>
              </dialog>

              <div className="adm-gforms-backend-disabled" aria-disabled="true" inert style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
              <div className="int-page-head">
                <div>
                  <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                    <h1>Campanhas de e-mail</h1>
                    <span className="adm-backend-tag">Fora do MVP</span>
                  </div>
                  <p className="field-hint" style={{ marginTop: "4px" }}>
                    Disparos manuais e automáticos ao público, na identidade visual da Empresa 1. Quem
                    não autorizou contato fica fora.
                  </p>
                </div>
                <div className="button-row">
                  <button
                    type="button"
                    className="button secondary compact"
                    onClick={() => {
                      setF2ReportType("comunicacao");
                      setScreen("F2");
                    }}
                  >
                    Ver relatórios
                  </button>
                  <button
                    type="button"
                    className="button primary compact"
                    onClick={() => {
                      setC1StatusMsg(null);
                      setC1Tab("e");
                    }}
                  >
                    Nova campanha
                  </button>
                </div>
              </div>

              <div className="adm-underline-tabs">
                {[
                  ["l", "Campanhas"],
                  ["e", "Editor de template"],
                  ["s", "Segmentação"],
                  ["r", "Relatório · Pesquisa Empretec"],
                ].map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    className={c1Tab === k ? "active" : ""}
                    onClick={() => {
                      setC1StatusMsg(null);
                      setC1Tab(k as typeof c1Tab);
                    }}
                  >
                    {l}
                  </button>
                ))}
              </div>

              {c1StatusMsg && (
                <div className="int-alert info" role="status">
                  <span>{c1StatusMsg}</span>
                </div>
              )}

              {c1Tab === "l" && (
                <section className="int-card">
                  <div className="int-table-wrap">
                    <table className="int-table">
                      <thead>
                        <tr>
                          <th>CAMPANHA</th>
                          <th>TIPO</th>
                          <th>SEGMENTO</th>
                          <th>STATUS</th>
                          <th>ENVIADOS</th>
                          <th>ABERTURA</th>
                          <th>CLIQUES</th>
                          <th>AÇÕES</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td>
                            <b>Pesquisa Empretec 2026</b>
                          </td>
                          <td>Manual</td>
                          <td>Clientes GO, BA · contato autorizado</td>
                          <td>
                            <span className="int-badge green">Enviada 27/10</span>
                          </td>
                          <td>15.929</td>
                          <td>54,6%</td>
                          <td>11,2%</td>
                          <td>
                            <button
                              type="button"
                              className="button secondary compact"
                              onClick={() => setC1Tab("r")}
                            >
                              Ver relatório
                            </button>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <b>Semana do MEI: inscrições</b>
                          </td>
                          <td>Manual</td>
                          <td>MEI · todas as UFs</td>
                          <td>
                            <span className="int-badge blue">Agendada 10/11</span>
                          </td>
                          <td>—</td>
                          <td>—</td>
                          <td>—</td>
                          <td>
                            <button
                              type="button"
                              className="button secondary compact"
                              onClick={() => setC1Tab("e")}
                            >
                              Editar
                            </button>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <b>Lembrete: pesquisa de satisfação</b>
                          </td>
                          <td>Automática</td>
                          <td>Protocolos encerrados há 3 dias</td>
                          <td>
                            <span className="int-badge green">Ativa</span>
                          </td>
                          <td>2.140</td>
                          <td>61,3%</td>
                          <td>38,9%</td>
                          <td>
                            <button
                              type="button"
                              className="button secondary compact"
                              onClick={() => setC1Tab("e")}
                            >
                              Editar
                            </button>
                          </td>
                        </tr>
                        <tr>
                          <td>
                            <b>Novo canal WhatsApp da Ouvidoria</b>
                          </td>
                          <td>Manual</td>
                          <td>Manifestantes 2025–2026</td>
                          <td>
                            <span className="int-badge">Rascunho</span>
                          </td>
                          <td>—</td>
                          <td>—</td>
                          <td>—</td>
                          <td>
                            <button
                              type="button"
                              className="button secondary compact"
                              onClick={() => setC1Tab("e")}
                            >
                              Editar
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    <TablePagination />
                  </div>
                </section>
              )}

              {c1Tab === "e" && (
                <div className="two-cols" style={{ alignItems: "start" }}>
                  <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <label>
                      Assunto
                      <input
                        value={c1Subject}
                        onChange={(e) => setC1Subject(e.target.value)}
                      />
                    </label>
                    <label>
                      Remetente
                      <select
                        value={c1Sender}
                        onChange={(e) => setC1Sender(e.target.value)}
                      >
                        <option>Ouvidoria Empresa 1 &lt;ouvidoria@empresa1.com.br&gt;</option>
                        <option>Relacionamento Empresa 1 &lt;relacionamento@empresa1.com.br&gt;</option>
                      </select>
                    </label>

                    <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                      <strong style={{ fontSize: "13px" }}>Blocos</strong>
                      <div className="c1-block-row">
                        <span className="material-symbols-outlined">drag_indicator</span>
                        <span>Cabeçalho com logo</span>
                      </div>
                      <div className="c1-block-row">
                        <span className="material-symbols-outlined">drag_indicator</span>
                        <span>
                          Texto · saudação com <span className="c1-var-chip">{"{{nome}}"}</span>
                        </span>
                      </div>
                      <div className="c1-block-row">
                        <span className="material-symbols-outlined">drag_indicator</span>
                        <span>Botão · "Responder pesquisa"</span>
                      </div>
                      <div className="c1-block-row">
                        <span className="material-symbols-outlined">drag_indicator</span>
                        <span>Rodapé · descadastro e LGPD</span>
                      </div>
                    </div>

                    <div className="button-row" style={{ justifyContent: "space-between", marginTop: "4px" }}>
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() => setC1StatusMsg("Rascunho do template salvo.")}
                      >
                        Salvar rascunho
                      </button>
                      <button
                        type="button"
                        className="button primary compact"
                        onClick={() => {
                          setC1StatusMsg(null);
                          setC1Tab("s");
                        }}
                      >
                        Avançar para segmentação
                      </button>
                    </div>
                  </section>

                  <section className="c1-mail-preview">
                    <div className="c1-mail-head">
                      <span>
                        <b>De:</b> {c1Sender}
                      </span>
                      <span>
                        <b>Assunto:</b> {c1Subject}
                      </span>
                    </div>
                    <div className="c1-mail-band">
                      <span className="c1-mail-logo">LOGO EMPRESA 1</span>
                      <b>Ouvidoria</b>
                    </div>
                    <div className="c1-mail-body">
                      <p>Olá, Carla!</p>
                      <p>
                        Você participou do Empretec em outubro. Conte para a gente como foi: são 3
                        perguntas rápidas.
                      </p>
                      <div>
                        <button
                          type="button"
                          className="button primary compact"
                          onClick={() => goPublic("rating")}
                        >
                          Responder pesquisa
                        </button>
                      </div>
                      <p className="field-hint">
                        Você recebe este e-mail porque autorizou contato. Descadastrar.
                      </p>
                    </div>
                  </section>
                </div>
              )}

              {c1Tab === "s" && (
                <div className="two-cols" style={{ alignItems: "start" }}>
                  <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <label>
                      Tipo de participante
                      <select defaultValue="Cliente — empreendedor">
                        <option>Cliente — empreendedor</option>
                        <option>Cidadão</option>
                        <option>Fornecedor</option>
                        <option>Colaborador</option>
                      </select>
                    </label>
                    <label>
                      UF
                      <input defaultValue="GO, BA" />
                    </label>
                    <label>
                      Gênero
                      <select defaultValue="Todos">
                        <option>Todos</option>
                        <option>Feminino</option>
                        <option>Masculino</option>
                        <option>Outro</option>
                      </select>
                    </label>
                    <label>
                      Participou de
                      <input defaultValue="Empretec · out/2026" />
                    </label>

                    {c1SegExtraRule && (
                      <label>
                        Autorização LGPD
                        <select defaultValue="Somente contato autorizado">
                          <option>Somente contato autorizado</option>
                        </select>
                      </label>
                    )}

                    <div>
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() => setC1SegExtraRule(true)}
                      >
                        + Adicionar regra
                      </button>
                    </div>

                    <div className="button-row" style={{ justifyContent: "space-between", marginTop: "6px" }}>
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() => setC1Tab("e")}
                      >
                        Voltar ao editor
                      </button>
                      <button
                        type="button"
                        className="button primary compact"
                        onClick={() => {
                          setC1Tab("l");
                          setC1StatusMsg("Campanha agendada para envio com 18.240 contatos elegíveis.");
                        }}
                      >
                        Agendar envio
                      </button>
                    </div>
                  </section>

                  <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <section className="int-kpi">
                      <span>Contatos no segmento</span>
                      <b>18.240</b>
                    </section>
                    <div className="int-alert warn">
                      <span className="material-symbols-outlined">shield</span>
                      <span>
                        <b>2.311 contatos ficam de fora</b> porque não autorizaram contato (LGPD).
                      </span>
                    </div>
                    <div className="int-alert info">
                      <span className="material-symbols-outlined">info</span>
                      <span>
                        Base higienizada em 01/11: 418 e-mails inválidos removidos. Envio pela caixa
                        institucional da Ouvidoria, com IP exclusivo.
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {c1Tab === "r" && (
                <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                  <div className="int-kpi-grid">
                    <div className="int-kpi">
                      <span>Enviados</span>
                      <b>15.929</b>
                    </div>
                    <div className="int-kpi">
                      <span>Entregues</span>
                      <b>15.611</b>
                      <em>98,0%</em>
                    </div>
                    <div className="int-kpi">
                      <span>Aberturas</span>
                      <b>8.520</b>
                      <em style={{ color: "var(--green)" }}>54,6%</em>
                    </div>
                    <div className="int-kpi">
                      <span>Cliques</span>
                      <b>1.748</b>
                      <em>11,2%</em>
                    </div>
                    <div className="int-kpi">
                      <span>Erros · descadastros</span>
                      <b>318 · 42</b>
                    </div>
                  </div>

                  <div className="two-cols">
                    <section className="int-card">
                      <h3>Aberturas por dia</h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "12px" }}>
                        {[
                          ["27/10", 3120],
                          ["28/10", 2410],
                          ["29/10", 1290],
                          ["30/10", 820],
                          ["31/10", 540],
                          ["01/11", 380],
                          ["02/11", 260],
                        ].map(([day, val]) => (
                          <div key={String(day)} className="c1-bar-row">
                            <span>{day}</span>
                            <div className="c1-bar-track">
                              <div
                                className="c1-bar-fill"
                                style={{ width: `${Math.round((Number(val) / 3120) * 100)}%` }}
                              />
                            </div>
                            <b>{Number(val).toLocaleString("pt-BR")}</b>
                          </div>
                        ))}
                      </div>
                    </section>

                    <section className="int-card">
                      <h3>Mapa de cliques</h3>
                      <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginTop: "12px" }}>
                        {[
                          ["Responder pesquisa", 1302],
                          ["Ver próximas turmas", 281],
                          ["Falar com a Ouvidoria", 119],
                          ["Descadastrar", 46],
                        ].map(([label, val]) => (
                          <div key={String(label)} className="c1-bar-row c1-bar-row-wide">
                            <span>{label}</span>
                            <div className="c1-bar-track">
                              <div
                                className="c1-bar-fill"
                                style={{ width: `${Math.round((Number(val) / 1302) * 100)}%` }}
                              />
                            </div>
                            <b>{Number(val).toLocaleString("pt-BR")}</b>
                          </div>
                        ))}
                      </div>
                    </section>
                  </div>

                  <section className="int-card">
                    <div className="int-toolbar">
                      <h3>Abertura por destinatário</h3>
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() => {
                          setF2ReportType("comunicacao");
                          setScreen("F2");
                        }}
                      >
                        Ver no relatório de comunicação
                      </button>
                    </div>
                    <div className="int-table-wrap" style={{ marginTop: "12px" }}>
                      <table className="int-table">
                        <thead>
                          <tr>
                            <th>DESTINATÁRIO</th>
                            <th>UF</th>
                            <th>ABRIU</th>
                            <th>CLICOU</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <td>carla.mendes@gmail.com</td>
                            <td>GO</td>
                            <td>27/10 09:14</td>
                            <td>Responder pesquisa</td>
                          </tr>
                          <tr>
                            <td>joao.alves@hotmail.com</td>
                            <td>BA</td>
                            <td>27/10 11:40</td>
                            <td>—</td>
                          </tr>
                          <tr>
                            <td>contato@mendesdoces.com.br</td>
                            <td>GO</td>
                            <td>Não abriu</td>
                            <td>—</td>
                          </tr>
                        </tbody>
                      </table>
                      <TablePagination />
                    </div>
                  </section>
                </div>
              )}
              </div>
            </div>
          )}

          {/* ================= H1: CENTRAL DE AJUDA ================= */}
          {screen === "H1" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Central de ajuda e capacitação</h1>
                </div>
              </div>

              <div className="adm-underline-tabs">
                {[
                  ["op", "Operadores"],
                  ["gest", "Administradores e gestores"],
                  ["int", "Interlocutores"],
                  ["et", "Comissões de Ética"],
                ].map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    className={h1Tab === k ? "active" : ""}
                    onClick={() => setH1Tab(k as any)}
                  >
                    {l}
                  </button>
                ))}
              </div>

              <div className="how-grid">
                {(
                  {
                    op: [
                      ["Vídeo", "Triagem e classificação", "6 min"],
                      ["Manual", "Tratamento da manifestação", "32 páginas"],
                      ["Guia rápido", "Encaminhar e revisar minutas", "2 páginas"],
                    ],
                    gest: [
                      ["Vídeo", "Dashboards e relatórios gerenciais", "9 min"],
                      ["Manual", "Perfis, filas e permissões", "24 páginas"],
                      ["Guia rápido", "Campanhas e exportação", "2 páginas"],
                    ],
                    int: [
                      ["Vídeo", "Responder uma demanda em 3 minutos", "3 min"],
                      ["Guia rápido", "O que fazer quando não é da sua área", "1 página"],
                      ["Manual", "Prazos e prorrogação de resposta", "6 páginas"],
                    ],
                    et: [
                      ["Vídeo", "Caso de denúncia e dupla custódia", "8 min"],
                      ["Manual", "Evidências e cadeia de custódia", "18 páginas"],
                      ["Guia rápido", "Registrar resultado e penalidades", "2 páginas"],
                    ],
                  }[h1Tab] || []
                ).map(([type, title, duration]) => (
                  <section className="int-card" key={title}>
                    <span className="int-badge green">{type}</span>
                    <strong style={{ display: "block", marginTop: "8px", fontSize: "16px" }}>
                      {title}
                    </strong>
                    <span className="field-hint">{duration}</span>
                  </section>
                ))}
              </div>

              <section className="int-card">
                <h3>Manual por tela</h3>
                <div className="two-cols" style={{ marginTop: "12px" }}>
                  <div className="int-toolbar">
                    <span>
                      <b>O4</b> Tratamento da manifestação
                    </span>
                    <a onClick={() => setScreen("O4")}>Abrir a tela</a>
                  </div>
                  <div className="int-toolbar">
                    <span>
                      <b>R1</b> Responder demanda
                    </span>
                    <a onClick={() => setScreen("R1")}>Abrir a tela</a>
                  </div>
                  <div className="int-toolbar">
                    <span>
                      <b>D2</b> Caso de denúncia
                    </span>
                    <a onClick={() => setScreen("D2")}>Abrir a tela</a>
                  </div>
                  <div className="int-toolbar">
                    <span>
                      <b>A1</b> Organização e permissões
                    </span>
                    <a onClick={() => setScreen("A1")}>Abrir a tela</a>
                  </div>
                </div>
              </section>
            </div>
          )}
            </>
          )}
        </main>
      </div>

      {/* ================= MODAIS INTERNOS ================= */}
      {modal && (
        <div className="int-modal-overlay" onClick={() => setModal(null)}>
          <div className="int-modal" onClick={(e) => e.stopPropagation()}>
            <div className="int-modal-head">
              <h3>
                {modal === "notif" && "Notificações"}
                {modal === "categoria" && "Buscar categoria"}
                {modal === "arquivar" && `Arquivar · ${selectedTriage?.prot ?? "2026-000135"}`}
                {modal === "desarquivar" && `Desarquivar · ${selectedTriage?.prot ?? ""}`}
                {modal === "juntar" && "Juntar a outro protocolo"}
                {modal === "converter" && "Converter em denúncia"}
                {modal === "minuta" && "Revisar minuta"}
                {modal === "encaminhar" && "Encaminhar para área"}
                {modal === "complemento" && "Pedir complemento ao manifestante"}
                {modal === "gerado" && "Exportação pronta"}
                {modal === "prorrogarAdm" && "Decidir pedido de prorrogação · 2026-000104"}
                {modal === "novoUsuario" && "Novo usuário interno"}
                {modal === "publicarForm" && "Publicar nova versão do formulário"}
                {modal === "pubFluxo" && "Publicar nova versão do fluxo"}
                {modal === "encerrar" && "Encerrar com resposta conclusiva"}
                {modal === "prorrogacao" && "Pedir prorrogação de prazo"}
                {modal === "emailManifestante" && "Enviar e-mail ao manifestante"}
                {modal === "obsInterna" && "Observação interna"}
                {modal === "convidarTemp" && "Convidar usuário temporário ou externo"}
                {modal === "bloqueioUsuario" && "Pedir bloqueio de usuário"}
                {modal === "atribuirLote" && "Atribuir responsável em lote"}
                {modal === "r1NaoArea" && "Não é da minha área"}
                {modal === "r1Prorrog" && "Pedir prorrogação de prazo da área"}
                {modal === "designarInv" && "Designar investigador"}
                {modal === "redistribuirDen" && "Redistribuir denúncia"}
                {modal === "arquivarDen" && "Arquivar por falta de elementos"}
                {modal === "duplaCustodia" && "Pedir acesso · dupla autorização"}
                {modal === "tratarAlerta" && `Tratar alerta · ${g2ActiveAlert}`}
                {modal === "incidenteAnpd" && "Registrar incidente de segurança (ANPD · RN-46)"}
                {modal === "descartarFila" && `Descartar mensagem · ${g2DiscardTargetId}`}
                {modal === "marcarMelhoria" && "Marcar melhoria · 2026-000123"}
                {modal === "novoPlanoAcao" && "Novo plano de ação"}
              </h3>
              <button
                type="button"
                className="int-modal-close"
                onClick={() => setModal(null)}
                aria-label="Fechar"
              >
                ×
              </button>
            </div>

            <div className="int-modal-body">
              {modal === "notif" && (
                <>
                  <div className="complaint-notice" style={{ marginTop: 0 }}>
                    <span>
                      <b>2026-000098 venceu hoje.</b> Prazo era 03/11/2026, responsável Ana Paula
                      Ribeiro.
                    </span>
                  </div>
                  <div className="info">
                    <span>
                      <b>Minuta devolvida</b> pela Unidade de Capacitação GO em 2026-000123.
                    </span>
                  </div>
                  <div className="info">
                    <span>
                      <b>Novo e-mail do manifestante</b> anexado a 2026-000117.
                    </span>
                  </div>
                </>
              )}

              {modal === "categoria" && (
                <>
                  <input placeholder="Buscar categoria entre 47…" />
                  <div className="int-card" style={{ padding: "14px" }}>
                    <b>▾ Capacitação (12)</b>
                    <div style={{ paddingLeft: "16px", marginTop: "6px" }}>
                      <b>▾ Cursos presenciais</b>
                      <div style={{ paddingLeft: "16px", marginTop: "4px", color: "var(--green)" }}>
                        • <b>Inscrição (selecionada)</b>
                        <br />• Certificado
                        <br />• Cancelamento e reembolso
                      </div>
                    </div>
                  </div>
                  <p className="field-hint">
                    47 categorias em até 3 níveis. Ao confirmar a triagem, o prazo é atribuído
                    automaticamente.
                  </p>
                </>
              )}

              {modal === "arquivar" && (
                <>
                  <div className="privacy-type-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                    <button
                      type="button"
                      className={archiveType === "Spam" ? "selected" : ""}
                      onClick={() => {
                        setArchiveType("Spam");
                        setArchiveError("");
                      }}
                    >
                      <strong>Spam</strong>
                      <span>Sem e-mail nem pesquisa ao cidadão</span>
                    </button>
                    <button
                      type="button"
                      className={archiveType === "Duplicada" ? "selected" : ""}
                      onClick={() => {
                        setArchiveType("Duplicada");
                        setArchiveError("");
                      }}
                    >
                      <strong>Duplicada</strong>
                      <span>E-mail com o protocolo original, sem pesquisa</span>
                    </button>
                  </div>
                  {archiveType === "Duplicada" && (
                    <label>
                      Protocolo original <span className="req-star">*</span>
                      <input
                        required
                        placeholder="Ex.: 2026-000123"
                        value={archiveOriginalProt}
                        onChange={(e) => {
                          setArchiveOriginalProt(e.target.value);
                          setArchiveError("");
                        }}
                      />
                    </label>
                  )}
                  <label>
                    Motivo <span className="req-star">*</span>
                    <textarea
                      rows={2}
                      required
                      value={archiveReason}
                      onChange={(e) => {
                        setArchiveReason(e.target.value);
                        setArchiveError("");
                      }}
                    />
                  </label>
                  {archiveError && (
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--red)" }}>{archiveError}</p>
                  )}
                </>
              )}

              {modal === "desarquivar" && (
                <>
                  <p style={{ margin: 0, fontSize: "13.5px", color: "#475569" }}>
                    Esta manifestação foi arquivada como <b>spam</b> e retornará para a fila de triagem.
                  </p>
                  <label>
                    Justificativa <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      required
                      placeholder="Informe o motivo para desarquivar esta manifestação…"
                      value={unarchiveReason}
                      onChange={(e) => {
                        setUnarchiveReason(e.target.value);
                        setUnarchiveError("");
                      }}
                    />
                  </label>
                  {unarchiveError && (
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--red)" }}>{unarchiveError}</p>
                  )}
                </>
              )}

              {modal === "juntar" && (
                <>
                  <label>
                    Protocolo de destino <span className="req-star">*</span>
                    <input defaultValue="2026-000123" />
                  </label>
                  <p className="field-hint">
                    Este item fica arquivado com o vínculo. O relato e os anexos entram no protocolo
                    de destino como complemento com data.
                  </p>
                </>
              )}

              {modal === "converter" && (
                <>
                  <label>
                    Motivo da conversão <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      defaultValue="Relato de pedido de vantagem indevida por analista da agência."
                    />
                  </label>
                  <p className="field-hint">
                    O registro vai para a <b>Comissão padrão</b>, com o mesmo protocolo e a mesma
                    chave, e deixa de existir na Ouvidoria.
                  </p>
                </>
              )}

              {modal === "minuta" && (
                <>
                  <p className="field-hint">
                    Minuta enviada por Rafael Lima em 03/11 às 08:40. Edite antes de enviar ao
                    manifestante.
                  </p>
                  <RichTextEditor
                    resetKey="o4-minuta"
                    value={o4MinutaHtml}
                    onChange={setO4MinutaHtml}
                    ariaLabel="Revisão da minuta"
                    minHeight={150}
                  />
                </>
              )}

              {modal === "encaminhar" && (
                <>
                  {o4Forwards.map((fw, idx) => (
                    <div
                      key={idx}
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr 130px",
                        gap: "10px",
                        paddingBottom: "8px",
                        borderBottom: "1px solid #e2e8f0",
                      }}
                    >
                      <label>
                        Área {idx + 1} <span className="req-star">*</span>
                        <select
                          value={fw.area}
                          onChange={(e) =>
                            setO4Forwards((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, area: e.target.value } : item,
                              ),
                            )
                          }
                        >
                          <option>Unidade de Capacitação — Empresa 1/GO</option>
                          <option>Unidade Financeira — Empresa 1/GO</option>
                          <option>Central de Relacionamento</option>
                        </select>
                      </label>
                      <label>
                        Interlocutor <span className="req-star">*</span>
                        <select
                          value={fw.interlocutor}
                          onChange={(e) =>
                            setO4Forwards((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, interlocutor: e.target.value } : item,
                              ),
                            )
                          }
                        >
                          <option>Rafael Lima</option>
                          <option>Juliana Prado</option>
                          <option>Paulo Henrique Sá</option>
                        </select>
                      </label>
                      <label>
                        Prazo
                        <input
                          value={fw.deadline}
                          onChange={(e) =>
                            setO4Forwards((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, deadline: e.target.value } : item,
                              ),
                            )
                          }
                        />
                      </label>
                    </div>
                  ))}
                  <div>
                    <button
                      type="button"
                      className="button secondary compact"
                      onClick={() =>
                        setO4Forwards((prev) => [
                          ...prev,
                          {
                            area: "Unidade Financeira — Empresa 1/GO",
                            interlocutor: "Juliana Prado",
                            deadline: "04/11/2026",
                          },
                        ])
                      }
                    >
                      + Encaminhar também para outra área (RN-19)
                    </button>
                  </div>
                  <label>
                    Orientação ao interlocutor
                    <textarea
                      rows={3}
                      defaultValue="Rafael, confirme se o pagamento da Carla foi localizado e se há vaga na turma de novembro."
                    />
                  </label>
                </>
              )}

              {modal === "complemento" && (
                <>
                  <label>
                    Mensagem
                    <textarea
                      rows={3}
                      defaultValue="Carla, para localizar sua inscrição, envie o número do pedido que aparece no e-mail de confirmação do pagamento."
                    />
                  </label>
                  <label>
                    Prazo para resposta
                    <input defaultValue="10/11/2026" />
                  </label>
                </>
              )}

              {modal === "encerrar" && (
                <>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>
                      Resposta conclusiva ao manifestante
                    </div>
                    <RichTextEditor
                      resetKey="o4-encerrar"
                      value={o4FinalResponseHtml}
                      onChange={setO4FinalResponseHtml}
                      ariaLabel="Resposta conclusiva ao manifestante"
                      minHeight={130}
                    />
                  </div>
                  <label>
                    Canal de envio
                    <select defaultValue="E-mail (carla.mendes@gmail.com)">
                      <option>E-mail (carla.mendes@gmail.com)</option>
                      <option>Portal (acompanhamento por protocolo)</option>
                    </select>
                  </label>
                </>
              )}

              {modal === "prorrogacao" && (
                <>
                  <label>
                    Novo prazo solicitado
                    <input defaultValue="27/11/2026 (+5 dias úteis)" />
                  </label>
                  <label>
                    Justificativa (vai para a fila do Administrador)
                    <textarea
                      rows={3}
                      placeholder="Descreva o motivo da prorrogação..."
                    />
                  </label>
                </>
              )}

              {modal === "emailManifestante" && (
                <>
                  <label>
                    Destinatário
                    <input defaultValue="carla.mendes@gmail.com" readOnly />
                  </label>
                  <label>
                    Assunto
                    <input defaultValue="Protocolo 2026-000123 · Atualização do atendimento" />
                  </label>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>
                      Mensagem
                    </div>
                    <RichTextEditor
                      resetKey="o4-email"
                      value={o4EmailHtml}
                      onChange={setO4EmailHtml}
                      ariaLabel="Mensagem ao manifestante"
                      minHeight={130}
                    />
                  </div>
                </>
              )}

              {modal === "obsInterna" && (
                <>
                  <label>
                    Nota interna (não visível ao manifestante)
                    <textarea
                      rows={4}
                      placeholder="Registre uma observação interna na linha do tempo..."
                    />
                  </label>
                </>
              )}

              {modal === "convidarTemp" && (
                <>
                  <label>
                    E-mail do colaborador temporário ou externo
                    <input placeholder="nome@empresa.com.br" />
                  </label>
                  <label>
                    Validade do acesso
                    <select defaultValue="7 dias">
                      <option>48 horas</option>
                      <option>7 dias</option>
                      <option>15 dias</option>
                    </select>
                  </label>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: "10px",
                      padding: "10px 12px",
                      borderRadius: "8px",
                      background: "#f8fafc",
                      border: "1px solid #e2e8f0",
                    }}
                  >
                    <span style={{ fontSize: "13px" }}>
                      Convite anterior: <b>julio.barros@go.empresa1.com.br</b> · token vencido
                    </span>
                    <button
                      type="button"
                      className="button secondary compact"
                      onClick={() => setO4ResentInvite(true)}
                    >
                      {o4ResentInvite ? "Reenviado (2h)" : "Reenviar convite"}
                    </button>
                  </div>
                </>
              )}

              {modal === "atribuirLote" && (
                <>
                  <p style={{ fontSize: "14px", margin: 0 }}>
                    Atribuir responsável para <b>{o2CheckedProts.length}</b> protocolo(s)
                    selecionado(s).
                  </p>
                  <label>
                    Responsável
                    <select
                      value={o2BulkAssignee}
                      onChange={(e) => setO2BulkAssignee(e.target.value)}
                    >
                      <option>Ana Paula</option>
                      <option>Diego Martins</option>
                      <option>Marina Queiroz</option>
                    </select>
                  </label>
                </>
              )}

              {modal === "r1NaoArea" && (
                <>
                  <label>
                    Qual área deveria responder? (opcional)
                    <input defaultValue="Unidade Financeira — Empresa 1/GO" />
                  </label>
                  <label>
                    Explique o motivo <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      defaultValue="A questão do reembolso é da área financeira. A capacitação só confirma vaga."
                    />
                  </label>
                </>
              )}

              {modal === "r1Prorrog" && (
                <>
                  <div className="two-cols">
                    <label>
                      Prazo atual
                      <input defaultValue="31/10/2026" readOnly />
                    </label>
                    <label>
                      Novo prazo sugerido
                      <input defaultValue="05/11/2026" />
                    </label>
                  </div>
                  <label>
                    Motivo <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      defaultValue="Aguardando a conciliação bancária do pagamento."
                    />
                  </label>
                </>
              )}

              {modal === "designarInv" && (
                <>
                  <label>
                    Investigador (sem conflito com o caso · RN-54)
                    <select defaultValue="Paulo Viana — Auditoria Interna">
                      <option>Paulo Viana — Auditoria Interna</option>
                      <option>Otávio Brandão — Comissão de Ética</option>
                    </select>
                  </label>
                  <p className="field-hint" style={{ margin: 0 }}>
                    O acesso termina automaticamente quando a apuração é concluída.
                  </p>
                </>
              )}

              {modal === "redistribuirDen" && (
                <>
                  <label>
                    Comissão de destino (RN-52)
                    <select defaultValue="Comissão de Ética da Empresa 1/MG">
                      <option>Comissão de Ética da Empresa 1/MG</option>
                      <option>Comissão de Ética da Empresa 1/BA</option>
                      <option>Comissão de diretoria</option>
                    </select>
                  </label>
                  <label>
                    Justificativa <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      defaultValue="Denunciado é empregado da unidade; redistribuição conforme fluxograma."
                    />
                  </label>
                </>
              )}

              {modal === "arquivarDen" && (
                <>
                  <label>
                    Justificativa <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      placeholder="Explique por que não há elementos para apurar..."
                    />
                  </label>
                  <label>
                    Texto de retorno ao denunciante
                    <textarea
                      rows={3}
                      defaultValue="Sua denúncia foi analisada pela Comissão de Ética e arquivada por falta de elementos para apuração."
                    />
                  </label>
                </>
              )}

              {modal === "duplaCustodia" && (
                <>
                  <label>
                    Justificativa <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      defaultValue="Analisar evidências anexadas para preparar o parecer da Comissão."
                    />
                  </label>
                  <div className="two-cols">
                    <label>
                      Segundo autorizador (RN-35)
                      <select defaultValue="Otávio Brandão — Comissão de Ética">
                        <option>Otávio Brandão — Comissão de Ética</option>
                        <option>Regina Matos — Presidente da Comissão</option>
                      </select>
                    </label>
                    <label>
                      Duração do acesso
                      <select defaultValue="8 horas">
                        <option>2 horas</option>
                        <option>4 horas</option>
                        <option>8 horas</option>
                      </select>
                    </label>
                  </div>
                </>
              )}

              {modal === "tratarAlerta" && (
                <>
                  <label>
                    Decisão
                    <select
                      value={g2AlertDecision}
                      onChange={(e) => setG2AlertDecision(e.target.value)}
                    >
                      <option>Justificado: desbloquear</option>
                      <option>Justificado: manter bloqueio até revisão</option>
                      <option>Uso indevido: encaminhar à Comissão de Ética</option>
                    </select>
                  </label>
                  <label>
                    Justificativa <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      required
                      placeholder="Informe a justificativa do tratamento deste alerta…"
                      value={g2AlertJustification}
                      onChange={(e) => {
                        setG2AlertJustification(e.target.value);
                        setG2AlertError("");
                      }}
                    />
                  </label>
                  {g2AlertError && (
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--red)" }}>{g2AlertError}</p>
                  )}
                </>
              )}

              {modal === "incidenteAnpd" && (
                <>
                  <label>
                    Descrição do incidente com dados pessoais <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      required
                      value={g2IncidentDesc}
                      onChange={(e) => {
                        setG2IncidentDesc(e.target.value);
                        setG2IncidentError("");
                      }}
                    />
                  </label>
                  <label>
                    Medidas imediatas adotadas
                    <textarea
                      rows={2}
                      defaultValue="Sessões revogadas e bloqueio preventivo aplicado."
                    />
                  </label>
                  <p className="field-hint" style={{ margin: 0 }}>
                    Prazo legal de comunicação à ANPD e aos titulares: <b>3 dias úteis</b> (RN-46).
                  </p>
                  {g2IncidentError && (
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--red)" }}>{g2IncidentError}</p>
                  )}
                </>
              )}

              {modal === "descartarFila" && (
                <>
                  <p style={{ margin: 0, fontSize: "13.5px", color: "#475569" }}>
                    A mensagem <b>{g2DiscardTargetId}</b> será removida da fila de reprocessamento.
                  </p>
                  <label>
                    Justificativa <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      required
                      placeholder="Informe o motivo do descarte…"
                      value={g2DiscardReason}
                      onChange={(e) => {
                        setG2DiscardReason(e.target.value);
                        setG2DiscardError("");
                      }}
                    />
                  </label>
                  {g2DiscardError && (
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--red)" }}>{g2DiscardError}</p>
                  )}
                </>
              )}

              {modal === "marcarMelhoria" && (
                <>
                  <div className="privacy-type-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                    <button
                      type="button"
                      className={o4ImprovTipo === "Pontual" ? "selected" : ""}
                      onClick={() => setO4ImprovTipo("Pontual")}
                    >
                      <strong>Pontual</strong>
                      <span>Ajuste específico no atendimento</span>
                    </button>
                    <button
                      type="button"
                      className={o4ImprovTipo === "Estruturante" ? "selected" : ""}
                      onClick={() => setO4ImprovTipo("Estruturante")}
                    >
                      <strong>Estruturante</strong>
                      <span>Mudança de processo ou sistema</span>
                    </button>
                  </div>
                  <label>
                    Tema <span className="req-star">*</span>
                    <input
                      value={o4ImprovTema}
                      placeholder="Ex.: Confirmação de inscrição"
                      onChange={(e) => {
                        setO4ImprovTema(e.target.value);
                        setO4ImprovErr("");
                      }}
                    />
                  </label>
                  <label>
                    Descrição curta <span className="req-star">*</span>
                    <textarea
                      rows={3}
                      placeholder="Descreva brevemente a oportunidade de melhoria identificada…"
                      value={o4ImprovDesc}
                      onChange={(e) => {
                        setO4ImprovDesc(e.target.value);
                        setO4ImprovErr("");
                      }}
                    />
                  </label>
                  <p className="field-hint" style={{ margin: 0 }}>
                    O caso fica marcado internamente como <b>“gerou melhoria”</b>. O cidadão não vê esta marcação.
                  </p>
                  {o4ImprovErr && (
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--red)" }}>{o4ImprovErr}</p>
                  )}
                </>
              )}

              {modal === "novoPlanoAcao" && (
                <>
                  <label>
                    O que fazer <span className="req-star">*</span>
                    <input
                      placeholder="Ex.: Automatizar envio de comprovante de matrícula"
                      value={o5NewPlanAcao}
                      onChange={(e) => {
                        setO5NewPlanAcao(e.target.value);
                        setO5NewPlanErr("");
                      }}
                    />
                  </label>
                  <div className="int-grid-2">
                    <label>
                      Responsável <span className="req-star">*</span>
                      <input
                        value={o5NewPlanResp}
                        onChange={(e) => setO5NewPlanResp(e.target.value)}
                      />
                    </label>
                    <label>
                      Prazo <span className="req-star">*</span>
                      <input
                        value={o5NewPlanPrazo}
                        onChange={(e) => setO5NewPlanPrazo(e.target.value)}
                      />
                    </label>
                  </div>
                  <label>
                    Status
                    <select
                      value={o5NewPlanStatus}
                      onChange={(e) =>
                        setO5NewPlanStatus(
                          e.target.value as "Não iniciado" | "Em andamento" | "Concluído"
                        )
                      }
                    >
                      <option value="Não iniciado">Não iniciado</option>
                      <option value="Em andamento">Em andamento</option>
                      <option value="Concluído">Concluído</option>
                    </select>
                  </label>
                  <div>
                    <div style={{ fontSize: "13px", fontWeight: 600, marginBottom: "6px" }}>
                      Manifestações vinculadas
                    </div>
                    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                      {o5MarkedItems.map((item) => {
                        const checked = o5NewPlanProts.includes(item.prot);
                        return (
                          <label key={item.prot} className="retaliation-check" style={{ margin: 0 }}>
                            <input
                              type="checkbox"
                              checked={checked}
                              onChange={(e) =>
                                setO5NewPlanProts((prev) =>
                                  e.target.checked
                                    ? [...prev, item.prot]
                                    : prev.filter((p) => p !== item.prot)
                                )
                              }
                            />
                            <span>
                              <b>{item.prot}</b> · {item.tema} ({item.tipo})
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                  {o5NewPlanErr && (
                    <p style={{ margin: 0, fontSize: "13px", color: "var(--red)" }}>{o5NewPlanErr}</p>
                  )}
                </>
              )}

              {modal === "bloqueioUsuario" && (
                <>
                  <label>
                    Usuário / Manifestante alvo
                    <input defaultValue="Carla Mendes de Souza (048.•••.•••-30)" />
                  </label>
                  <label>
                    Motivo da solicitação de bloqueio
                    <textarea
                      rows={3}
                      placeholder="Informe o motivo para análise da Administração..."
                    />
                  </label>
                </>
              )}

              {modal === "gerado" && (
                <p>
                  <b>ouvidoria_encerradas_out2026.csv</b> · 342 registros · 48 campos · 412 KB
                  gerado e registrado na trilha de auditoria.
                </p>
              )}

              {modal === "prorrogarAdm" && (
                <>
                  <p style={{ fontSize: "14px", color: "#475569", margin: 0 }}>
                    Pedido de <b>+5 dias</b> para a etapa <b>Análise de área</b>, solicitado por
                    Rafael Lima (Unidade de Capacitação).
                  </p>
                  <label>
                    Decisão <span className="req-star">*</span>
                    <select defaultValue="Aprovar prorrogação">
                      <option>Aprovar prorrogação (+5 dias)</option>
                      <option>Aprovar parcialmente (+2 dias)</option>
                      <option>Recusar e manter prazo original</option>
                    </select>
                  </label>
                  <label>
                    Justificativa na trilha <span className="req-star">*</span>
                    <textarea
                      rows={2}
                      defaultValue="Aguardando confirmação documental de turma presencial."
                    />
                  </label>
                </>
              )}

              {modal === "novoUsuario" && (
                <>
                  <div className="int-grid-2">
                    <label>
                      Nome completo <span className="req-star">*</span>
                      <input placeholder="Ex.: Mariana Souza" />
                    </label>
                    <label>
                      E-mail corporativo <span className="req-star">*</span>
                      <input placeholder="nome@go.empresa1.com.br" />
                    </label>
                  </div>
                  <div className="int-grid-2">
                    <label>
                      Perfil <span className="req-star">*</span>
                      <select defaultValue="Operador">
                        <option>Operador</option>
                        <option>Gestor</option>
                        <option>Interlocutor</option>
                        <option>Comissão de Ética</option>
                        <option>Investigador</option>
                      </select>
                    </label>
                    <label>
                      Unidade <span className="req-star">*</span>
                      <select defaultValue="Empresa 1/GO">
                        <option>Empresa 1/GO</option>
                        <option>Empresa 1/NA</option>
                        <option>Empresa 1/SP</option>
                      </select>
                    </label>
                  </div>
                </>
              )}

              {modal === "publicarForm" && (
                <>
                  <p style={{ fontSize: "14px", color: "#475569", margin: 0 }}>
                    A versão <b>v3.3</b> substituirá a <b>v3.2</b> apenas para novos protocolos.
                    Manifestações em andamento preservam a estrutura original.
                  </p>
                  <label>
                    Motivo da alteração <span className="req-star">*</span>
                    <textarea
                      rows={2}
                      defaultValue="Adicionado campo condicional de turma presencial para elogios e reclamações."
                    />
                  </label>
                </>
              )}

              {modal === "pubFluxo" && (
                <>
                  <p style={{ fontSize: "14px", color: "#475569", margin: 0 }}>
                    Publicar fluxo <b>v2.4</b>. Casos já abertos permanecem na versão <b>v2.3</b> até
                    o encerramento.
                  </p>
                  <label>
                    Registro de auditoria <span className="req-star">*</span>
                    <textarea
                      rows={2}
                      defaultValue="Ajuste no prazo de alerta preventivo de 3 para 2 dias."
                    />
                  </label>
                </>
              )}
            </div>

            <div className="int-modal-foot">
              <button className="button secondary compact" onClick={() => setModal(null)}>
                Fechar
              </button>
              {modal !== "notif" && modal !== "gerado" && (
                <button
                  className={`button ${modal === "converter" ? "red" : "primary"} compact`}
                  onClick={() => {
                    const m = modal;
                    if (m === "arquivar") {
                      if (archiveType === "Duplicada" && !archiveOriginalProt.trim()) {
                        setArchiveError("Informe o protocolo original para arquivar como duplicada.");
                        return;
                      }
                      if (!archiveReason.trim()) {
                        setArchiveError("Informe o motivo do arquivamento.");
                        return;
                      }
                      if (selectedTriage) {
                        setTriageItems((prev) =>
                          prev.map((item) =>
                            item.prot === selectedTriage.prot
                              ? {
                                  ...item,
                                  archivedAs: archiveType,
                                  archiveReason: archiveReason.trim(),
                                  originalProt:
                                    archiveType === "Duplicada"
                                      ? archiveOriginalProt.trim()
                                      : undefined,
                                }
                              : item
                          )
                        );
                      }
                      setModal(null);
                      return;
                    }
                    if (m === "desarquivar") {
                      if (!unarchiveReason.trim()) {
                        setUnarchiveError("Informe a justificativa obrigatória para desarquivar.");
                        return;
                      }
                      if (selectedTriage) {
                        setTriageItems((prev) =>
                          prev.map((item) =>
                            item.prot === selectedTriage.prot
                              ? {
                                  ...item,
                                  archivedAs: undefined,
                                  archiveReason: undefined,
                                  originalProt: undefined,
                                }
                              : item
                          )
                        );
                      }
                      setModal(null);
                      return;
                    }
                    setModal(null);
                    if (m === "converter") {
                      setRole("etica");
                      setScreen("D1");
                    } else if (m === "minuta") {
                      goPublic("rating");
                    } else if (m === "atribuirLote") {
                      setO2RespOverrides((prev) => {
                        const next = { ...prev };
                        o2CheckedProts.forEach((p) => {
                          next[p] = o2BulkAssignee;
                        });
                        return next;
                      });
                    } else if (m === "r1NaoArea") {
                      setR1Feedback("Demanda devolvida à Ouvidoria como 'Não é da minha área'.");
                    } else if (m === "r1Prorrog") {
                      setR1Feedback("Pedido de prorrogação enviado à fila do Administrador (RN-14).");
                    } else if (m === "designarInv") {
                      setD2ActionMsg("Investigador designado ao caso (RN-54).");
                    } else if (m === "redistribuirDen") {
                      setD2ActionMsg("Caso redistribuído para a Comissão selecionada (RN-52).");
                    } else if (m === "arquivarDen") {
                      setD2ActionMsg("Caso arquivado por falta de elementos (arquivada).");
                      setD2DecisionNote(
                        "Decidido em 03/11/2026 por Helena Costa: arquivada por falta de elementos.",
                      );
                    } else if (m === "duplaCustodia") {
                      setD2CustodyApproved(true);
                      setD2ActionMsg("Dupla custódia aprovada por 8 horas (RN-35).");
                    } else if (m === "tratarAlerta") {
                      if (!g2AlertJustification.trim()) {
                        setG2AlertError("Informe a justificativa obrigatória para tratar o alerta.");
                        setModal("tratarAlerta");
                        return;
                      }
                      setG2TreatedAlerts((prev) => ({
                        ...prev,
                        [g2ActiveAlert]: {
                          decision: g2AlertDecision,
                          justification: g2AlertJustification.trim(),
                        },
                      }));
                    } else if (m === "incidenteAnpd") {
                      if (!g2IncidentDesc.trim()) {
                        setG2IncidentError("Informe a descrição do incidente.");
                        setModal("incidenteAnpd");
                        return;
                      }
                      setG2Incidents((prev) => [
                        {
                          title: g2IncidentDesc.trim(),
                          date: "24/11/2026",
                          deadline: "27/11/2026 (3 dias úteis)",
                          businessDaysLeft: 3,
                        },
                        ...prev,
                      ]);
                    } else if (m === "descartarFila") {
                      if (!g2DiscardReason.trim()) {
                        setG2DiscardError("Informe a justificativa obrigatória para descartar.");
                        setModal("descartarFila");
                        return;
                      }
                      setG2FailedQueue((prev) =>
                        prev.map((item) =>
                          item.id === g2DiscardTargetId
                            ? {
                                ...item,
                                status: "Descartada",
                                justificativa: g2DiscardReason.trim(),
                              }
                            : item
                        )
                      );
                    } else if (m === "marcarMelhoria") {
                      if (!o4ImprovTema.trim() || !o4ImprovDesc.trim()) {
                        setO4ImprovErr("Preencha o tema e a descrição curta da melhoria.");
                        setModal("marcarMelhoria");
                        return;
                      }
                      const nextImprov = {
                        tipo: o4ImprovTipo,
                        tema: o4ImprovTema.trim(),
                        descricao: o4ImprovDesc.trim(),
                      };
                      setO4Improvement(nextImprov);
                      setO5MarkedItems((prev) => {
                        const rest = prev.filter((p) => p.prot !== "2026-000123");
                        return [
                          {
                            prot: "2026-000123",
                            tipo: nextImprov.tipo,
                            tema: nextImprov.tema,
                            descricao: nextImprov.descricao,
                            unidade: unit,
                            plano: "Confirmar inscrição em até 48 h",
                            marcadaEm: "03/11/2026",
                          },
                          ...rest,
                        ];
                      });
                    } else if (m === "novoPlanoAcao") {
                      if (!o5NewPlanAcao.trim() || !o5NewPlanResp.trim() || !o5NewPlanPrazo.trim()) {
                        setO5NewPlanErr("Preencha o que fazer, o responsável e o prazo.");
                        setModal("novoPlanoAcao");
                        return;
                      }
                      const acao = o5NewPlanAcao.trim();
                      setO5ActionPlans((prev) => [
                        {
                          id: `plan-${Date.now()}`,
                          acao,
                          status: o5NewPlanStatus,
                          tipo: "Estruturante",
                          tema: "Melhoria contínua",
                          responsavel: o5NewPlanResp.trim(),
                          prazo: o5NewPlanPrazo.trim(),
                          manifestacoes: o5NewPlanProts,
                          progresso:
                            o5NewPlanStatus === "Concluído"
                              ? "100%"
                              : o5NewPlanStatus === "Em andamento"
                                ? "60%"
                                : "0%",
                        },
                        ...prev,
                      ]);
                      if (o5NewPlanProts.length > 0) {
                        setO5MarkedItems((prev) =>
                          prev.map((item) =>
                            o5NewPlanProts.includes(item.prot)
                              ? { ...item, plano: acao }
                              : item
                          )
                        );
                      }
                    }
                  }}
                >
                  Confirmar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
