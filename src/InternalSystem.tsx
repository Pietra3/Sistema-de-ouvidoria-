import { useEffect, useRef, useState } from "react";
import { AdminScreens } from "./AdminScreens";
import { TablePagination } from "./TablePagination";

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
  Array<{ section: string; den?: boolean; items: Array<[string, string, string?]> }>
> = {
  operador: [
    {
      section: "OUVIDORIA",
      items: [
        ["O1", "Triagem", "12"],
        ["O2", "Caixa de entrada", "18"],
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
        ["O1", "Triagem", "12"],
        ["O2", "Caixa de entrada", "142"],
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
        ["R2", "Minhas demandas", "5"],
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
        ["D1", "Caixa de denúncias", "4"],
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
        ["D1", "Designados a mim", "2"],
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
        ["A1", "Organização e filas", "4"],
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
      items: [["G2", "Alertas técnicos", "1"]],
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
        ["G2", "Alertas de segurança", "3"],
        ["G3", "Anexos bloqueados"],
      ],
    },
    {
      section: "AJUDA",
      items: [["H1", "Central de ajuda"]],
    },
  ],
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
];

export function InternalSystem({
  goPublic,
  initialRole = "operador",
}: {
  goPublic: (page?: any) => void;
  initialRole?: RoleKey;
}) {
  const [role, setRole] = useState<RoleKey>(initialRole);
  const [screen, setScreen] = useState<string>(initialRole === "admin" ? "A1" : "O1");
  const [unit, setUnit] = useState("Empresa 1/GO");
  const [searchQuery, setSearchQuery] = useState("");
  const [modal, setModal] = useState<string | null>(null);
  const [triageFilter, setTriageFilter] = useState("Todos");
  const [triageItems, setTriageItems] = useState<TriageItem[]>(INITIAL_TRIAGE_ITEMS);
  const [selectedTriageProt, setSelectedTriageProt] = useState<string>(INITIAL_TRIAGE_ITEMS[0].prot);
  const [openedTriageProts, setOpenedTriageProts] = useState<string[]>([INITIAL_TRIAGE_ITEMS[0].prot]);
  const [triageQueueFilter, setTriageQueueFilter] = useState<
    "Tudo" | "Não lidos" | "Com arquivos" | "Com histórico CPF"
  >("Tudo");
  const [triageFilterMenuOpen, setTriageFilterMenuOpen] = useState(false);
  const [triageSortAsc, setTriageSortAsc] = useState(false);
  const [triageSortBy, setTriageSortBy] = useState<"Por Data" | "Por Canal">("Por Data");
  const [triageCheckedProts, setTriageCheckedProts] = useState<string[]>([]);
  const [showTriageHistory, setShowTriageHistory] = useState(false);
  const [o4MoreOpen, setO4MoreOpen] = useState(false);
  const [o4TimelineFilter, setO4TimelineFilter] = useState<"tudo" | "comunicacao">("tudo");
  const [o4AudioPlaying, setO4AudioPlaying] = useState(false);
  const [o3Channel, setO3Channel] = useState("Telefone · Central de Relacionamento 0800");
  const [o3Anon, setO3Anon] = useState(false);
  const [o3Relato, setO3Relato] = useState(
    "O cliente informa que agendou consultoria de precificação para 28/10 e o consultor não compareceu. Remarcou para 31/10 e novamente não houve atendimento. Pede um novo horário ainda nesta semana.",
  );
  const [inboxView, setInboxView] = useState("Minhas");
  const [o2TextFilter, setO2TextFilter] = useState("");
  const [o2UfFilter, setO2UfFilter] = useState("GO");
  const [o2ChannelFilter, setO2ChannelFilter] = useState("Todos");
  const [o2NatureFilter, setO2NatureFilter] = useState("Todas");
  const [o2CreatedPeriod, setO2CreatedPeriod] = useState("01/10/2026 – 03/11/2026");
  const [o2ClosedPeriod, setO2ClosedPeriod] = useState("");
  const [o2SlaAsc, setO2SlaAsc] = useState(true);
  const [o2CheckedProts, setO2CheckedProts] = useState<string[]>([]);
  const [archiveType, setArchiveType] = useState<"Spam" | "Duplicada">("Spam");
  const [d2Tab, setD2Tab] = useState<"a" | "e" | "n" | "c" | "h">("a");
  const [d3Conclusion, setD3Conclusion] = useState("Parcialmente procedente");
  const [a1Tab, setA1Tab] = useState<"f" | "e" | "u" | "p" | "t">("f");
  const [a2Tab, setA2Tab] = useState<"c" | "t" | "n" | "m" | "x">("c");
  const [a3Tab, setA3Tab] = useState<"f" | "p" | "c" | "d">("f");
  const [c1Tab, setC1Tab] = useState<"l" | "e" | "s" | "r">("l");
  const [h1Tab, setH1Tab] = useState<"op" | "gest" | "int" | "et">("op");

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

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

  const ACTIVE_SCREENS = new Set(["A1", "A2", "O1", "O2", "O3", "O4", "G3"]);

  const navigateScreen = (nextScreen: string) => {
    if (ACTIVE_SCREENS.has(nextScreen)) {
      setScreen(nextScreen);
    }
  };

  const handleRoleChange = (nextRole: RoleKey) => {
    setRole(nextRole);
    const firstActive = MENUS[nextRole]
      .flatMap((g) => g.items)
      .find(([id]) => ACTIVE_SCREENS.has(id))?.[0];
    const fallbackItem = MENUS[nextRole][0]?.items[0]?.[0];
    if (firstActive) {
      setScreen(firstActive);
    } else if (fallbackItem) {
      setScreen(fallbackItem);
    }
  };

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
    <div className="internal-layout">
      <aside className="internal-sidebar" aria-label="Menu do perfil">
        <div className="internal-brand-wrap">
          <button type="button" className="internal-logo-box" onClick={() => goPublic("home")}>
            LOGO DA EMPRESA
          </button>
          <p className="internal-brand-sub">Ouvidoria e Canal de Denúncias</p>
        </div>

        <nav className="internal-nav" aria-label="Menu principal interno">
          {MENUS[role].map((group) => (
            <div className="internal-nav-group" key={group.section}>
              <span className="internal-nav-section">{group.section}</span>
              {group.items.map(([id, label, badge]) => {
                const isActiveScreen = ACTIVE_SCREENS.has(id);
                return (
                  <button
                    key={id + label}
                    type="button"
                    disabled={!isActiveScreen}
                    title={!isActiveScreen ? "Tela inativa" : undefined}
                    className={`internal-nav-item ${screen === id ? "active" : ""} ${!isActiveScreen ? "inactive" : ""} ${group.den ? "den-item" : ""}`}
                    onClick={() => isActiveScreen && setScreen(id)}
                  >
                    <span>{label}</span>
                    {badge !== undefined && <span className="internal-nav-badge">{badge}</span>}
                  </button>
                );
              })}
            </div>
          ))}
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
            {ROLES.map(([k, l]) => (
              <option key={k} value={k}>
                Perfil: {l}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="internal-portal-switch"
            onClick={() => goPublic("home")}
          >
            ← Voltar ao Portal Público
          </button>
        </div>
      </aside>

      <div className="internal-main-area">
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
              disabled
              style={{ opacity: 0.45, cursor: "not-allowed" }}
              title="Central de ajuda inativa"
              aria-label="Central de ajuda inativa"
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
                    disabled
                    style={{ opacity: 0.45, cursor: "not-allowed" }}
                    title="Tela inativa"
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
          {!ACTIVE_SCREENS.has(screen) ? (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Tela inativa</h1>
                </div>
              </div>
              <section className="int-card">
                <p style={{ margin: 0, color: "#475569" }}>
                  Esta tela está inativa no momento. As telas ativas são: <b>A1</b> (Organização e
                  usuários), <b>A2</b> (Formulários e classificação), <b>O1</b> (Triagem),{" "}
                  <b>O2</b> (Caixa de entrada), <b>O3</b> (Registrar atendimento), <b>O4</b>{" "}
                  (Tratamento) e <b>G3</b> (Anexos bloqueados).
                </p>
              </section>
            </div>
          ) : (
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
                                onClick={() => setModal("arquivar")}
                              >
                                Arquivar (spam/duplicada)
                              </button>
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
              { tone: "r", sla: "Vencida há 1 dia", slaDays: -1, prot: "2026-000098", ch: "E-mail", nat: "Reclamação", cat: "Financeiro › Cobranças", person: "João Pedro Alves", status: "Aguardando área", resp: "Ana Paula" },
              { tone: "y", sla: "3 dias úteis", slaDays: 3, prot: "2026-000117", ch: "WhatsApp", nat: "Solicitação", cat: "Atendimento › 2ª via", person: "Anônimo", status: "Aguardando manifestante", resp: "Ana Paula" },
              { tone: "g", sla: "8 dias úteis", slaDays: 8, prot: "2026-000126", ch: "Portal", nat: "Sugestão", cat: "Eventos › Programação", person: "Renata Lopes", status: "Em tratamento", resp: "Diego Martins" },
              { tone: "g", sla: "9 dias úteis", slaDays: 9, prot: "2026-000128", ch: "Telefone 0800", nat: "Reclamação", cat: "Consultoria › Agendamento", person: "Marcelo Vieira", status: "Aguardando área", resp: "Ana Paula" },
              { tone: "g", sla: "11 dias úteis", slaDays: 11, prot: "2026-000129", ch: "Presencial", nat: "Elogio", cat: "Atendimento › Presencial", person: "Sônia Ramos", status: "Em tratamento", resp: "Diego Martins" },
              { tone: "g", sla: "12 dias úteis", slaDays: 12, prot: "2026-000130", ch: "Portal", nat: "Consulta ao Código de Ética", cat: "Conduta › Brindes", person: "Felipe Andrade", status: "Em tratamento", resp: "Ana Paula" },
              { tone: "g", sla: "14 dias úteis", slaDays: 14, prot: "2026-000131", ch: "Portal", nat: "Reclamação", cat: "Capacitação › Inscrição", person: "Lívia Castro", status: "Em tratamento", resp: "" },
              { tone: "g", sla: "17 dias", slaDays: 17, prot: "2026-000123", ch: "Portal", nat: "Reclamação", cat: "Capacitação › Inscrição", person: "Carla Mendes de Souza", status: "Minuta recebida", resp: "Ana Paula" },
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
                if (o2ChannelFilter !== "Todos" && r.ch !== o2ChannelFilter) return false;
                if (o2NatureFilter !== "Todas" && r.nat !== o2NatureFilter) return false;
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
                      Triagem (12)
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

                <section className="o2-filter-bar">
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
                  <div className="o2-date-input-wrap" title="Período de cadastro">
                    <span className="material-symbols-outlined">calendar_today</span>
                    <input
                      aria-label="Período de cadastro"
                      placeholder="Cadastro: dd/mm – dd/mm"
                      value={o2CreatedPeriod}
                      onChange={(e) => setO2CreatedPeriod(e.target.value)}
                    />
                  </div>
                  <div className="o2-date-input-wrap" title="Período de conclusão">
                    <span className="material-symbols-outlined">event_available</span>
                    <input
                      aria-label="Período de conclusão"
                      placeholder="Conclusão: dd/mm – dd/mm"
                      value={o2ClosedPeriod}
                      onChange={(e) => setO2ClosedPeriod(e.target.value)}
                    />
                  </div>
                  <button
                    type="button"
                    className="button primary compact"
                    onClick={() => setO2TextFilter((v) => v)}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: "16px", marginRight: "4px" }}>
                      filter_list
                    </span>
                    Filtrar
                  </button>
                  <button
                    type="button"
                    className="button secondary compact"
                    onClick={() => {
                      setO2TextFilter("");
                      setO2UfFilter("GO");
                      setO2ChannelFilter("Todos");
                      setO2NatureFilter("Todas");
                      setO2CreatedPeriod("");
                      setO2ClosedPeriod("");
                      setInboxView("Minhas");
                    }}
                  >
                    Limpar
                  </button>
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
                          <button type="button" className="button secondary compact">
                            Atribuir responsável
                          </button>
                          <button
                            type="button"
                            className="button secondary compact"
                            onClick={() => setScreen("F3")}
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

              <div className="int-grid-aside">
                <div className="o3-main-stack">
                  <section className="int-card o3-section-card">
                    <div className="o3-section-head">
                      <span className="o3-section-title">1. ORIGEM E CLASSIFICAÇÃO</span>
                      <span className="field-hint">* Campos obrigatórios</span>
                    </div>
                    <div className="two-cols">
                      <label>
                        Canal de entrada <span className="req-star">*</span>
                        <select
                          value={o3Channel}
                          onChange={(e) => setO3Channel(e.target.value)}
                        >
                          <option>Telefone · Central de Relacionamento 0800</option>
                          <option>Presencial</option>
                          <option>Central Nacional</option>
                          <option>Reclame Aqui</option>
                          <option>Carta</option>
                          <option>Redes sociais</option>
                        </select>
                      </label>
                      <label>
                        Data original do recebimento <span className="req-star">*</span>
                        <input defaultValue="03/11/2026 09:12" />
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

                  <section className="int-card o3-section-card">
                    <div className="o3-section-head">
                      <span className="o3-section-title">2. IDENTIFICAÇÃO DO MANIFESTANTE</span>
                      <label className="o3-anon-toggle">
                        <input
                          type="checkbox"
                          checked={o3Anon}
                          onChange={(e) => setO3Anon(e.target.checked)}
                        />
                        <span>Manifestante pediu anonimato</span>
                      </label>
                    </div>
                    <div className="two-cols">
                      <label>
                        CPF do manifestante
                        <input
                          defaultValue="315.207.664-08"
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
                    {!o3Anon && (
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
                  </section>

                  <section className="int-card o3-section-card">
                    <div className="o3-section-head">
                      <span className="o3-section-title">
                        3. RELATO DA MANIFESTAÇÃO <span className="req-star">*</span>
                      </span>
                      <span className="field-hint">{o3Relato.length} caracteres</span>
                    </div>
                    <textarea
                      aria-label="Relato da manifestação"
                      rows={4}
                      value={o3Relato}
                      onChange={(e) => setO3Relato(e.target.value)}
                    />
                    <label className="retaliation-check">
                      <input type="checkbox" defaultChecked />
                      <span>Manifestante autorizou contato (LGPD)</span>
                    </label>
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
                      <dd>
                        {o3Channel.includes("Telefone") ? "Telefone · 0800" : o3Channel}
                      </dd>
                      <dt>Registro</dt>
                      <dd>03/11/2026 09:26</dd>
                    </dl>
                  </section>

                  <section className="int-card o3-section-card">
                    <div className="o3-section-head">
                      <h3 style={{ margin: 0, fontSize: "14px" }}>Anexos</h3>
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
                    <span className="material-symbols-outlined" style={{ fontSize: "16px", marginRight: "6px" }}>
                      check_circle
                    </span>
                    Revisar minuta
                  </button>
                  <button
                    type="button"
                    className="button secondary compact"
                    onClick={() => setModal("encerrar")}
                  >
                    <span className="material-symbols-outlined" style={{ fontSize: "16px", marginRight: "6px" }}>
                      task_alt
                    </span>
                    Encerrar com resposta conclusiva
                  </button>
                  <div className="o4-more-wrap">
                    <button
                      type="button"
                      className="button secondary compact"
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
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("encaminhar");
                          }}
                        >
                          <span className="material-symbols-outlined">send</span>
                          Encaminhar para área
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("complemento");
                          }}
                        >
                          <span className="material-symbols-outlined">chat</span>
                          Pedir complemento
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("prorrogacao");
                          }}
                        >
                          <span className="material-symbols-outlined">schedule</span>
                          Pedir prorrogação de prazo
                        </button>
                        <div className="o4-more-divider" role="separator" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("emailManifestante");
                          }}
                        >
                          <span className="material-symbols-outlined">mail</span>
                          Enviar e-mail ao manifestante
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("obsInterna");
                          }}
                        >
                          <span className="material-symbols-outlined">sticky_note_2</span>
                          Observação interna
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("convidarTemp");
                          }}
                        >
                          <span className="material-symbols-outlined">person_add</span>
                          Convidar usuário temporário ou externo
                        </button>
                        <div className="o4-more-divider" role="separator" />
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setScreen("O5");
                          }}
                        >
                          <span className="material-symbols-outlined">lightbulb</span>
                          Marcar melhoria
                        </button>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => {
                            setO4MoreOpen(false);
                            setModal("bloqueioUsuario");
                          }}
                        >
                          <span className="material-symbols-outlined">block</span>
                          Pedir bloqueio de usuário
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
                          <span className="material-symbols-outlined">warning</span>
                          Converter em denúncia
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
                </div>
                <div className="button-row">
                  <button className="button secondary compact" onClick={() => setScreen("F2")}>
                    Relatório de Melhorias 2026
                  </button>
                  <button className="button primary compact">Novo plano de ação</button>
                </div>
              </div>

              <div className="how-grid">
                {[
                  [
                    "Confirmar inscrição em até 48 h",
                    "Em andamento",
                    "Estruturante · Capacitação",
                    "Juliana Prado · Capacitação GO",
                    "15/12/2026",
                    "14 vinculadas",
                    "60%",
                  ],
                  [
                    "Roteiro da Central para turmas lotadas",
                    "Concluído",
                    "Pontual · Atendimento",
                    "Central de Relacionamento",
                    "30/10/2026",
                    "6 vinculadas",
                    "100%",
                  ],
                  [
                    "Estorno automático em cobrança dupla",
                    "Não iniciado",
                    "Estruturante · Financeiro",
                    "Unidade Financeira Nacional",
                    "31/03/2027",
                    "9 vinculadas",
                    "0%",
                  ],
                ].map(([title, status, kind, resp, deadline, count, pct]) => (
                  <section className="int-card" key={title}>
                    <div className="int-toolbar" style={{ marginBottom: "8px" }}>
                      <strong style={{ fontSize: "16px" }}>{title}</strong>
                      <span className="int-badge green">{status}</span>
                    </div>
                    <p className="field-hint" style={{ marginBottom: "10px" }}>
                      {kind}
                    </p>
                    <dl className="privacy-dl" style={{ gridTemplateColumns: "100px 1fr", gap: "6px 10px" }}>
                      <dt>Responsável</dt>
                      <dd>{resp}</dd>
                      <dt>Prazo</dt>
                      <dd>{deadline}</dd>
                      <dt>Manifestações</dt>
                      <dd>{count}</dd>
                    </dl>
                    <div className="int-toolbar" style={{ marginTop: "12px", fontSize: "12.5px" }}>
                      <span>Progresso</span>
                      <b>{pct}</b>
                    </div>
                    <div className="int-progress-bar">
                      <div style={{ width: pct }} />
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
                      <th>UNIDADE</th>
                      <th>PLANO DE AÇÃO</th>
                      <th>MARCADA EM</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="clickable-row" onClick={() => setScreen("O4")}>
                      <td className="protocol-number">2026-000123</td>
                      <td>Estruturante</td>
                      <td>Confirmação de inscrição</td>
                      <td>Empresa 1/GO</td>
                      <td>Confirmar inscrição em até 48 h</td>
                      <td>03/11/2026</td>
                    </tr>
                    <tr>
                      <td className="protocol-number">2026-000087</td>
                      <td>Estruturante</td>
                      <td>Confirmação de inscrição</td>
                      <td>Empresa 1/GO</td>
                      <td>Confirmar inscrição em até 48 h</td>
                      <td>20/10/2026</td>
                    </tr>
                    <tr>
                      <td className="protocol-number">2026-000064</td>
                      <td>Pontual</td>
                      <td>Turma lotada</td>
                      <td>Empresa 1/GO</td>
                      <td>Roteiro da Central para turmas lotadas</td>
                      <td>08/10/2026</td>
                    </tr>
                  </tbody>
                </table>
                <TablePagination />
              </div>
            </div>
          )}

          {/* ================= R1 & R2: RESPOSTA DA ÁREA ================= */}
          {screen === "R1" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1 className="protocol-number">2026-000123</h1>
                </div>
                <span className="int-sem y">
                  <i /> Responder até 31/10/2026 · 1 dia útil
                </span>
              </div>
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
                </div>
                <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <h3>Minuta de resposta</h3>
                  <textarea
                    rows={6}
                    defaultValue="Confirmamos a vaga da manifestante na turma Empretec de 18 a 23/11. O pagamento foi localizado: o boleto foi compensado em 03/10 na conta do convênio e já foi conciliado. A confirmação foi reenviada para carla.mendes@gmail.com hoje."
                  />
                  <div className="button-row" style={{ justifyContent: "flex-end" }}>
                    <button className="button secondary compact">Não é da minha área</button>
                    <button className="button secondary compact">Pedir prorrogação</button>
                    <button className="button primary compact" onClick={() => setScreen("O4")}>
                      Devolver à Ouvidoria
                    </button>
                  </div>
                </section>
              </div>
            </div>
          )}

          {screen === "R2" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Minhas demandas</h1>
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
                    <tr className="clickable-row" onClick={() => setScreen("R1")}>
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
                    <tr className="clickable-row" onClick={() => setScreen("R1")}>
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
                  </tbody>
                </table>
                <TablePagination />
              </div>
            </div>
          )}

          {/* ================= D1..D4: CANAL DE DENÚNCIAS INTERNO ================= */}
          {screen === "D1" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1 style={{ color: "var(--red)" }}>Caixa de denúncias</h1>
                </div>
              </div>
              <div className="int-views-row">
                {[
                  ["4", "Novas"],
                  ["9", "Em apuração"],
                  ["2", "Prazo vencendo"],
                  ["3", "Críticas"],
                  ["61", "Encerradas"],
                ].map(([n, l], idx) => (
                  <button
                    key={l}
                    type="button"
                    className={`int-view-card ${idx === 0 ? "active" : ""}`}
                  >
                    <b>{n}</b>
                    <span>{l}</span>
                  </button>
                ))}
              </div>
              <div className="complaint-notice" style={{ marginTop: 0 }}>
                <span>
                  Casos em que você tem conflito de interesse não aparecem nesta lista, na busca,
                  nos contadores nem nos relatórios.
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
                    <tr className="clickable-row" onClick={() => setScreen("D2")}>
                      <td>
                        <span className="int-sem g">
                          <i /> 60 dias · 02/01/2027
                        </span>
                      </td>
                      <td className="protocol-number">2026-000140</td>
                      <td>
                        <span className="int-badge red">Alta</span>
                      </td>
                      <td>Licitações e contratos</td>
                      <td>Empresa 1/BA</td>
                      <td>03/11/2026</td>
                      <td>Helena Costa</td>
                    </tr>
                    <tr className="clickable-row" onClick={() => setScreen("D4")}>
                      <td>
                        <span className="int-sem y">
                          <i /> 5 dias · 08/11/2026
                        </span>
                      </td>
                      <td className="protocol-number">2026-000091</td>
                      <td>
                        <span className="int-badge">Média</span>
                      </td>
                      <td>Assédio moral</td>
                      <td>Empresa 1/MG</td>
                      <td>02/09/2026</td>
                      <td>Helena Costa</td>
                    </tr>
                  </tbody>
                </table>
                <TablePagination />
              </div>
            </div>
          )}

          {screen === "D2" && (
            <div className="int-page">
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
                    2026-000140
                  </h1>
                </div>
                <div className="button-row">
                  <button className="button red compact" onClick={() => setScreen("D3")}>
                    Registrar resultado da apuração
                  </button>
                </div>
              </div>
              <section className="int-card">
                <strong style={{ color: "var(--red)" }}>
                  Relato original · não pode ser editado
                </strong>
                <p style={{ marginTop: "8px" }}>
                  Desde agosto, as cotações para eventos da Empresa 1/BA chegam sempre com as mesmas
                  três empresas e a Alfa Eventos vence todas. Vi mensagens em que o coordenador pede
                  à Alfa para mandar as outras duas propostas com valores maiores.
                </p>
              </section>
              <div className="adm-underline-tabs">
                {[
                  ["a", "Análise"],
                  ["e", "Evidências (3)"],
                  ["n", "Notas investigativas (2)"],
                  ["c", "Comunicação"],
                  ["h", "Histórico"],
                ].map(([k, l]) => (
                  <button
                    key={k}
                    type="button"
                    className={d2Tab === k ? "active denuncias-tab" : "denuncias-tab"}
                    onClick={() => setD2Tab(k as any)}
                  >
                    {l}
                  </button>
                ))}
              </div>
              <section className="int-card">
                {d2Tab === "a" && (
                  <div className="two-cols">
                    <div>
                      <h3>Classificação e risco</h3>
                      <dl className="privacy-dl" style={{ gridTemplateColumns: "140px 1fr", marginTop: "10px" }}>
                        <dt>Tema</dt>
                        <dd>Licitações, contratos e parcerias</dd>
                        <dt>Prioridade</dt>
                        <dd>
                          <b>Alta (Nota 78)</b>
                        </dd>
                        <dt>Status</dt>
                        <dd>Em apuração</dd>
                      </dl>
                    </div>
                    <div>
                      <h3>Pessoas envolvidas</h3>
                      <p className="field-hint" style={{ marginTop: "8px" }}>
                        Marcos A. Ferreira (Gerência · Empresa 1/BA — vinculado e bloqueado de ver o
                        caso) · Alfa Eventos Ltda. (Terceiro)
                      </p>
                    </div>
                  </div>
                )}
                {d2Tab !== "a" && (
                  <p>
                    Conteúdo da aba selecionada com cadeia de custódia SHA-256 e sigilo restrito à
                    Comissão de Ética.
                  </p>
                )}
              </section>
            </div>
          )}

          {screen === "D3" && (
            <div className="int-page">
              <div className="int-page-head">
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
                  <h1 style={{ color: "var(--red)" }}>Resultado da apuração · 2026-000140</h1>
                </div>
              </div>
              <div className="two-cols">
                <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <h3>Conclusão</h3>
                  <div className="privacy-type-grid">
                    {["Procedente", "Parcialmente procedente", "Improcedente"].map((opt) => (
                      <button
                        key={opt}
                        type="button"
                        className={d3Conclusion === opt ? "selected" : ""}
                        onClick={() => setD3Conclusion(opt)}
                      >
                        <strong>{opt}</strong>
                      </button>
                    ))}
                  </div>
                  <label>
                    Providências
                    <textarea
                      rows={4}
                      defaultValue="Anulação da cotação de setembro e nova contratação por pregão. Revisão do processo de cotação de eventos na Empresa 1/BA."
                    />
                  </label>
                </section>
                <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <h3>Feedback ao denunciante</h3>
                  <label>
                    Texto público (lido pelo protocolo)
                    <textarea
                      rows={4}
                      defaultValue="Sua denúncia foi apurada e considerada parcialmente procedente. Foram adotadas medidas administrativas e o processo de contratação foi revisto."
                    />
                  </label>
                  <button className="button red" onClick={() => setScreen("D1")}>
                    Registrar resultado e encerrar
                  </button>
                </section>
              </div>
            </div>
          )}

          {screen === "D4" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1 style={{ color: "var(--red)" }}>Revelação de identidade · 2026-000091</h1>
                </div>
              </div>
              <div className="two-cols">
                <section className="int-card">
                  <h3>Identificação do denunciante</h3>
                  <dl className="privacy-dl" style={{ gridTemplateColumns: "120px 1fr", marginTop: "12px" }}>
                    <dt>Nome</dt>
                    <dd>••••••••• ••••••</dd>
                    <dt>CPF</dt>
                    <dd>•••.•••.•••-••</dd>
                    <dt>E-mail</dt>
                    <dd>•••••@•••••</dd>
                  </dl>
                </section>
                <section className="int-card">
                  <h3>Pedido em aberto</h3>
                  <p style={{ marginTop: "8px" }}>
                    Pedido enviado em 05/11/2026 por Helena Costa. Prazo para resposta do
                    denunciante: 12/11/2026.
                  </p>
                </section>
              </div>
            </div>
          )}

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
                  <button className="button primary compact" onClick={() => setScreen("F3")}>
                    Exportar este relatório
                  </button>
                </div>
              </div>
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
              <div className="int-grid-aside">
                <section className="int-card">
                  <h3>Campos selecionados (48 de 48)</h3>
                  <p className="field-hint" style={{ marginTop: "8px" }}>
                    Identificação (5), Classificação (4), Prazos e status (5), Manifestante (7),
                    Encaminhamentos (4) e Pesquisa de satisfação (3).
                  </p>
                </section>
                <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                  <h3>Formato</h3>
                  <div className="two-cols">
                    <div className="int-card" style={{ borderColor: "var(--green)", background: "#e9f8ef" }}>
                      <b>CSV</b>
                      <p className="field-hint">UTF-8, separador ;</p>
                    </div>
                    <div className="int-card">
                      <b>XLSX</b>
                      <p className="field-hint">Planilha Excel</p>
                    </div>
                  </div>
                  <button className="button primary full" onClick={() => setModal("gerado")}>
                    Gerar arquivo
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
              <section className="int-card">
                <h3>Tabela: manifestacao (48 campos)</h3>
                <p className="field-hint" style={{ marginTop: "6px" }}>
                  Endpoint OData: https://api.ouvidoria.empresa1.com.br/bi/v1/odata
                </p>
              </section>
            </div>
          )}

          {/* ================= G1, G2, G3: AUDITORIA ================= */}
          {screen === "G1" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Trilha de auditoria</h1>
                </div>
              </div>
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
                    <tr>
                      <td className="protocol-number">03/11 10:52:07</td>
                      <td>Ana Paula Ribeiro</td>
                      <td>Exportação</td>
                      <td>342 registros · CSV</td>
                      <td>—</td>
                    </tr>
                    <tr>
                      <td className="protocol-number">03/11 11:02:44</td>
                      <td>Helena Costa</td>
                      <td>Visualização de denúncia</td>
                      <td className="protocol-number">2026-000140</td>
                      <td>—</td>
                    </tr>
                    <tr>
                      <td className="protocol-number">23/10 09:05:12</td>
                      <td>Ana Paula Ribeiro</td>
                      <td>Alteração de classificação</td>
                      <td className="protocol-number">2026-000123</td>
                      <td>Cursos online → Cursos presenciais</td>
                    </tr>
                  </tbody>
                </table>
                <TablePagination />
              </div>
            </div>
          )}

          {screen === "G2" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Alertas de segurança</h1>
                </div>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                {[
                  [
                    "Exportação em massa",
                    "Diego Martins exportou 6.420 registros em 4 minutos",
                    "03/11 10:14",
                    "Bloqueio automático aplicado",
                  ],
                  [
                    "Consultas seguidas a denúncias sigilosas",
                    "Usuário de Empresa 1/MG abriu 12 denúncias em 40 minutos",
                    "03/11 09:30",
                    "Bloqueio automático aplicado",
                  ],
                  [
                    "Acesso fora do horário",
                    "Carlos Eduardo Pinto acessou às 02:14",
                    "03/11 02:14",
                    "Aguardando justificativa",
                  ],
                ].map(([t, d, w, s]) => (
                  <article className="int-card int-toolbar" key={t}>
                    <div>
                      <b>{t}</b> <span className="field-hint">· {w}</span>
                      <p style={{ margin: "4px 0" }}>{d}</p>
                      <span className="field-hint">{s}</span>
                    </div>
                    <button className="button primary compact">Tratar</button>
                  </article>
                ))}
              </div>
            </div>
          )}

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
          {ACTIVE_SCREENS.has(screen) && ["A1", "A2"].includes(screen) && (
            <AdminScreens screen={screen} setScreen={navigateScreen} setModal={setModal} />
          )}

          {screen === "C1" && (
            <div className="int-page">
              <div className="int-page-head">
                <div>
                  <h1>Campanhas de e-mail</h1>
                </div>
              </div>
              <section className="int-card">
                <p>
                  Módulo <b>C1</b> ativo e padronizado no sistema interno da Ouvidoria Empresa 1.
                </p>
              </section>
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
                {[
                  ["Vídeo", "Triagem e classificação", "6 min"],
                  ["Manual", "Tratamento da manifestação", "32 páginas"],
                  ["Guia rápido", "Encaminhar e revisar minutas", "2 páginas"],
                ].map(([type, title, duration]) => (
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
                {modal === "arquivar" && "Arquivar · 2026-000135"}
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
                      onClick={() => setArchiveType("Spam")}
                    >
                      <strong>Spam</strong>
                      <span>Sem e-mail nem pesquisa ao cidadão</span>
                    </button>
                    <button
                      type="button"
                      className={archiveType === "Duplicada" ? "selected" : ""}
                      onClick={() => setArchiveType("Duplicada")}
                    >
                      <strong>Duplicada</strong>
                      <span>E-mail com o protocolo original, sem pesquisa</span>
                    </button>
                  </div>
                  <label>
                    Protocolo original (se duplicada)
                    <input placeholder="2026-000000" />
                  </label>
                  <label>
                    Motivo <span className="req-star">*</span>
                    <textarea rows={2} defaultValue="Mensagem sem relação com a Empresa 1." />
                  </label>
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
                  <textarea
                    rows={6}
                    defaultValue={
                      "Olá, Carla.\n\nA Unidade de Capacitação da Empresa 1/GO confirmou que sua vaga na turma Empretec de 18 a 23/11 foi garantida. O valor não será cobrado de novo e a confirmação foi enviada para o seu e-mail.\n\nPedimos desculpas pela demora no retorno da Central.\n\nOuvidoria Empresa 1/GO"
                    }
                  />
                </>
              )}

              {modal === "encaminhar" && (
                <>
                  <div className="two-cols">
                    <label>
                      Área <span className="req-star">*</span>
                      <select defaultValue="Unidade de Capacitação — Empresa 1/GO">
                        <option>Unidade de Capacitação — Empresa 1/GO</option>
                        <option>Unidade Financeira — Empresa 1/GO</option>
                      </select>
                    </label>
                    <label>
                      Interlocutor <span className="req-star">*</span>
                      <select defaultValue="Rafael Lima">
                        <option>Rafael Lima</option>
                        <option>Juliana Prado</option>
                      </select>
                    </label>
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
                  <label>
                    Resposta conclusiva ao manifestante
                    <textarea
                      rows={4}
                      defaultValue="Prezada Carla, confirmamos a sua vaga na turma de 18 a 23/11 e o comprovante de matrícula já está disponível."
                    />
                  </label>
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
                  <label>
                    Mensagem
                    <textarea rows={4} placeholder="Escreva a mensagem ao manifestante..." />
                  </label>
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
                    setModal(null);
                    if (m === "converter") {
                      setRole("etica");
                      setScreen("D1");
                    } else if (m === "minuta") {
                      goPublic("rating");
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
