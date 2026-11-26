import { useState, type FormEvent } from "react";
import { TablePagination } from "./TablePagination";

type OrgUnit = {
  id: string;
  name: string;
  sigla: string;
  parentId: string | null;
  responsavel: string;
  operadores: number;
  interlocutores: number;
};

const INITIAL_ORG_UNITS: OrgUnit[] = [
  {
    id: "empresa1-nacional",
    name: "Empresa 1 Nacional",
    sigla: "EMPRESA 1 NACIONAL",
    parentId: null,
    responsavel: "Patrícia Nogueira",
    operadores: 5,
    interlocutores: 9,
  },
  {
    id: "ouvidoria-nacional",
    name: "Ouvidoria Nacional",
    sigla: "OUVIDORIA-NAC",
    parentId: "empresa1-nacional",
    responsavel: "Ana Paula Ribeiro",
    operadores: 3,
    interlocutores: 2,
  },
  {
    id: "comissao-etica",
    name: "Comissão de Ética Nacional",
    sigla: "CETICA-NAC",
    parentId: "empresa1-nacional",
    responsavel: "Helena Vasconcelos",
    operadores: 2,
    interlocutores: 4,
  },
  {
    id: "empresa1-go",
    name: "Empresa 1/GO",
    sigla: "EMPRESA 1-GO",
    parentId: "empresa1-nacional",
    responsavel: "Patrícia Nogueira",
    operadores: 5,
    interlocutores: 9,
  },
  {
    id: "ouvidoria-go",
    name: "Ouvidoria GO",
    sigla: "OUVIDORIA-GO",
    parentId: "empresa1-go",
    responsavel: "Ana Paula Ribeiro",
    operadores: 2,
    interlocutores: 1,
  },
  {
    id: "cap-go",
    name: "Unidade de Capacitação",
    sigla: "CAP-GO",
    parentId: "empresa1-go",
    responsavel: "Rafael Lima",
    operadores: 1,
    interlocutores: 3,
  },
  {
    id: "fin-go",
    name: "Unidade Financeira",
    sigla: "FIN-GO",
    parentId: "empresa1-go",
    responsavel: "Marina Queiroz",
    operadores: 1,
    interlocutores: 2,
  },
  {
    id: "rel-go",
    name: "Central de Relacionamento",
    sigla: "REL-GO",
    parentId: "empresa1-go",
    responsavel: "Paulo Henrique Sá",
    operadores: 1,
    interlocutores: 3,
  },
  {
    id: "empresa1-ba",
    name: "Empresa 1/BA",
    sigla: "EMPRESA 1-BA",
    parentId: "empresa1-nacional",
    responsavel: "Marcos Vinicius",
    operadores: 4,
    interlocutores: 7,
  },
  {
    id: "empresa1-sp",
    name: "Empresa 1/SP",
    sigla: "EMPRESA 1-SP",
    parentId: "empresa1-nacional",
    responsavel: "Camila Ferreira",
    operadores: 6,
    interlocutores: 13,
  },
];

type TempUser = {
  id: string;
  name: string;
  email: string;
  delegacao: string;
  permissao?: string;
  validUntil: string;
};

const INITIAL_TEMP_USERS: TempUser[] = [
  {
    id: "temp-1",
    name: "Fernanda Rocha",
    email: "fernanda@consultoriarocha.com.br",
    delegacao: "2026-000128",
    permissao: "Responder parecer técnico",
    validUntil: "2026-11-20",
  },
  {
    id: "temp-2",
    name: "Júlio Barros",
    email: "julio.barros@go.empresa1.com.br",
    delegacao: "2026-000098",
    permissao: "Somente leitura no protocolo",
    validUntil: "2026-11-25",
  },
];

function getValidityColor(isoDate: string): "g" | "y" | "r" {
  const [y, m, d] = isoDate.split("-").map(Number);
  if (!y || !m || !d) return "g";
  const target = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
  if (diffDays <= 1) return "r";
  if (diffDays === 2) return "y";
  return "g";
}

function formatBrDate(isoDate: string): string {
  const [y, m, d] = isoDate.split("-");
  if (!y || !m || !d) return isoDate;
  return `${d}/${m}/${y}`;
}

function normalizeSearch(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

type AdminUser = {
  id: string;
  name: string;
  email: string;
  profile: string;
  units: string;
  login: string;
  status: "Ativo" | "Convite enviado" | "Convite vencido" | "Desativado (lógico)";
};

const INITIAL_ADMIN_USERS: AdminUser[] = [
  {
    id: "usr-1",
    name: "Ana Paula Ribeiro",
    email: "ana.paula.ribeiro@go.empresa1.com.br",
    profile: "Operador",
    units: "Empresa 1/GO",
    login: "Entra ID",
    status: "Ativo",
  },
  {
    id: "usr-2",
    name: "Diego Martins",
    email: "diego.martins@go.empresa1.com.br",
    profile: "Operador",
    units: "Empresa 1/GO, Empresa 1/DF",
    login: "Entra ID",
    status: "Ativo",
  },
  {
    id: "usr-3",
    name: "Rafael Lima",
    email: "rafael.lima@go.empresa1.com.br",
    profile: "Interlocutor",
    units: "Capacitação GO",
    login: "Entra ID",
    status: "Ativo",
  },
  {
    id: "usr-4",
    name: "Juliana Prado",
    email: "juliana.prado@go.empresa1.com.br",
    profile: "Interlocutor",
    units: "Capacitação GO",
    login: "Senha local",
    status: "Convite vencido",
  },
  {
    id: "usr-5",
    name: "Paulo Viana",
    email: "paulo.viana@empresa1.com.br",
    profile: "Investigador",
    units: "Empresa 1 Nacional",
    login: "Entra ID + MFA",
    status: "Ativo",
  },
  {
    id: "usr-6",
    name: "Helena Costa",
    email: "helena.costa@empresa1.com.br",
    profile: "Comissão de Ética",
    units: "Empresa 1 Nacional",
    login: "Entra ID + MFA",
    status: "Ativo",
  },
  {
    id: "usr-7",
    name: "Carlos Eduardo Pinto",
    email: "carlos.pinto@ba.empresa1.com.br",
    profile: "Operador",
    units: "Empresa 1/BA",
    login: "Entra ID",
    status: "Desativado (lógico)",
  },
];

type FormFieldFormat =
  | "Sequência numérica livre"
  | "CPF"
  | "CNPJ"
  | "Número de protocolo"
  | "Data de nascimento"
  | "Telefone / WhatsApp"
  | "CEP"
  | "E-mail";

const FORMAT_PLACEHOLDERS: Record<FormFieldFormat, string> = {
  "Sequência numérica livre": "Ex.: 00000000",
  CPF: "000.000.000-00",
  CNPJ: "00.000.000/0000-00",
  "Número de protocolo": "2026-000000",
  "Data de nascimento": "dd/mm/aaaa",
  "Telefone / WhatsApp": "(00) 00000-0000",
  CEP: "00000-000",
  "E-mail": "nome@dominio.com.br",
};

type FormFieldItem = {
  id: string;
  label: string;
  help?: string;
  placeholder?: string;
  type:
    | "Select (Lista suspensa)"
    | "Texto curto"
    | "Texto longo"
    | "Sequência de números / Formato"
    | "Anexos";
  format?: FormFieldFormat;
  attachmentTypes?: string;
  attachmentMaxMb?: string;
  options?: string[];
  rule: "Obrigatória" | "Obrigatório se identificado" | "Opcional";
  active: boolean;
  core: boolean;
  lockedPosition?: boolean;
  empresa1Field?: boolean;
  draftNew?: boolean;
};

const INITIAL_FORM_FIELDS: FormFieldItem[] = [
  {
    id: "fld-1",
    label: "Tipo de manifestação (natureza)",
    type: "Select (Lista suspensa)",
    options: ["Reclamação", "Denúncia", "Solicitação", "Elogio", "Sugestão"],
    rule: "Obrigatória",
    active: true,
    core: true,
  },
  {
    id: "fld-2",
    label: "Anônimo ou identificado",
    help: "Na opção anônima, seus dados pessoais não serão exigidos.",
    type: "Select (Lista suspensa)",
    options: ["Identificado", "Anônimo"],
    rule: "Obrigatória",
    active: true,
    core: true,
  },
  {
    id: "fld-3",
    label: "CPF",
    placeholder: "000.000.000-00",
    type: "Sequência de números / Formato",
    format: "CPF",
    rule: "Obrigatório se identificado",
    active: true,
    core: true,
  },
  {
    id: "fld-4",
    label: "Categoria",
    type: "Select (Lista suspensa)",
    options: ["Atendimento", "Capacitação", "Consultoria", "Financeiro", "Eventos"],
    rule: "Obrigatória",
    active: true,
    core: true,
  },
  {
    id: "fld-5",
    label: "Nome completo",
    placeholder: "Seu nome",
    type: "Texto curto",
    rule: "Obrigatório se identificado",
    active: true,
    core: false,
    empresa1Field: true,
  },
  {
    id: "fld-6",
    label: "Número do pedido de inscrição",
    placeholder: "2026-GO-000000",
    type: "Sequência de números / Formato",
    format: "Número de protocolo",
    rule: "Opcional",
    active: true,
    core: false,
    empresa1Field: true,
    draftNew: true,
  },
  {
    id: "fld-7",
    label: "Relato",
    placeholder: "Conte o que aconteceu (mín. 30 caracteres)",
    type: "Texto longo",
    rule: "Obrigatória",
    active: true,
    core: true,
  },
  {
    id: "fld-8",
    label: "Como conheceu a Empresa 1",
    type: "Select (Lista suspensa)",
    options: ["Redes sociais", "Indicação", "Site oficial", "Evento"],
    rule: "Opcional",
    active: false,
    core: false,
    empresa1Field: true,
  },
];

function getUserBadgeClass(status: AdminUser["status"]): string {
  if (status === "Ativo") return "int-badge green";
  if (status === "Convite enviado") return "int-badge blue";
  if (status === "Convite vencido") return "int-badge red";
  return "int-badge";
}

export function AdminScreens({
  screen,
  setScreen,
  setModal,
}: {
  screen: string;
  setScreen: (s: string) => void;
  setModal: (m: string | null) => void;
}) {
  const [a1Tab, setA1Tab] = useState<"f" | "e" | "u" | "p" | "t">("f");
  const [a2Tab, setA2Tab] = useState<"c" | "t" | "n" | "m" | "x">("c");
  const [a3Tab, setA3Tab] = useState<"f" | "p" | "c" | "d">("f");
  const [a4Selected, setA4Selected] = useState("Abertura do protocolo");
  const [a6Tab, setA6Tab] = useState<"i" | "a">("i");
  const [a7Step, setA7Step] = useState<1 | 2 | 3>(1);
  const [userSearch, setUserSearch] = useState("");
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(INITIAL_ADMIN_USERS);
  const [newUserModalOpen, setNewUserModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserProfile, setNewUserProfile] = useState("Operador");
  const [newUserUnit, setNewUserUnit] = useState("Empresa 1/GO");
  const [newUserLogin, setNewUserLogin] = useState("Entra ID");
  const [statusModalUserId, setStatusModalUserId] = useState<string | null>(null);
  const [tempUsers, setTempUsers] = useState<TempUser[]>(INITIAL_TEMP_USERS);
  const [revokeTargetId, setRevokeTargetId] = useState<string | null>(null);
  const [revokeDateInput, setRevokeDateInput] = useState("");
  const [tempModalOpen, setTempModalOpen] = useState(false);
  const [newTempName, setNewTempName] = useState("");
  const [newTempEmail, setNewTempEmail] = useState("");
  const [newTempDelegacao, setNewTempDelegacao] = useState("");
  const [newTempPermissao, setNewTempPermissao] = useState("Responder parecer técnico");
  const [newTempSenha, setNewTempSenha] = useState("");
  const [newTempValidoAte, setNewTempValidoAte] = useState("2026-11-25");
  const [orgUnits, setOrgUnits] = useState<OrgUnit[]>(INITIAL_ORG_UNITS);
  const [selectedUnitId, setSelectedUnitId] = useState("empresa1-nacional");
  const [expandedUnits, setExpandedUnits] = useState<Record<string, boolean>>({
    "empresa1-nacional": true,
    "empresa1-go": true,
  });
  const [unitModalOpen, setUnitModalOpen] = useState(false);
  const [editingUnitId, setEditingUnitId] = useState<string | null>(null);
  const [unitMenuOpen, setUnitMenuOpen] = useState(false);
  const [deleteUnitTarget, setDeleteUnitTarget] = useState<OrgUnit | null>(null);
  const [newUnitKind, setNewUnitKind] = useState<"unidade" | "subunidade">("unidade");
  const [newUnitName, setNewUnitName] = useState("");
  const [newUnitSigla, setNewUnitSigla] = useState("");
  const [newUnitParentId, setNewUnitParentId] = useState<string>("");
  const [newUnitResp, setNewUnitResp] = useState("");
  const [newUnitOps, setNewUnitOps] = useState("0");
  const [newUnitInter, setNewUnitInter] = useState("0");
  const [selectedCat, setSelectedCat] = useState("Inscrição");
  const [selectedCatParent, setSelectedCatParent] = useState("Cursos presenciais");
  const [catActiveInPortal, setCatActiveInPortal] = useState(true);
  const [openTopCatMenu, setOpenTopCatMenu] = useState<string | null>("capacitacao");
  const [channels, setChannels] = useState([
    {
      id: "ch-1",
      name: "Portal",
      origin: "Formulário web",
      register: "Automático",
      icon: "language",
      active: true,
    },
    {
      id: "ch-2",
      name: "WhatsApp",
      origin: "Wuzapi (não oficial)",
      register: "Automático (texto; áudio como anexo) · só manifestação",
      icon: "chat",
      active: true,
    },
    {
      id: "ch-3",
      name: "E-mail",
      origin: "ouvidoria@empresa1.com.br",
      register: "Pré-registro",
      icon: "mail",
      active: true,
    },
    {
      id: "ch-4",
      name: "Telefone · 0800",
      origin: "Central de Relacionamento",
      register: "Operador",
      icon: "call",
      active: true,
    },
    {
      id: "ch-5",
      name: "Reclame Aqui",
      origin: "Externo",
      register: "Operador",
      icon: "campaign",
      active: true,
    },
  ]);
  const [channelModalOpen, setChannelModalOpen] = useState(false);
  const [newChannelName, setNewChannelName] = useState("");
  const [newChannelOrigin, setNewChannelOrigin] = useState("");
  const [newChannelRegister, setNewChannelRegister] = useState("Automático");
  const [formBuilderSubTab, setFormBuilderSubTab] = useState<"perguntas" | "visualizacao" | "regras">("perguntas");
  const [formFields, setFormFields] = useState<FormFieldItem[]>(INITIAL_FORM_FIELDS);
  const [activeFormFieldId, setActiveFormFieldId] = useState<string>("fld-1");
  const [draggedFieldIndex, setDraggedFieldIndex] = useState<number | null>(null);
  const [dragOverFieldIndex, setDragOverFieldIndex] = useState<number | null>(null);
  const [formValidated, setFormValidated] = useState(false);
  const [maxFiles, setMaxFiles] = useState(10);
  const [maxFileMb, setMaxFileMb] = useState(10);
  const [p3Levels, setP3Levels] = useState([
    { id: "p3-1", name: "Diretoria ou conselho", active: true, undefinedLevel: false },
    { id: "p3-2", name: "Gerência ou coordenação", active: true, undefinedLevel: false },
    { id: "p3-3", name: "Empregado", active: true, undefinedLevel: false },
    { id: "p3-4", name: "Terceiro ou fornecedor", active: true, undefinedLevel: false },
    { id: "p3-5", name: "Não sei", active: true, undefinedLevel: true },
  ]);
  const [draggedP3Index, setDraggedP3Index] = useState<number | null>(null);
  const [dragOverP3Index, setDragOverP3Index] = useState<number | null>(null);
  const [selectedFlowStage, setSelectedFlowStage] = useState(2);

  if (screen === "A1") {
    const perms = ["Ver", "Criar", "Editar", "Encaminhar", "Exportar", "Configurar"];
    const matrix: Array<[string, number[], string]> = [
      ["Operador", [1, 1, 1, 1, 1, 0], "Por perfil"],
      ["Gestor", [1, 1, 1, 1, 1, 0], "Por perfil"],
      ["Interlocutor", [1, 0, 1, 0, 0, 0], "Só a demanda"],
      ["Temporário ou externo", [1, 0, 1, 0, 0, 0], "Só a demanda"],
      ["Comissão de Ética", [0, 0, 0, 0, 0, 0], "—"],
      ["Investigador", [0, 0, 0, 0, 0, 0], "—"],
      ["Administrador", [0, 0, 0, 0, 0, 1], "Só filas, sem conteúdo"],
      ["Administrador técnico", [0, 0, 0, 0, 0, 0], "—"],
      ["Auditor", [0, 0, 0, 0, 0, 0], "Só a trilha (G1)"],
    ];

    return (
      <div className="int-page">
        <div className="int-page-head" style={{ alignItems: "center" }}>
          <div>
            <h1>Organização e filas</h1>
          </div>
          <div className="button-row">
            <button className="button secondary compact adm-icon-btn" onClick={() => setScreen("A5")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              Regras de conflito de interesse
            </button>
            <button className="button secondary compact adm-icon-btn" onClick={() => setScreen("G1")}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              Histórico de alterações
            </button>
          </div>
        </div>

        <div className="adm-underline-tabs">
          {[
            ["f", "Filas (3)"],
            ["e", "Estrutura"],
            ["u", "Usuários"],
            ["p", "Permissões de perfis"],
            ["t", "Usuários temporários"],
          ].map(([k, l]) => (
            <button
              key={k}
              type="button"
              className={a1Tab === k ? "active" : ""}
              onClick={() => setA1Tab(k as typeof a1Tab)}
            >
              {l}
            </button>
          ))}
        </div>

        {a1Tab === "f" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
            <div className="info" style={{ marginTop: 0 }}>
              <img src="/assets/info.svg" alt="" />
              <span>
                As filas mostram protocolo, etapa, quem pediu e justificativa, nunca o conteúdo do
                caso. O Administrador <b>não lê</b> manifestações nem denúncias.
              </span>
            </div>

            <div className="adm-queues-grid">
              <section className="int-card adm-queue-panel">
                <div className="int-toolbar">
                  <h3 style={{ margin: 0 }}>Pedidos de prorrogação (2 pendentes)</h3>
                  <span className="int-badge green">Prazo</span>
                </div>

                <div className="adm-queue-list">
                  <article className="adm-queue-item">
                    <div className="adm-queue-top">
                      <div className="adm-queue-title">
                        <span className="protocol-number">2026-000098</span>
                        <span className="adm-queue-dates">04/11 → 04/12/2026</span>
                      </div>
                      <span className="adm-delta-pill">Resposta conclusiva</span>
                    </div>
                    <div className="adm-queue-author">
                      Pedido por <b>Ana Paula Ribeiro</b> · Operadora
                    </div>
                    <p className="adm-queue-desc">
                      Área financeira aguarda retorno do banco sobre o estorno.
                    </p>
                    <div className="adm-queue-foot">
                      <div className="button-row">
                        <button
                          className="button primary compact"
                          onClick={() => setModal("prorrogarAdm")}
                        >
                          Prorrogar
                        </button>
                        <button className="button secondary compact">Negar</button>
                      </div>
                    </div>
                  </article>

                  <article className="adm-queue-item">
                    <div className="adm-queue-top">
                      <div className="adm-queue-title">
                        <span className="protocol-number">2026-000123</span>
                        <span className="adm-queue-dates">31/10 → 05/11/2026</span>
                      </div>
                      <span className="adm-delta-pill">Resposta da área</span>
                    </div>
                    <div className="adm-queue-author">
                      Pedido por <b>Rafael Lima</b> · Interlocutor
                    </div>
                    <p className="adm-queue-desc">
                      Aguardando a conciliação bancária do pagamento.
                    </p>
                    <div className="adm-queue-foot">
                      <div className="button-row">
                        <button
                          className="button primary compact"
                          onClick={() => setModal("prorrogarAdm")}
                        >
                          Prorrogar
                        </button>
                        <button className="button secondary compact">Negar</button>
                      </div>
                    </div>
                  </article>
                </div>
              </section>

              <section className="int-card adm-queue-panel">
                <div className="int-toolbar">
                  <h3 style={{ margin: 0 }}>Pedidos de bloqueio de usuário (1 pendente)</h3>
                  <span className="int-badge yellow">Impedimento</span>
                </div>

                <div className="adm-queue-list">
                  <article className="adm-queue-item">
                    <div className="adm-queue-top">
                      <div className="adm-queue-title">
                        <span className="protocol-number">2026-000123</span>
                        <span className="adm-queue-dates">Paulo Henrique Sá</span>
                      </div>
                      <span className="adm-delta-pill">Central de Relacionamento</span>
                    </div>
                    <div className="adm-queue-author">
                      Pedido por <b>Ana Paula Ribeiro</b>
                    </div>
                    <p className="adm-queue-desc">
                      Atendente citado no relato como responsável pela informação incorreta.
                    </p>
                    <div className="adm-queue-foot">
                      <div className="button-row">
                        <button className="button primary compact">Validar</button>
                        <button className="button secondary compact">Recusar</button>
                      </div>
                    </div>
                  </article>
                </div>

                <div className="adm-queue-note">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  <span>
                    Validado, o usuário recebe <b>404</b> no protocolo e seus encaminhamentos nele
                    são cancelados. O bloqueio não expira.
                  </span>
                </div>
              </section>
            </div>
          </div>
        )}

        {a1Tab === "e" && (() => {
          const selectedUnitObj =
            orgUnits.find((u) => u.id === selectedUnitId) ?? orgUnits[0];
          const parentUnitObj = selectedUnitObj?.parentId
            ? orgUnits.find((u) => u.id === selectedUnitObj.parentId)
            : null;

          const isDescendant = (potentialParentId: string, nodeId: string): boolean => {
            if (potentialParentId === nodeId) return true;
            const node = orgUnits.find((u) => u.id === potentialParentId);
            if (!node || !node.parentId) return false;
            return isDescendant(node.parentId, nodeId);
          };

          const toggleExpand = (id: string) => {
            setExpandedUnits((prev) => ({ ...prev, [id]: !prev[id] }));
          };

          const openEditUnit = (unit: OrgUnit) => {
            setUnitMenuOpen(false);
            setEditingUnitId(unit.id);
            setNewUnitKind(unit.parentId ? "subunidade" : "unidade");
            setNewUnitName(unit.name);
            setNewUnitSigla(unit.sigla);
            setNewUnitParentId(unit.parentId ?? "");
            setNewUnitResp(unit.responsavel === "Não definido" ? "" : unit.responsavel);
            setNewUnitOps(String(unit.operadores));
            setNewUnitInter(String(unit.interlocutores));
            setUnitModalOpen(true);
          };

          const handleSaveUnit = (e: FormEvent) => {
            e.preventDefault();
            const trimmedName = newUnitName.trim();
            if (!trimmedName) return;
            const sigla =
              newUnitSigla.trim().toUpperCase() ||
              trimmedName.toUpperCase().slice(0, 14);
            const parentId =
              newUnitKind === "subunidade" && newUnitParentId ? newUnitParentId : null;
            const responsavel = newUnitResp.trim() || "Não definido";
            const operadores = Math.max(0, Number.parseInt(newUnitOps, 10) || 0);
            const interlocutores = Math.max(0, Number.parseInt(newUnitInter, 10) || 0);

            if (editingUnitId) {
              setOrgUnits((prev) =>
                prev.map((u) =>
                  u.id === editingUnitId
                    ? {
                        ...u,
                        name: trimmedName,
                        sigla,
                        parentId,
                        responsavel,
                        operadores,
                        interlocutores,
                      }
                    : u
                )
              );
              if (parentId) {
                setExpandedUnits((prev) => ({ ...prev, [parentId]: true }));
              }
              setSelectedUnitId(editingUnitId);
            } else {
              const id = `unit-${Date.now()}`;
              const created: OrgUnit = {
                id,
                name: trimmedName,
                sigla,
                parentId,
                responsavel,
                operadores,
                interlocutores,
              };
              setOrgUnits((prev) => [...prev, created]);
              if (parentId) {
                setExpandedUnits((prev) => ({ ...prev, [parentId]: true }));
              }
              setSelectedUnitId(id);
            }

            setEditingUnitId(null);
            setNewUnitName("");
            setNewUnitSigla("");
            setNewUnitParentId("");
            setNewUnitResp("");
            setNewUnitOps("0");
            setNewUnitInter("0");
            setUnitModalOpen(false);
          };

          const handleDeleteUnit = () => {
            if (!deleteUnitTarget) return;
            const remaining = orgUnits.filter(
              (u) => !isDescendant(u.id, deleteUnitTarget.id)
            );
            setOrgUnits(remaining);
            if (remaining.length > 0) {
              setSelectedUnitId(remaining[0].id);
            }
            setDeleteUnitTarget(null);
          };

          const moveUnitToFolder = (unitId: string, targetParentId: string | null) => {
            if (targetParentId && isDescendant(targetParentId, unitId)) return;
            setOrgUnits((prev) =>
              prev.map((u) => (u.id === unitId ? { ...u, parentId: targetParentId } : u))
            );
          };

          const renderOrgTree = (parentId: string | null) => {
            const nodes = orgUnits.filter((u) => u.parentId === parentId);
            return nodes.map((unit) => {
              const children = orgUnits.filter((c) => c.parentId === unit.id);
              const isExpanded = !!expandedUnits[unit.id];
              const isSelected = selectedUnitObj?.id === unit.id;

              return (
                <li key={unit.id} className="adm-tree-item">
                  <div
                    className={`adm-tree-node ${isSelected ? "selected" : ""}`}
                    onClick={() => {
                      setSelectedUnitId(unit.id);
                      if (children.length > 0) toggleExpand(unit.id);
                    }}
                  >
                    <span className="adm-tree-label">
                      {children.length > 0 ? (
                        <span className={`adm-caret ${isExpanded ? "open" : ""}`}>▶</span>
                      ) : (
                        <span className="adm-caret-dot">•</span>
                      )}
                      <span>{unit.name}</span>
                    </span>
                    {children.length > 0 && (
                      <span className="adm-tree-count">{children.length}</span>
                    )}
                  </div>
                  {children.length > 0 && (
                    <div className={`adm-tree-collapse ${isExpanded ? "open" : ""}`}>
                      <div className="adm-tree-collapse-inner">
                        <ul className="adm-tree">{renderOrgTree(unit.id)}</ul>
                      </div>
                    </div>
                  )}
                </li>
              );
            });
          };

          return (
            <>
              <div className="int-grid-2" style={{ alignItems: "start" }}>
                <section className="int-card">
                  <div className="int-toolbar" style={{ marginBottom: "12px" }}>
                    <h3 style={{ margin: 0 }}>Unidades e subunidades</h3>
                    <button
                      type="button"
                      className="button primary compact"
                      onClick={() => {
                        setEditingUnitId(null);
                        setNewUnitKind("unidade");
                        setNewUnitName("");
                        setNewUnitSigla("");
                        setNewUnitParentId(selectedUnitObj?.id ?? orgUnits[0]?.id ?? "");
                        setNewUnitResp("");
                        setNewUnitOps("0");
                        setNewUnitInter("0");
                        setUnitModalOpen(true);
                      }}
                    >
                      + Unidade
                    </button>
                  </div>
                  <ul className="adm-tree root">{renderOrgTree(null)}</ul>
                </section>

                <section className="int-card">
                  <div>
                    <div className="int-toolbar">
                      <h3 style={{ margin: 0 }}>{selectedUnitObj?.name}</h3>
                      {selectedUnitObj && (
                        <div className="adm-card-menu-wrap">
                          <button
                            type="button"
                            className="adm-dots-btn"
                            aria-label="Opções da unidade"
                            aria-expanded={unitMenuOpen}
                            onClick={() => setUnitMenuOpen((prev) => !prev)}
                          >
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                              <circle cx="12" cy="5" r="2" />
                              <circle cx="12" cy="12" r="2" />
                              <circle cx="12" cy="19" r="2" />
                            </svg>
                          </button>
                          {unitMenuOpen && (
                            <div className="adm-card-dropdown">
                              <button
                                type="button"
                                onClick={() => openEditUnit(selectedUnitObj)}
                              >
                                Editar
                              </button>
                              <button
                                type="button"
                                className="danger"
                                onClick={() => {
                                  setUnitMenuOpen(false);
                                  setDeleteUnitTarget(selectedUnitObj);
                                }}
                              >
                                Excluir
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    <dl className="privacy-dl" style={{ gridTemplateColumns: "150px 1fr", marginTop: "14px" }}>
                      <dt>Sigla</dt>
                      <dd><b>{selectedUnitObj?.sigla}</b></dd>
                      <dt>Unidade superior</dt>
                      <dd>{parentUnitObj ? parentUnitObj.name : "Sem vínculo (nível raiz)"}</dd>
                      <dt>Responsável</dt>
                      <dd>{selectedUnitObj?.responsavel}</dd>
                      <dt>Operadores</dt>
                      <dd>{selectedUnitObj?.operadores}</dd>
                      <dt>Interlocutores</dt>
                      <dd>{selectedUnitObj?.interlocutores}</dd>
                    </dl>
                    {selectedUnitObj && (
                      <div className="adm-move-box" style={{ marginTop: "16px" }}>
                        <label style={{ fontSize: "12.5px", fontWeight: 600, color: "#475569" }}>
                          Mover para unidade
                        </label>
                        <select
                          value={selectedUnitObj.parentId ?? ""}
                          onChange={(e) => {
                            const nextParent = e.target.value || null;
                            moveUnitToFolder(selectedUnitObj.id, nextParent);
                            if (nextParent) {
                              setExpandedUnits((prev) => ({ ...prev, [nextParent]: true }));
                            }
                          }}
                        >
                          <option value="">Sem vínculo (nível raiz)</option>
                          {orgUnits
                            .filter((u) => !isDescendant(u.id, selectedUnitObj.id))
                            .map((u) => (
                              <option key={u.id} value={u.id}>
                                {u.name} ({u.sigla})
                              </option>
                            ))}
                        </select>
                      </div>
                    )}
                  </div>
                </section>
              </div>

              {unitModalOpen && (
                <div
                  className="int-modal-overlay adm-blur-overlay"
                  onClick={() => setUnitModalOpen(false)}
                >
                  <div className="int-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="int-modal-head">
                      <h3>
                        {editingUnitId
                          ? newUnitKind === "subunidade"
                            ? "Editar subunidade"
                            : "Editar unidade"
                          : newUnitKind === "subunidade"
                            ? "Nova subunidade"
                            : "Nova unidade"}
                      </h3>
                      <button
                        type="button"
                        className="int-modal-close"
                        onClick={() => {
                          setUnitModalOpen(false);
                          setEditingUnitId(null);
                        }}
                        aria-label="Fechar"
                      >
                        ×
                      </button>
                    </div>
                    <form onSubmit={handleSaveUnit}>
                      <div className="int-modal-body">
                        <div className="privacy-type-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
                          <button
                            type="button"
                            className={newUnitKind === "unidade" ? "selected" : ""}
                            onClick={() => setNewUnitKind("unidade")}
                          >
                            <strong>Unidade</strong>
                            <span>Item principal na estrutura</span>
                          </button>
                          <button
                            type="button"
                            className={newUnitKind === "subunidade" ? "selected" : ""}
                            onClick={() => {
                              setNewUnitKind("subunidade");
                              if (!newUnitParentId) {
                                setNewUnitParentId(selectedUnitObj?.id ?? orgUnits[0]?.id ?? "");
                              }
                            }}
                          >
                            <strong>Subunidade</strong>
                            <span>Vinculada a uma unidade</span>
                          </button>
                        </div>

                        <div className="int-grid-2">
                          <label>
                            {newUnitKind === "subunidade" ? "Nome da subunidade" : "Nome da unidade"}{" "}
                            <span className="req-star">*</span>
                            <input
                              required
                              placeholder={
                                newUnitKind === "subunidade"
                                  ? "Ex.: Unidade de Inovação"
                                  : "Ex.: Empresa 1/MG"
                              }
                              value={newUnitName}
                              onChange={(e) => setNewUnitName(e.target.value)}
                            />
                          </label>
                          <label>
                            Sigla
                            <input
                              placeholder="Ex.: EMPRESA 1 NACIONAL"
                              value={newUnitSigla}
                              onChange={(e) => setNewUnitSigla(e.target.value)}
                            />
                          </label>
                        </div>

                        {newUnitKind === "subunidade" && (
                          <label>
                            Unidade vinculada <span className="req-star">*</span>
                            <select
                              required
                              value={newUnitParentId}
                              onChange={(e) => setNewUnitParentId(e.target.value)}
                            >
                              <option value="" disabled>
                                Escolha a unidade…
                              </option>
                              {orgUnits
                                .filter((u) => !editingUnitId || !isDescendant(u.id, editingUnitId))
                                .map((u) => (
                                  <option key={u.id} value={u.id}>
                                    {u.name} ({u.sigla})
                                  </option>
                                ))}
                            </select>
                          </label>
                        )}

                        <label>
                          Responsável
                          <input
                            placeholder="Ex.: Patrícia Nogueira"
                            value={newUnitResp}
                            onChange={(e) => setNewUnitResp(e.target.value)}
                          />
                        </label>

                        <div className="int-grid-2">
                          <label>
                            Operadores
                            <input
                              type="number"
                              min={0}
                              value={newUnitOps}
                              onChange={(e) => setNewUnitOps(e.target.value)}
                            />
                          </label>
                          <label>
                            Interlocutores
                            <input
                              type="number"
                              min={0}
                              value={newUnitInter}
                              onChange={(e) => setNewUnitInter(e.target.value)}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="int-modal-foot">
                        <button
                          type="button"
                          className="button secondary compact"
                          onClick={() => {
                            setUnitModalOpen(false);
                            setEditingUnitId(null);
                          }}
                        >
                          Cancelar
                        </button>
                        <button type="submit" className="button primary compact">
                          {editingUnitId
                            ? "Salvar alterações"
                            : newUnitKind === "subunidade"
                              ? "Adicionar subunidade"
                              : "Adicionar unidade"}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {deleteUnitTarget && (
                <div
                  className="int-modal-overlay adm-blur-overlay"
                  onClick={() => setDeleteUnitTarget(null)}
                >
                  <div className="int-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="int-modal-head">
                      <h3>Excluir {deleteUnitTarget.parentId ? "subunidade" : "unidade"}</h3>
                      <button
                        type="button"
                        className="int-modal-close"
                        onClick={() => setDeleteUnitTarget(null)}
                        aria-label="Fechar"
                      >
                        ×
                      </button>
                    </div>
                    <div className="int-modal-body">
                      <p style={{ margin: 0, fontSize: "14px", color: "#334155" }}>
                        Tem certeza que deseja excluir <b>{deleteUnitTarget.name}</b>?
                        {orgUnits.some((u) => u.parentId === deleteUnitTarget.id) &&
                          " As subunidades vinculadas a ela também serão removidas."}
                      </p>
                    </div>
                    <div className="int-modal-foot">
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() => setDeleteUnitTarget(null)}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        className="button red compact"
                        onClick={handleDeleteUnit}
                      >
                        Excluir
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          );
        })()}

        {a1Tab === "u" && (() => {
          const query = normalizeSearch(userSearch);
          const filteredUsers = adminUsers.filter((u) => {
            if (!query) return true;
            const hay = normalizeSearch(`${u.name} ${u.profile} ${u.units} ${u.login} ${u.status}`);
            return hay.includes(query);
          });
          const statusUser = adminUsers.find((u) => u.id === statusModalUserId) ?? null;

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="int-toolbar">
                <input
                  placeholder="Buscar usuário"
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  style={{ maxWidth: "320px" }}
                />
                <div className="button-row">
                  <button className="button secondary compact">Sincronizar com Entra ID</button>
                  <button
                    type="button"
                    className="button primary compact"
                    onClick={() => {
                      setNewUserName("");
                      setNewUserEmail("");
                      setNewUserProfile("Operador");
                      setNewUserUnit("Empresa 1/GO");
                      setNewUserLogin("Entra ID");
                      setNewUserModalOpen(true);
                    }}
                  >
                    + Usuário
                  </button>
                </div>
              </div>
              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>NOME</th>
                      <th>PERFIL</th>
                      <th>UNIDADES</th>
                      <th>LOGIN</th>
                      <th>SITUAÇÃO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((u) => (
                      <tr key={u.id}>
                        <td>{u.name}</td>
                        <td>{u.profile}</td>
                        <td>{u.units}</td>
                        <td>{u.login}</td>
                        <td>
                          <div className="button-row" style={{ alignItems: "center" }}>
                            <button
                              type="button"
                              className={getUserBadgeClass(u.status)}
                              style={{ border: "none", cursor: "pointer" }}
                              title="Clique para alterar situação ou reenviar convite"
                              onClick={() => setStatusModalUserId(u.id)}
                            >
                              {u.status}
                            </button>
                            {u.status === "Convite vencido" && (
                              <button
                                type="button"
                                className="button secondary compact"
                                onClick={() => setStatusModalUserId(u.id)}
                              >
                                Reenviar convite
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                    {filteredUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: "center", color: "#64748b", padding: "20px" }}>
                          Nenhum usuário encontrado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <TablePagination />
              </div>
              <p className="field-hint">
                Cada usuário tem um único perfil. Quem precisa de outro papel usa outro usuário.
                Usuário com senha local recebe convite com token válido por 2 horas.{" "}
                <span className="int-test-badge">T9</span>
              </p>

              {newUserModalOpen && (
                <div
                  className="int-modal-overlay adm-blur-overlay"
                  onClick={() => setNewUserModalOpen(false)}
                >
                  <div className="int-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="int-modal-head">
                      <h3>Novo usuário interno</h3>
                      <button
                        type="button"
                        className="int-modal-close"
                        onClick={() => setNewUserModalOpen(false)}
                        aria-label="Fechar"
                      >
                        ×
                      </button>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newUserName.trim() || !newUserEmail.trim()) return;
                        const created: AdminUser = {
                          id: `usr-${Date.now()}`,
                          name: newUserName.trim(),
                          email: newUserEmail.trim(),
                          profile: newUserProfile,
                          units: newUserUnit,
                          login: newUserLogin,
                          status: newUserLogin === "Senha local" ? "Convite enviado" : "Ativo",
                        };
                        setAdminUsers((prev) => [...prev, created]);
                        setNewUserModalOpen(false);
                      }}
                    >
                      <div className="int-modal-body">
                        <div className="int-grid-2">
                          <label>
                            Nome completo <span className="req-star">*</span>
                            <input
                              required
                              placeholder="Ex.: Mariana Souza"
                              value={newUserName}
                              onChange={(e) => setNewUserName(e.target.value)}
                            />
                          </label>
                          <label>
                            E-mail corporativo <span className="req-star">*</span>
                            <input
                              type="email"
                              required
                              placeholder="nome@go.empresa1.com.br"
                              value={newUserEmail}
                              onChange={(e) => setNewUserEmail(e.target.value)}
                            />
                          </label>
                        </div>

                        <div className="int-grid-2">
                          <label>
                            Perfil <span className="req-star">*</span>
                            <select
                              value={newUserProfile}
                              onChange={(e) => setNewUserProfile(e.target.value)}
                            >
                              <option>Operador</option>
                              <option>Gestor</option>
                              <option>Interlocutor</option>
                              <option>Comissão de Ética</option>
                              <option>Investigador</option>
                            </select>
                          </label>
                          <label>
                            Unidade <span className="req-star">*</span>
                            <select
                              value={newUserUnit}
                              onChange={(e) => setNewUserUnit(e.target.value)}
                            >
                              <option>Empresa 1/GO</option>
                              <option>Empresa 1 Nacional</option>
                              <option>Empresa 1/BA</option>
                              <option>Empresa 1/SP</option>
                              <option>Capacitação GO</option>
                            </select>
                          </label>
                        </div>

                        <label>
                          Login <span className="req-star">*</span>
                          <select
                            value={newUserLogin}
                            onChange={(e) => setNewUserLogin(e.target.value)}
                          >
                            <option>Entra ID</option>
                            <option>Entra ID + MFA</option>
                            <option>Senha local</option>
                          </select>
                        </label>
                      </div>

                      <div className="int-modal-foot">
                        <button
                          type="button"
                          className="button secondary compact"
                          onClick={() => setNewUserModalOpen(false)}
                        >
                          Cancelar
                        </button>
                        <button type="submit" className="button primary compact">
                          Adicionar usuário
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {statusUser && (
                <div
                  className="int-modal-overlay adm-blur-overlay"
                  onClick={() => setStatusModalUserId(null)}
                >
                  <div className="int-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="int-modal-head">
                      <h3>Situação do usuário</h3>
                      <button
                        type="button"
                        className="int-modal-close"
                        onClick={() => setStatusModalUserId(null)}
                        aria-label="Fechar"
                      >
                        ×
                      </button>
                    </div>
                    <div className="int-modal-body">
                      <dl className="privacy-dl" style={{ gridTemplateColumns: "120px 1fr", margin: 0 }}>
                        <dt>Nome</dt>
                        <dd><b>{statusUser.name}</b></dd>
                        <dt>E-mail</dt>
                        <dd>{statusUser.email}</dd>
                        <dt>Perfil</dt>
                        <dd>{statusUser.profile}</dd>
                        <dt>Unidade</dt>
                        <dd>{statusUser.units}</dd>
                        <dt>Login</dt>
                        <dd>{statusUser.login}</dd>
                        <dt>Situação</dt>
                        <dd>
                          <span className={getUserBadgeClass(statusUser.status)}>
                            {statusUser.status}
                          </span>
                        </dd>
                      </dl>
                    </div>
                    <div className="int-modal-foot">
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() => setStatusModalUserId(null)}
                      >
                        Cancelar
                      </button>
                      {statusUser.status === "Convite vencido" && (
                        <button
                          type="button"
                          className="button secondary compact"
                          onClick={() => {
                            setAdminUsers((prev) =>
                              prev.map((u) =>
                                u.id === statusUser.id ? { ...u, status: "Convite enviado" } : u
                              )
                            );
                            setStatusModalUserId(null);
                          }}
                        >
                          Reenviar convite
                        </button>
                      )}
                      {statusUser.status === "Ativo" ? (
                        <button
                          type="button"
                          className="button red compact"
                          onClick={() => {
                            setAdminUsers((prev) =>
                              prev.map((u) =>
                                u.id === statusUser.id
                                  ? { ...u, status: "Desativado (lógico)" }
                                  : u
                              )
                            );
                            setStatusModalUserId(null);
                          }}
                        >
                          Desativar
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="button primary compact"
                          onClick={() => {
                            setAdminUsers((prev) =>
                              prev.map((u) =>
                                u.id === statusUser.id ? { ...u, status: "Ativo" } : u
                              )
                            );
                            setStatusModalUserId(null);
                          }}
                        >
                          Ativar
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {a1Tab === "p" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div style={{ maxWidth: "280px" }}>
              <label>
                Módulo
                <select defaultValue="Ouvidoria">
                  <option>Ouvidoria</option>
                  <option>Canal de Denúncias</option>
                  <option>Relatórios</option>
                  <option>Administração</option>
                  <option>Auditoria</option>
                </select>
              </label>
            </div>
            <div className="int-table-wrap">
              <table className="int-table adm-matrix">
                <thead>
                  <tr>
                    <th>PERFIL</th>
                    {perms.map((p) => (
                      <th key={p}>{p.toUpperCase()}</th>
                    ))}
                    <th>HISTÓRICO</th>
                  </tr>
                </thead>
                <tbody>
                  {matrix.map(([roleName, flags, hist]) => (
                    <tr key={roleName}>
                      <td><b>{roleName}</b></td>
                      {flags.map((f, idx) => (
                        <td key={idx} className={f ? "adm-yes" : "adm-no"}>
                          {f ? "✓" : "—"}
                        </td>
                      ))}
                      <td>{hist}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <TablePagination />
            </div>
            <p className="field-hint">
              Alçadas e restrição a dados e histórico por perfil.{" "}
              <span className="int-test-badge">T10</span>{" "}
              <span className="int-test-badge">T40</span>{" "}
              <span className="int-test-badge">T41</span>
            </p>
          </div>
        )}

        {a1Tab === "t" && (() => {
          const revokeUser = tempUsers.find((u) => u.id === revokeTargetId) ?? null;

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="int-toolbar" style={{ justifyContent: "flex-end" }}>
                <button
                  type="button"
                  className="button primary compact"
                  onClick={() => {
                    setNewTempName("");
                    setNewTempEmail("");
                    setNewTempDelegacao("");
                    setNewTempPermissao("Responder parecer técnico");
                    setNewTempSenha("");
                    setNewTempValidoAte("2026-11-25");
                    setTempModalOpen(true);
                  }}
                >
                  + Usuário temporário
                </button>
              </div>
              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>NOME</th>
                      <th>E-MAIL</th>
                      <th>DELEGAÇÃO</th>
                      <th>VÁLIDO ATÉ</th>
                      <th>AÇÃO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tempUsers.map((user) => {
                      const color = getValidityColor(user.validUntil);
                      return (
                        <tr key={user.id}>
                          <td>{user.name}</td>
                          <td>{user.email}</td>
                          <td className="protocol-number">{user.delegacao}</td>
                          <td>
                            <span className={`int-sem ${color}`}>
                              <i /> {formatBrDate(user.validUntil)}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="button secondary compact"
                              onClick={() => {
                                setRevokeTargetId(user.id);
                                setRevokeDateInput(user.validUntil);
                              }}
                            >
                              Revogar
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                    {tempUsers.length === 0 && (
                      <tr>
                        <td colSpan={5} style={{ textAlign: "center", color: "#64748b", padding: "20px" }}>
                          Nenhum usuário temporário ativo no momento.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
                <TablePagination />
              </div>
              <p className="field-hint">
                O operador convida o temporário pela O4. No fim do prazo a conta é desativada, sem ser
                apagada; um novo convite a reativa. <span className="int-test-badge">T11</span>
              </p>

              {revokeUser && (
                <div
                  className="int-modal-overlay adm-blur-overlay"
                  onClick={() => setRevokeTargetId(null)}
                >
                  <div className="int-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="int-modal-head">
                      <h3>Acesso de usuário temporário</h3>
                      <button
                        type="button"
                        className="int-modal-close"
                        onClick={() => setRevokeTargetId(null)}
                        aria-label="Fechar"
                      >
                        ×
                      </button>
                    </div>
                    <div className="int-modal-body">
                      <dl className="privacy-dl" style={{ gridTemplateColumns: "120px 1fr", margin: 0 }}>
                        <dt>Nome</dt>
                        <dd><b>{revokeUser.name}</b></dd>
                        <dt>E-mail</dt>
                        <dd>{revokeUser.email}</dd>
                        <dt>Delegação</dt>
                        <dd className="protocol-number">{revokeUser.delegacao}</dd>
                        {revokeUser.permissao && (
                          <>
                            <dt>Permissão</dt>
                            <dd>{revokeUser.permissao}</dd>
                          </>
                        )}
                      </dl>

                      <label style={{ marginTop: "6px" }}>
                        Válido até
                        <input
                          type="date"
                          value={revokeDateInput}
                          onChange={(e) => {
                            const nextDate = e.target.value;
                            setRevokeDateInput(nextDate);
                            if (nextDate) {
                              setTempUsers((prev) =>
                                prev.map((u) =>
                                  u.id === revokeUser.id ? { ...u, validUntil: nextDate } : u
                                )
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    <div className="int-modal-foot">
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() => setRevokeTargetId(null)}
                      >
                        Cancelar
                      </button>
                      <button
                        type="button"
                        className="button red compact"
                        onClick={() => {
                          setTempUsers((prev) => prev.filter((u) => u.id !== revokeUser.id));
                          setRevokeTargetId(null);
                        }}
                      >
                        Revogar
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {tempModalOpen && (
                <div
                  className="int-modal-overlay adm-blur-overlay"
                  onClick={() => setTempModalOpen(false)}
                >
                  <div className="int-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="int-modal-head">
                      <h3>Novo usuário temporário</h3>
                      <button
                        type="button"
                        className="int-modal-close"
                        onClick={() => setTempModalOpen(false)}
                        aria-label="Fechar"
                      >
                        ×
                      </button>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!newTempName.trim() || !newTempEmail.trim()) return;
                        const created: TempUser = {
                          id: `temp-${Date.now()}`,
                          name: newTempName.trim(),
                          email: newTempEmail.trim(),
                          delegacao: newTempDelegacao.trim() || "2026-000142",
                          permissao: newTempPermissao,
                          validUntil: newTempValidoAte || "2026-11-25",
                        };
                        setTempUsers((prev) => [...prev, created]);
                        setTempModalOpen(false);
                      }}
                    >
                      <div className="int-modal-body">
                        <div className="int-grid-2">
                          <label>
                            Nome <span className="req-star">*</span>
                            <input
                              required
                              placeholder="Ex.: Mariana Souza"
                              value={newTempName}
                              onChange={(e) => setNewTempName(e.target.value)}
                            />
                          </label>
                          <label>
                            E-mail <span className="req-star">*</span>
                            <input
                              type="email"
                              required
                              placeholder="nome@empresa.com.br"
                              value={newTempEmail}
                              onChange={(e) => setNewTempEmail(e.target.value)}
                            />
                          </label>
                        </div>

                        <div className="int-grid-2">
                          <label>
                            Delegação <span className="req-star">*</span>
                            <input
                              required
                              placeholder="Ex.: 2026-000142"
                              value={newTempDelegacao}
                              onChange={(e) => setNewTempDelegacao(e.target.value)}
                            />
                          </label>
                          <label>
                            Nível de permissão <span className="req-star">*</span>
                            <select
                              value={newTempPermissao}
                              onChange={(e) => setNewTempPermissao(e.target.value)}
                            >
                              <option>Somente leitura no protocolo</option>
                              <option>Responder parecer técnico</option>
                              <option>Anexar documentos e responder</option>
                            </select>
                          </label>
                        </div>

                        <div className="int-grid-2">
                          <label>
                            Senha <span className="req-star">*</span>
                            <input
                              type="password"
                              required
                              placeholder="Definir senha temporária"
                              value={newTempSenha}
                              onChange={(e) => setNewTempSenha(e.target.value)}
                            />
                          </label>
                          <label>
                            Válido até <span className="req-star">*</span>
                            <input
                              type="date"
                              required
                              value={newTempValidoAte}
                              onChange={(e) => setNewTempValidoAte(e.target.value)}
                            />
                          </label>
                        </div>
                      </div>

                      <div className="int-modal-foot">
                        <button
                          type="button"
                          className="button secondary compact"
                          onClick={() => setTempModalOpen(false)}
                        >
                          Cancelar
                        </button>
                        <button type="submit" className="button primary compact">
                          Adicionar usuário
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          );
        })()}
      </div>
    );
  }

  if (screen === "A2") {
    return (
      <div className="int-page">
        <div className="int-page-head">
          <div>
            <h1>Formulários e classificação</h1>
          </div>
        </div>

        <div className="adm-underline-tabs">
          {[
            ["c", "Construtor de formulário"],
            ["t", "Categorias"],
            ["n", "Canais de entrada"],
            ["m", "Naturezas e matriz de denúncias"],
            ["x", "Anexos e níveis"],
          ].map(([k, l]) => (
            <button
              key={k}
              type="button"
              className={a2Tab === k ? "active" : ""}
              onClick={() => setA2Tab(k as typeof a2Tab)}
            >
              {l}
            </button>
          ))}
        </div>

        {a2Tab === "c" && (() => {
          const activeCount = formFields.filter((f) => f.active).length;
          const inactiveCount = formFields.length - activeCount;

          const updateField = (id: string, patch: Partial<FormFieldItem>) => {
            setFormFields((prev) => prev.map((f) => (f.id === id ? { ...f, ...patch } : f)));
          };

          const addNewField = () => {
            const id = `fld-${Date.now()}`;
            const created: FormFieldItem = {
              id,
              label: "Nova pergunta",
              placeholder: "Digite sua resposta",
              type: "Texto curto",
              rule: "Opcional",
              active: true,
              core: false,
              empresa1Field: true,
              draftNew: true,
            };
            setFormFields((prev) => [...prev, created]);
            setActiveFormFieldId(id);
            setFormBuilderSubTab("perguntas");
          };

          const duplicateField = (field: FormFieldItem) => {
            const id = `fld-${Date.now()}`;
            const copy: FormFieldItem = {
              ...field,
              id,
              label: `${field.label} (cópia)`,
              core: false,
              empresa1Field: true,
              draftNew: true,
            };
            setFormFields((prev) => {
              const idx = prev.findIndex((f) => f.id === field.id);
              const next = [...prev];
              next.splice(idx + 1, 0, copy);
              return next;
            });
            setActiveFormFieldId(id);
          };

          const reorderFields = (fromIndex: number, toIndex: number) => {
            if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0) return;
            setFormFields((prev) => {
              if (prev[fromIndex]?.lockedPosition || prev[toIndex]?.lockedPosition) {
                return prev;
              }
              const next = [...prev];
              const [moved] = next.splice(fromIndex, 1);
              next.splice(toIndex, 0, moved);
              return next;
            });
          };

          return (
            <div className="adm-gforms-container">
              <div className="adm-gforms-docs-bar">
                <div className="adm-gforms-subtabs">
                  {[
                    ["perguntas", "Edição"],
                    ["visualizacao", "Visualização"],
                    ["regras", "Regras & Versões"],
                  ].map(([k, l]) => (
                    <button
                      key={k}
                      type="button"
                      className={formBuilderSubTab === k ? "active" : ""}
                      onClick={() => setFormBuilderSubTab(k as typeof formBuilderSubTab)}
                    >
                      {l}
                    </button>
                  ))}
                </div>
                <div className="button-row" style={{ alignItems: "center" }}>
                  {formValidated && (
                    <span className="int-badge green">Formulário validado</span>
                  )}
                  <button
                    type="button"
                    className="button secondary compact adm-icon-btn"
                    onClick={() => setFormValidated(true)}
                  >
                    <span className="material-symbols-outlined">fact_check</span>
                    Validar
                  </button>
                  <button
                    type="button"
                    className="button primary compact adm-icon-btn"
                    onClick={() => setModal("publicarForm")}
                  >
                    <span className="material-symbols-outlined">publish</span>
                    Publicar versão 8
                  </button>
                </div>
              </div>

              {formBuilderSubTab === "perguntas" && (
                <div className="adm-gforms-stage">
                  <div className="adm-gforms-col">
                    <div className="adm-gforms-header-card">
                      <div className="int-toolbar">
                        <h2>Manifestação · portal</h2>
                        <button
                          type="button"
                          className="button secondary compact adm-icon-btn"
                          onClick={addNewField}
                        >
                          <span className="material-symbols-outlined">add_circle</span>
                          Adicionar campo
                        </button>
                      </div>
                      <p>
                        Preencha os campos abaixo para registrar sua manifestação junto à Ouvidoria
                        da Empresa 1. Arraste os cards pelo ícone de mover para reordenar.
                      </p>
                      <div className="adm-gforms-header-foot">
                        <span className="field-hint">
                          <span className="req-star">*</span> Indica campo obrigatório
                        </span>
                        <span className="int-badge green">
                          {activeCount} campos ativos · {inactiveCount} inativo
                          {inactiveCount === 1 ? "" : "s"}
                        </span>
                      </div>
                    </div>

                    {formFields.map((field, idx) => {
                      const isSelected = activeFormFieldId === field.id;
                      const isReq = field.rule !== "Opcional";
                      const isDragging = draggedFieldIndex === idx;
                      const isDragOver = dragOverFieldIndex === idx && draggedFieldIndex !== idx;

                      const dragProps = {
                        draggable: !field.lockedPosition,
                        onDragStart: (e: React.DragEvent) => {
                          if (field.lockedPosition) {
                            e.preventDefault();
                            return;
                          }
                          setDraggedFieldIndex(idx);
                          e.dataTransfer.effectAllowed = "move";
                          e.dataTransfer.setData("text/plain", String(idx));
                        },
                        onDragOver: (e: React.DragEvent) => {
                          if (field.lockedPosition) return;
                          e.preventDefault();
                          e.dataTransfer.dropEffect = "move";
                          if (dragOverFieldIndex !== idx) setDragOverFieldIndex(idx);
                        },
                        onDrop: (e: React.DragEvent) => {
                          e.preventDefault();
                          if (!field.lockedPosition && draggedFieldIndex !== null) {
                            reorderFields(draggedFieldIndex, idx);
                          }
                          setDraggedFieldIndex(null);
                          setDragOverFieldIndex(null);
                        },
                        onDragEnd: () => {
                          setDraggedFieldIndex(null);
                          setDragOverFieldIndex(null);
                        },
                      };

                      if (isSelected) {
                        return (
                          <div
                            key={field.id}
                            {...dragProps}
                            className={`adm-gforms-card selected ${isDragging ? "dragging" : ""} ${isDragOver ? "drag-over" : ""}`}
                          >
                            <div
                              className="adm-gforms-grip"
                              title={
                                field.lockedPosition
                                  ? "Posição bloqueada"
                                  : "Arraste para mover para cima ou para baixo"
                              }
                            >
                              <span className="material-symbols-outlined">
                                {field.lockedPosition ? "lock" : "drag_indicator"}
                              </span>
                            </div>
                            <div className="adm-gforms-meta-row">
                              <div className="button-row">
                                {field.core && (
                                  <span className="adm-lock-pill">
                                    <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>lock</span>
                                    Núcleo
                                  </span>
                                )}
                                {field.lockedPosition && (
                                  <span className="int-badge yellow">Posição fixa</span>
                                )}
                                {field.empresa1Field && (
                                  <span className="int-badge green">Campos da Empresa 1</span>
                                )}
                                {field.draftNew && (
                                  <span className="int-badge blue">Novo no rascunho</span>
                                )}
                              </div>
                              <span className="field-hint">
                                Posição {idx + 1} de {formFields.length}
                              </span>
                            </div>

                            <div className="adm-gforms-edit-top">
                              <input
                                className="adm-gforms-title-input"
                                value={field.label}
                                onChange={(e) => updateField(field.id, { label: e.target.value })}
                              />
                              <select
                                value={field.type}
                                onChange={(e) => {
                                  const nextType = e.target.value as FormFieldItem["type"];
                                  const defaultFormat: FormFieldFormat =
                                    field.format ?? "Sequência numérica livre";
                                  updateField(field.id, {
                                    type: nextType,
                                    format:
                                      nextType === "Sequência de números / Formato"
                                        ? defaultFormat
                                        : field.format,
                                    placeholder:
                                      nextType === "Sequência de números / Formato"
                                        ? FORMAT_PLACEHOLDERS[defaultFormat]
                                        : field.placeholder,
                                    options:
                                      nextType === "Select (Lista suspensa)" &&
                                      (!field.options || field.options.length === 0)
                                        ? ["Opção 1", "Opção 2"]
                                        : field.options,
                                  });
                                }}
                              >
                                <option>Select (Lista suspensa)</option>
                                <option>Texto curto</option>
                                <option>Texto longo</option>
                                <option>Sequência de números / Formato</option>
                                <option>Anexos</option>
                              </select>
                            </div>

                            {field.type === "Sequência de números / Formato" && (
                              <div className="int-grid-2">
                                <label style={{ fontSize: "13px", color: "#475569" }}>
                                  Especificar formato
                                  <select
                                    value={field.format ?? "Sequência numérica livre"}
                                    onChange={(e) => {
                                      const nextFormat = e.target.value as FormFieldFormat;
                                      updateField(field.id, {
                                        format: nextFormat,
                                        placeholder: FORMAT_PLACEHOLDERS[nextFormat],
                                      });
                                    }}
                                  >
                                    <option>Sequência numérica livre</option>
                                    <option>CPF</option>
                                    <option>CNPJ</option>
                                    <option>Número de protocolo</option>
                                    <option>Data de nascimento</option>
                                    <option>Telefone / WhatsApp</option>
                                    <option>CEP</option>
                                    <option>E-mail</option>
                                  </select>
                                </label>
                                <label style={{ fontSize: "13px", color: "#475569" }}>
                                  Máscara / exemplo exibido
                                  <input
                                    value={field.placeholder ?? ""}
                                    onChange={(e) =>
                                      updateField(field.id, { placeholder: e.target.value })
                                    }
                                    placeholder="Ex.: 000.000.000-00"
                                  />
                                </label>
                              </div>
                            )}

                            {field.type === "Anexos" && (
                              <div className="int-grid-2">
                                <label style={{ fontSize: "13px", color: "#475569" }}>
                                  Tipos de arquivo permitidos
                                  <select
                                    value={field.attachmentTypes ?? "PDF e imagens (JPG, PNG)"}
                                    onChange={(e) =>
                                      updateField(field.id, { attachmentTypes: e.target.value })
                                    }
                                  >
                                    <option>PDF e imagens (JPG, PNG)</option>
                                    <option>Somente PDF</option>
                                    <option>Somente imagens (JPG, PNG)</option>
                                    <option>Documentos e planilhas</option>
                                    <option>Todos os tipos permitidos</option>
                                  </select>
                                </label>
                                <label style={{ fontSize: "13px", color: "#475569" }}>
                                  Tamanho máximo por arquivo
                                  <select
                                    value={field.attachmentMaxMb ?? "10 MB"}
                                    onChange={(e) =>
                                      updateField(field.id, { attachmentMaxMb: e.target.value })
                                    }
                                  >
                                    <option>5 MB</option>
                                    <option>10 MB</option>
                                    <option>20 MB</option>
                                    <option>50 MB</option>
                                  </select>
                                </label>
                              </div>
                            )}

                            {field.type === "Select (Lista suspensa)" ? (
                              <div className="adm-gforms-options">
                                {(field.options ?? []).map((opt, optIdx) => (
                                  <div key={optIdx} className="adm-gforms-option-row">
                                    <span className="adm-gforms-opt-num">{optIdx + 1}.</span>
                                    <input
                                      className="adm-gforms-opt-input"
                                      value={opt}
                                      onChange={(e) => {
                                        const nextOpts = [...(field.options ?? [])];
                                        nextOpts[optIdx] = e.target.value;
                                        updateField(field.id, { options: nextOpts });
                                      }}
                                    />
                                    <button
                                      type="button"
                                      className="adm-gforms-opt-del"
                                      title="Remover opção"
                                      onClick={() => {
                                        const nextOpts = (field.options ?? []).filter(
                                          (_, i) => i !== optIdx
                                        );
                                        updateField(field.id, { options: nextOpts });
                                      }}
                                    >
                                      ×
                                    </button>
                                  </div>
                                ))}
                                <button
                                  type="button"
                                  className="adm-gforms-add-opt"
                                  onClick={() => {
                                    const nextOpts = [
                                      ...(field.options ?? []),
                                      `Opção ${(field.options?.length ?? 0) + 1}`,
                                    ];
                                    updateField(field.id, { options: nextOpts });
                                  }}
                                >
                                  <span>{(field.options?.length ?? 0) + 1}.</span>
                                  <span>Adicionar opção</span>
                                </button>
                              </div>
                            ) : field.type === "Anexos" ? (
                              <div className="adm-gforms-attach-preview">
                                <span className="material-symbols-outlined">upload_file</span>
                                <div>
                                  <b>Área de envio de anexos</b>
                                  <span>
                                    {field.attachmentTypes ?? "PDF e imagens (JPG, PNG)"} · até{" "}
                                    {field.attachmentMaxMb ?? "10 MB"}
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="adm-gforms-line-preview">
                                {field.placeholder || "Texto de resposta curta"}
                              </div>
                            )}

                            <div className="adm-gforms-card-foot">
                              <div className="adm-gforms-foot-left">
                                <span className="field-hint">Regra:</span>
                                <select
                                  value={field.rule}
                                  onChange={(e) =>
                                    updateField(field.id, {
                                      rule: e.target.value as FormFieldItem["rule"],
                                    })
                                  }
                                  style={{ width: "auto", minWidth: "170px" }}
                                >
                                  <option>Obrigatória</option>
                                  <option>Obrigatório se identificado</option>
                                  <option>Opcional</option>
                                </select>
                                <span className="field-hint" style={{ marginLeft: "6px" }}>
                                  Ativo
                                </span>
                                <button
                                  type="button"
                                  className={`adm-toggle ${field.active ? "on" : ""}`}
                                  aria-label="Alternar ativo"
                                  onClick={() =>
                                    updateField(field.id, { active: !field.active })
                                  }
                                />
                              </div>
                              <div className="adm-gforms-foot-actions">
                                <button
                                  type="button"
                                  className={`adm-icon-action ${field.lockedPosition ? "active-lock" : ""}`}
                                  title={
                                    field.lockedPosition
                                      ? "Desbloquear posição do campo"
                                      : "Bloquear posição do campo"
                                  }
                                  onClick={() =>
                                    updateField(field.id, {
                                      lockedPosition: !field.lockedPosition,
                                    })
                                  }
                                >
                                  <span className="material-symbols-outlined">
                                    {field.lockedPosition ? "lock" : "lock_open"}
                                  </span>
                                </button>
                                {!field.lockedPosition && (
                                  <span
                                    className="adm-icon-action adm-drag-handle"
                                    title="Arraste este card para mover para cima ou para baixo"
                                  >
                                    <span className="material-symbols-outlined">drag_indicator</span>
                                  </span>
                                )}
                                <button
                                  type="button"
                                  className="adm-icon-action"
                                  title="Duplicar campo"
                                  onClick={() => duplicateField(field)}
                                >
                                  <span className="material-symbols-outlined">content_copy</span>
                                </button>
                                {!field.core && (
                                  <button
                                    type="button"
                                    className="adm-icon-action danger"
                                    title="Excluir campo"
                                    onClick={() => {
                                      const next = formFields.filter((f) => f.id !== field.id);
                                      setFormFields(next);
                                      if (next.length > 0) setActiveFormFieldId(next[0].id);
                                    }}
                                  >
                                    <span className="material-symbols-outlined">delete</span>
                                  </button>
                                )}
                              </div>
                            </div>
                          </div>
                        );
                      }

                      return (
                        <div
                          key={field.id}
                          {...dragProps}
                          className={`adm-gforms-card ${!field.active ? "inactive" : ""} ${isDragging ? "dragging" : ""} ${isDragOver ? "drag-over" : ""}`}
                          onClick={() => setActiveFormFieldId(field.id)}
                        >
                          <div className="adm-gforms-collapsed-head">
                            <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                              <span
                                className={`material-symbols-outlined ${field.lockedPosition ? "" : "adm-drag-handle"}`}
                                style={field.lockedPosition ? { color: "#b45309" } : undefined}
                                title={field.lockedPosition ? "Posição bloqueada" : "Arraste para mover"}
                              >
                                {field.lockedPosition ? "lock" : "drag_indicator"}
                              </span>
                              <strong>{field.label}</strong>
                              {isReq && <span className="req-star"> *</span>}
                            </div>
                            <div className="button-row">
                              {field.type === "Sequência de números / Formato" && field.format && (
                                <span className="int-badge">{field.format}</span>
                              )}
                              {field.rule === "Obrigatório se identificado" && (
                                <span className="int-badge green">Obrigatório se identificado</span>
                              )}
                              {field.empresa1Field && (
                                <span className="int-badge green">Campos da Empresa 1</span>
                              )}
                              {field.draftNew && (
                                <span className="int-badge blue">Novo no rascunho</span>
                              )}
                              {field.core && (
                                <span className="adm-lock-pill">
                                  <span className="material-symbols-outlined" style={{ fontSize: "14px" }}>lock</span>
                                  Núcleo
                                </span>
                              )}
                              {!field.active && <span className="int-badge">Inativo</span>}
                            </div>
                          </div>
                          {field.help && <p className="adm-gforms-help">{field.help}</p>}
                          {field.type === "Select (Lista suspensa)" ? (
                            <div className="adm-gforms-select-preview">
                              <span>{field.options?.[0] ?? "Selecione…"}</span>
                              <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>expand_more</span>
                            </div>
                          ) : field.type === "Anexos" ? (
                            <div className="adm-gforms-attach-preview">
                              <span className="material-symbols-outlined">attach_file</span>
                              <span>
                                {field.attachmentTypes ?? "PDF e imagens (JPG, PNG)"} · até{" "}
                                {field.attachmentMaxMb ?? "10 MB"}
                              </span>
                            </div>
                          ) : (
                            <div className="adm-gforms-line-preview">
                              {field.placeholder || "Texto de resposta"}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {formBuilderSubTab === "visualizacao" && (
                <div className="adm-gforms-col" style={{ margin: "0 auto" }}>
                  <div className="adm-gforms-header-card">
                    <h2>Manifestação · portal</h2>
                    <p>
                      Pré-visualização exata de como o manifestante vê os campos ativos no portal.
                    </p>
                  </div>
                  <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
                    {formFields
                      .filter((f) => f.active)
                      .map((f) => (
                        <label key={f.id}>
                          <span>
                            {f.label} {f.rule !== "Opcional" && <span className="req-star">*</span>}
                          </span>
                          {f.help && (
                            <span className="field-hint" style={{ display: "block", marginTop: "2px" }}>
                              {f.help}
                            </span>
                          )}
                          {f.type === "Select (Lista suspensa)" ? (
                            <select defaultValue={f.options?.[0]}>
                              {(f.options ?? []).map((o) => (
                                <option key={o}>{o}</option>
                              ))}
                            </select>
                          ) : f.type === "Texto longo" ? (
                            <textarea rows={3} placeholder={f.placeholder || "Digite aqui…"} />
                          ) : f.type === "Anexos" ? (
                            <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
                              <input type="file" multiple />
                              <span className="field-hint">
                                {f.attachmentTypes ?? "PDF e imagens (JPG, PNG)"} · máximo{" "}
                                {f.attachmentMaxMb ?? "10 MB"} por arquivo
                              </span>
                            </div>
                          ) : f.type === "Sequência de números / Formato" &&
                            f.format === "Data de nascimento" ? (
                            <input type="date" />
                          ) : f.type === "Sequência de números / Formato" &&
                            f.format === "E-mail" ? (
                            <input type="email" placeholder={f.placeholder || "nome@dominio.com.br"} />
                          ) : (
                            <input
                              inputMode={
                                f.type === "Sequência de números / Formato" ? "numeric" : undefined
                              }
                              placeholder={f.placeholder || "Digite aqui…"}
                            />
                          )}
                        </label>
                      ))}
                  </section>
                </div>
              )}

              {formBuilderSubTab === "regras" && (
                <div className="adm-gforms-col" style={{ margin: "0 auto" }}>
                  <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                    <div className="int-toolbar">
                      <div>
                        <h3 style={{ margin: 0 }}>Versões e publicação</h3>
                        <p className="field-hint" style={{ marginTop: "4px" }}>
                          Campos do núcleo podem ser renomeados e reordenados, não apagados.
                        </p>
                      </div>
                      <div className="button-row">
                        <button
                          type="button"
                          className="button primary compact"
                          onClick={() => setModal("publicarForm")}
                        >
                          Publicar versão 8
                        </button>
                      </div>
                    </div>
                    <div className="button-row">
                      <span className="int-badge green">Publicada: versão 7 · 01/10/2026</span>
                      <span className="int-badge">Rascunho: versão 8</span>
                    </div>
                    <div className="int-table-wrap">
                      <table className="int-table">
                        <thead>
                          <tr>
                            <th>CAMPO</th>
                            <th>TIPO</th>
                            <th>REGRA</th>
                            <th>STATUS</th>
                          </tr>
                        </thead>
                        <tbody>
                          {formFields.map((f) => (
                            <tr key={f.id}>
                              <td><b>{f.label}</b></td>
                              <td>{f.type}</td>
                              <td>{f.rule}</td>
                              <td>
                                <span className={f.active ? "int-badge green" : "int-badge"}>
                                  {f.active ? "Ativo" : "Inativo"}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      <TablePagination />
                    </div>
                  </section>
                </div>
              )}
            </div>
          );
        })()}

        {a2Tab === "t" && (() => {
          type CatNode = { id: string; name: string; children?: CatNode[] };
          const catTree: CatNode[] = [
            {
              id: "capacitacao",
              name: "Capacitação",
              children: [
                {
                  id: "cursos-presenciais",
                  name: "Cursos presenciais",
                  children: [
                    { id: "inscricao", name: "Inscrição" },
                    { id: "certificado", name: "Certificado" },
                    { id: "cancelamento", name: "Cancelamento e reembolso" },
                  ],
                },
                {
                  id: "cursos-online",
                  name: "Cursos online",
                  children: [
                    { id: "acesso-ead", name: "Acesso à plataforma" },
                    { id: "certificado-ead", name: "Certificado digital" },
                  ],
                },
                {
                  id: "empretec",
                  name: "Empretec",
                  children: [
                    { id: "entrevista", name: "Entrevista de seleção" },
                    { id: "turmas", name: "Datas e turmas" },
                  ],
                },
              ],
            },
            {
              id: "atendimento",
              name: "Atendimento",
              children: [
                { id: "presencial", name: "Atendimento presencial" },
                { id: "segunda-via", name: "2ª via de documento" },
              ],
            },
            {
              id: "consultoria",
              name: "Consultoria",
              children: [
                { id: "agendamento", name: "Agendamento" },
                { id: "empresa1tec", name: "Empresa 1tec" },
              ],
            },
            {
              id: "financeiro",
              name: "Financeiro",
              children: [
                { id: "cobrancas", name: "Cobranças" },
                { id: "reembolso", name: "Estorno e reembolso" },
              ],
            },
            {
              id: "eventos",
              name: "Eventos e feiras",
              children: [
                { id: "programacao", name: "Programação" },
                { id: "credenciamento", name: "Credenciamento" },
              ],
            },
          ];

          const selectCategoryNode = (name: string, parentName: string) => {
            setSelectedCat(name);
            setSelectedCatParent(parentName);
          };

          return (
            <div className="adm-cat-layout">
              <aside className="adm-docs-sidebar">
                <div className="adm-docs-sidebar-head">
                  <span>Categorias</span>
                  <small className="field-hint">47 itens</small>
                </div>
                <div className="adm-docs-sidebar-list">
                  {catTree.map((topNode) => {
                    const isTopOpen = openTopCatMenu === topNode.id;
                    return (
                      <div key={topNode.id} className="adm-docs-menu-item">
                        <button
                          type="button"
                          className={`adm-docs-sidebar-trigger ${isTopOpen ? "active" : ""}`}
                          onClick={() => setOpenTopCatMenu(isTopOpen ? null : topNode.id)}
                        >
                          <span>{topNode.name}</span>
                          <span
                            className="material-symbols-outlined"
                            style={{
                              fontSize: "18px",
                              transform: isTopOpen ? "rotate(90deg)" : "none",
                              transition: "transform 0.18s ease",
                            }}
                          >
                            chevron_right
                          </span>
                        </button>

                        {topNode.children && (
                          <div className={`adm-tree-collapse ${isTopOpen ? "open" : ""}`}>
                            <div className="adm-tree-collapse-inner">
                              <div className="adm-docs-inline-sublist">
                                <button
                                  type="button"
                                  className={`adm-docs-dropdown-item header ${selectedCat === topNode.name ? "selected" : ""}`}
                                  onClick={() => selectCategoryNode(topNode.name, "Nível raiz")}
                                >
                                  <span>Editar "{topNode.name}"</span>
                                </button>
                                <div className="adm-docs-divider" />
                                {topNode.children.map((subNode) => (
                                  <div key={subNode.id} className="adm-docs-group">
                                    <button
                                      type="button"
                                      className={`adm-docs-dropdown-item group-title ${selectedCat === subNode.name ? "selected" : ""}`}
                                      onClick={() => selectCategoryNode(subNode.name, topNode.name)}
                                    >
                                      <span>{subNode.name}</span>
                                    </button>
                                    {subNode.children && subNode.children.length > 0 && (
                                      <div className="adm-docs-group-options">
                                        {subNode.children.map((leaf) => (
                                          <button
                                            key={leaf.id}
                                            type="button"
                                            className={`adm-docs-dropdown-item sub-option ${selectedCat === leaf.name ? "selected" : ""}`}
                                            onClick={() =>
                                              selectCategoryNode(leaf.name, subNode.name)
                                            }
                                          >
                                            <span>{leaf.name}</span>
                                          </button>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </aside>

              <div className="adm-cat-center">
                <section className="int-card adm-cat-edit-card">
                  <div className="int-toolbar">
                    <div>
                      <span className="field-hint">
                        {selectedCatParent} › {selectedCat}
                      </span>
                      <h3 style={{ margin: "2px 0 0" }}>{selectedCat}</h3>
                    </div>
                    <div className="button-row" style={{ alignItems: "center" }}>
                      <span className="field-hint">Ativa no portal</span>
                      <button
                        type="button"
                        className={`adm-toggle ${catActiveInPortal ? "on" : ""}`}
                        aria-label="Ativa no portal"
                        onClick={() => setCatActiveInPortal((prev) => !prev)}
                      />
                    </div>
                  </div>

                  <div className="adm-cat-inputs-stack">
                    <label>
                      Nome
                      <input value={selectedCat} onChange={(e) => setSelectedCat(e.target.value)} />
                    </label>
                    <label>
                      Categoria superior
                      <input
                        value={selectedCatParent}
                        onChange={(e) => setSelectedCatParent(e.target.value)}
                      />
                    </label>
                    <label>
                      Natureza padrão
                      <select defaultValue="Reclamação">
                        <option>Reclamação</option>
                        <option>Solicitação</option>
                      </select>
                    </label>
                  </div>
                </section>
              </div>
            </div>
          );
        })()}

        {a2Tab === "n" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="int-toolbar" style={{ justifyContent: "flex-end" }}>
              <button
                type="button"
                className="button primary compact adm-icon-btn"
                onClick={() => {
                  setNewChannelName("");
                  setNewChannelOrigin("");
                  setNewChannelRegister("Automático");
                  setChannelModalOpen(true);
                }}
              >
                <span className="material-symbols-outlined">add_circle</span>
                Canal
              </button>
            </div>

            <div className="adm-channels-grid">
              {channels.map((ch) => (
                <section
                  key={ch.id}
                  className={`int-card adm-channel-card ${!ch.active ? "inactive" : ""}`}
                >
                  <div className="adm-channel-head">
                    <div className="adm-channel-title-wrap">
                      <span className="adm-channel-icon">
                        <span className="material-symbols-outlined">{ch.icon}</span>
                      </span>
                      <div>
                        <h3 style={{ margin: 0 }}>{ch.name}</h3>
                        <span className={ch.active ? "int-badge green" : "int-badge"} style={{ marginTop: "4px" }}>
                          {ch.active ? "Ativo" : "Inativo"}
                        </span>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`adm-toggle ${ch.active ? "on" : ""}`}
                      aria-label={`Alternar ${ch.name}`}
                      onClick={() =>
                        setChannels((prev) =>
                          prev.map((item) =>
                            item.id === ch.id ? { ...item, active: !item.active } : item
                          )
                        )
                      }
                    />
                  </div>

                  <dl className="adm-channel-dl">
                    <div>
                      <dt>Origem</dt>
                      <dd>{ch.origin}</dd>
                    </div>
                    <div>
                      <dt>Registro</dt>
                      <dd>{ch.register}</dd>
                    </div>
                  </dl>
                </section>
              ))}
            </div>

            {channelModalOpen && (
              <div
                className="int-modal-overlay adm-blur-overlay"
                onClick={() => setChannelModalOpen(false)}
              >
                <div className="int-modal" onClick={(e) => e.stopPropagation()}>
                  <div className="int-modal-head">
                    <h3>Novo canal de entrada</h3>
                    <button
                      type="button"
                      className="int-modal-close"
                      onClick={() => setChannelModalOpen(false)}
                      aria-label="Fechar"
                    >
                      ×
                    </button>
                  </div>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newChannelName.trim()) return;
                      setChannels((prev) => [
                        ...prev,
                        {
                          id: `ch-${Date.now()}`,
                          name: newChannelName.trim(),
                          origin: newChannelOrigin.trim() || "Integração externa",
                          register: newChannelRegister,
                          icon: "hub",
                          active: true,
                        },
                      ]);
                      setChannelModalOpen(false);
                    }}
                  >
                    <div className="int-modal-body">
                      <label>
                        Nome do canal <span className="req-star">*</span>
                        <input
                          required
                          placeholder="Ex.: Totem presencial"
                          value={newChannelName}
                          onChange={(e) => setNewChannelName(e.target.value)}
                        />
                      </label>
                      <label>
                        Origem
                        <input
                          placeholder="Ex.: Agência Empresa 1/GO"
                          value={newChannelOrigin}
                          onChange={(e) => setNewChannelOrigin(e.target.value)}
                        />
                      </label>
                      <label>
                        Tipo de registro
                        <select
                          value={newChannelRegister}
                          onChange={(e) => setNewChannelRegister(e.target.value)}
                        >
                          <option>Automático</option>
                          <option>Pré-registro</option>
                          <option>Operador</option>
                        </select>
                      </label>
                    </div>
                    <div className="int-modal-foot">
                      <button
                        type="button"
                        className="button secondary compact"
                        onClick={() => setChannelModalOpen(false)}
                      >
                        Cancelar
                      </button>
                      <button type="submit" className="button primary compact">
                        Adicionar canal
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {a2Tab === "m" && (
          <div className="int-table-wrap">
            <table className="int-table">
              <thead>
                <tr>
                  <th>NATUREZA</th>
                  <th>GRAVIDADE</th>
                  <th>EXEMPLOS</th>
                  <th>PRAZO DE APURAÇÃO</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Fraude e corrupção</td>
                  <td><span className="int-badge red">Grave</span></td>
                  <td>Direcionamento de licitação, propina</td>
                  <td>60 dias</td>
                </tr>
                <tr>
                  <td>Assédio moral ou sexual</td>
                  <td><span className="int-badge red">Grave</span></td>
                  <td>Humilhação, constrangimento</td>
                  <td>45 dias</td>
                </tr>
                <tr>
                  <td>Conflito de interesse</td>
                  <td><span className="int-badge">Média</span></td>
                  <td>Contratar parente, uso de cargo</td>
                  <td>60 dias</td>
                </tr>
                <tr>
                  <td>Infração ética leve</td>
                  <td><span className="int-badge">Leve</span></td>
                  <td>Conduta inadequada no atendimento</td>
                  <td>30 dias</td>
                </tr>
              </tbody>
            </table>
            <TablePagination />
          </div>
        )}

        {a2Tab === "x" && (() => {
          let levelCounter = 0;

          return (
            <div className="two-cols">
              <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "18px" }}>
                <div className="int-toolbar" style={{ alignItems: "flex-start" }}>
                  <div>
                    <h3 style={{ margin: 0 }}>Limites de anexos</h3>
                    <p className="field-hint" style={{ marginTop: "4px" }}>
                      Defina a cota de arquivos, peso máximo e extensões aceitas no portal.
                    </p>
                  </div>
                  <span className="int-test-badge">T20</span>
                </div>

                <div className="adm-stepper-grid">
                  <div className="adm-stepper-card">
                    <div className="adm-stepper-head">
                      <b>Arquivos por envio</b>
                      <span className="field-hint">Mín. aceito: 5</span>
                    </div>
                    <div className="adm-stepper-ctrl">
                      <button
                        type="button"
                        className="adm-stepper-btn"
                        onClick={() => setMaxFiles((v) => Math.max(5, v - 1))}
                        disabled={maxFiles <= 5}
                      >
                        −
                      </button>
                      <div className="adm-stepper-val">
                        <b>{maxFiles}</b>
                      </div>
                      <button
                        type="button"
                        className="adm-stepper-btn"
                        onClick={() => setMaxFiles((v) => v + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="adm-stepper-card">
                    <div className="adm-stepper-head">
                      <b>Tamanho por arquivo</b>
                      <span className="field-hint">Mín. aceito: 5 MB</span>
                    </div>
                    <div className="adm-stepper-ctrl">
                      <button
                        type="button"
                        className="adm-stepper-btn"
                        onClick={() => setMaxFileMb((v) => Math.max(5, v - 1))}
                        disabled={maxFileMb <= 5}
                      >
                        −
                      </button>
                      <div className="adm-stepper-val">
                        <b>{maxFileMb}</b>
                        <span>MB</span>
                      </div>
                      <button
                        type="button"
                        className="adm-stepper-btn"
                        onClick={() => setMaxFileMb((v) => v + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>

                <div className="adm-capacity-banner">
                  <div className="adm-capacity-left">
                    <span className="material-symbols-outlined">database</span>
                    <span>Capacidade máxima total por manifestação:</span>
                  </div>
                  <b>
                    {maxFiles * maxFileMb} MB ({maxFiles} × {maxFileMb} MB)
                  </b>
                </div>

                <div className="adm-attach-example">
                  <div className="adm-attach-example-icon">
                    <span className="material-symbols-outlined">attach_file</span>
                  </div>
                  <div>
                    <b>Anexar evidências ou documentos (opcional)</b>
                    <p>
                      Envie até <b>{maxFiles} arquivos</b> (máx. <b>{maxFileMb} MB</b> cada).
                      Formatos aceitos: <b>PDF, JPG, JPEG, PNG, AVI, MP3, MP4, OGG</b>.
                    </p>
                  </div>
                </div>
              </section>

              <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
                <div>
                  <h3 style={{ margin: 0 }}>Cargo ou nível do envolvido (P3)</h3>
                  <p className="field-hint" style={{ marginTop: "4px" }}>
                    Arraste para definir a hierarquia usada no fluxograma da A3.
                  </p>
                </div>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {p3Levels.map((lvl, idx) => {
                    if (!lvl.undefinedLevel) levelCounter += 1;
                    const badgeText = lvl.undefinedLevel
                      ? "Indefinido"
                      : levelCounter === 1
                        ? "1º · Mais alto"
                        : `${levelCounter}º nível`;
                    const badgeClass = lvl.undefinedLevel
                      ? "int-badge"
                      : levelCounter === 1
                        ? "adm-level-pill top"
                        : "adm-level-pill";

                    return (
                      <div
                        key={lvl.id}
                        draggable
                        onDragStart={() => setDraggedP3Index(idx)}
                        onDragOver={(e) => {
                          e.preventDefault();
                          if (dragOverP3Index !== idx) setDragOverP3Index(idx);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          if (draggedP3Index !== null && draggedP3Index !== idx) {
                            setP3Levels((prev) => {
                              const next = [...prev];
                              const [moved] = next.splice(draggedP3Index, 1);
                              next.splice(idx, 0, moved);
                              return next;
                            });
                          }
                          setDraggedP3Index(null);
                          setDragOverP3Index(null);
                        }}
                        onDragEnd={() => {
                          setDraggedP3Index(null);
                          setDragOverP3Index(null);
                        }}
                        className={`adm-p3-row ${!lvl.active ? "off" : ""} ${dragOverP3Index === idx && draggedP3Index !== idx ? "drag-over" : ""}`}
                      >
                        <div className="adm-p3-left">
                          <span className="material-symbols-outlined adm-drag-handle">
                            drag_indicator
                          </span>
                          <span className={badgeClass}>{badgeText}</span>
                          <b>{lvl.name}</b>
                        </div>
                        <button
                          type="button"
                          className={`adm-toggle ${lvl.active ? "on" : ""}`}
                          aria-label={`Alternar ${lvl.name}`}
                          onClick={() =>
                            setP3Levels((prev) =>
                              prev.map((item) =>
                                item.id === lvl.id ? { ...item, active: !item.active } : item
                              )
                            )
                          }
                        />
                      </div>
                    );
                  })}
                </div>

                <div className="adm-queue-note">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="16" x2="12" y2="12" />
                    <line x1="12" y1="8" x2="12.01" y2="8" />
                  </svg>
                  <span>
                    A ordem acima define o nível hierárquico mais alto quando múltiplos envolvidos
                    são citados. O <b>fluxograma da A3</b> utiliza exatamente esta sequência para
                    roteamento de alçada.
                  </span>
                </div>
              </section>
            </div>
          );
        })()}
      </div>
    );
  }

  if (screen === "A3") {
    const stages = [
      ["Em triagem", "fase: triagem"],
      ["Em tratamento", "fase: tratamento"],
      ["Aguardando área", "fase: aguardando terceiro"],
      ["Minuta recebida", "fase: tratamento"],
      ["Aguardando manifestante", "fase: aguardando terceiro"],
      ["Encerrada", "fase: encerrada"],
    ];

    return (
      <div className="int-page">
        <div className="int-page-head">
          <div>
            <h1>Fluxos e prazos</h1>
          </div>
          <div className="button-row" style={{ alignItems: "center" }}>
            {formValidated && (
              <span className="int-badge green">Formulário validado</span>
            )}
            <button
              type="button"
              className="button secondary compact adm-icon-btn"
              onClick={() => setFormValidated(true)}
            >
              <span className="material-symbols-outlined">fact_check</span>
              Validar
            </button>
            <button
              type="button"
              className="button primary compact adm-icon-btn"
              onClick={() => setModal("publicarForm")}
            >
              <span className="material-symbols-outlined">publish</span>
              Publicar versão 8
            </button>
            <button
              type="button"
              className="button secondary compact adm-icon-btn"
              onClick={() => setScreen("G1")}
            >
              <span className="material-symbols-outlined">history</span>
              Histórico de alterações
            </button>
          </div>
        </div>

        <div className="adm-underline-tabs">
          {[
            ["f", "Desenho do fluxo"],
            ["p", "Regras de prazo"],
            ["c", "Calendário e cobrança"],
            ["d", "Fluxograma de denúncias"],
          ].map(([k, l]) => (
            <button
              key={k}
              type="button"
              className={a3Tab === k ? "active" : ""}
              onClick={() => setA3Tab(k as typeof a3Tab)}
            >
              {l}
            </button>
          ))}
        </div>

        {a3Tab === "f" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="int-toolbar">
              <label style={{ minWidth: "260px" }}>
                Fluxo
                <select defaultValue="Manifestação de Ouvidoria">
                  <option>Manifestação de Ouvidoria</option>
                  <option>Denúncia</option>
                </select>
              </label>
              <div className="button-row" style={{ alignItems: "center" }}>
                <span className="int-badge green">Publicada: versão 5</span>
                <span className="int-badge">Rascunho: versão 6</span>
                <button className="button secondary compact">+ Etapa</button>
                <button className="button secondary compact">Validar</button>
                <button className="button primary compact" onClick={() => setModal("pubFluxo")}>
                  Publicar versão 6
                </button>
              </div>
            </div>

            <div className="adm-flow-row">
              {stages.map(([t, d], idx) => (
                <div className="adm-flow-step-wrap" key={t}>
                  {idx > 0 && <span className="adm-flow-arrow">→</span>}
                  <button
                    type="button"
                    className={selectedFlowStage === idx ? "adm-flow-step active" : "adm-flow-step"}
                    onClick={() => setSelectedFlowStage(idx)}
                  >
                    <b>{t}</b>
                    <span>{d}</span>
                  </button>
                </div>
              ))}
            </div>

            <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <h3 style={{ margin: 0 }}>Transições</h3>
              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>DE</th>
                      <th>PARA</th>
                      <th>EVENTO</th>
                      <th>CONDIÇÕES</th>
                      <th>AÇÕES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Em triagem", "Em tratamento", "CONFIRMAR_TRIAGEM", "Natureza, categoria e unidade", "Calcular prazo pela regra mais específica"],
                      ["Em triagem", "Arquivada", "ARQUIVAR", "Motivo: spam ou duplicada", "Duplicada: e-mail com o protocolo original"],
                      ["Em triagem", "Arquivada", "JUNTAR", "Protocolo de destino", "Copiar relato e anexos como complemento"],
                      ["Triagem ou tratamento", "(sai da Ouvidoria)", "CONVERTER_DENUNCIA", "Motivo", "Mover para a Comissão padrão · cancelar encaminhamentos"],
                      ["Tratamento", "(recalculado)", "ENCAMINHAR", "Área, interlocutor e prazo ≤ prazo final", "Modelo “Encaminhamento” · abrir encaminhamento"],
                      ["Tratamento", "Encerrada", "ENCERRAR", "Resposta conclusiva · pendências da etapa", "Cancelar encaminhamentos · enviar pesquisa"],
                    ].map((r) => (
                      <tr key={r[2]}>
                        <td>{r[0]}</td>
                        <td>{r[1]}</td>
                        <td className="protocol-number">{r[2]}</td>
                        <td>{r[3]}</td>
                        <td>{r[4]}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <TablePagination />
              </div>
            </section>

            <div className="info">
              <img src="/assets/info.svg" alt="" />
              <span>
                <b>Status calculado:</b> complemento aberto → Aguardando manifestante; área aberta →
                Aguardando área; todas devolveram → Minuta recebida; senão → Em tratamento.
              </span>
            </div>
          </div>
        )}

        {a3Tab === "p" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="int-table-wrap">
              <table className="int-table">
                <thead>
                  <tr>
                    <th>NATUREZA</th>
                    <th>CATEGORIA</th>
                    <th>CANAL</th>
                    <th>UNIDADE</th>
                    <th>PRAZO</th>
                    <th>CONTAGEM</th>
                    <th>PRORROGAÇÃO</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td>Todas</td>
                    <td>Todas</td>
                    <td>Todos</td>
                    <td>Todas</td>
                    <td>30 dias</td>
                    <td>Corridos</td>
                    <td>1 × igual período · decide o Admin</td>
                  </tr>
                  <tr>
                    <td>Solicitação</td>
                    <td>Atendimento › 2ª via</td>
                    <td>Todos</td>
                    <td>Todas</td>
                    <td>5 dias</td>
                    <td>Úteis</td>
                    <td>+5</td>
                  </tr>
                  <tr>
                    <td>Consulta ao Código de Ética</td>
                    <td>Todas</td>
                    <td>Todos</td>
                    <td>Empresa 1 Nacional</td>
                    <td>20 dias</td>
                    <td>Úteis</td>
                    <td>+20</td>
                  </tr>
                  <tr>
                    <td colSpan={4}>Resposta da área (encaminhamento) · nunca passa do prazo final</td>
                    <td>20 dias</td>
                    <td>Corridos</td>
                    <td>1 × igual período · decide o Admin</td>
                  </tr>
                </tbody>
              </table>
              <TablePagination />
            </div>
            <p className="field-hint">
              Vence a regra mais específica. O prazo é calculado ao sair da triagem e fica gravado no
              registro.
            </p>
          </div>
        )}

        {a3Tab === "c" && (
          <div className="two-cols">
            <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <h3 style={{ margin: 0 }}>Novembro de 2026</h3>
              <div className="adm-cal">
                {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => (
                  <div className="adm-cal-head" key={i}>{d}</div>
                ))}
                {Array.from({ length: 30 }, (_, i) => {
                  const day = i + 1;
                  const wd = day % 7;
                  const isHoliday = [2, 15, 20].includes(day);
                  const isWeekend = wd === 0 || wd === 1;
                  return (
                    <div
                      key={day}
                      className={`adm-cal-day ${isHoliday ? "holiday" : isWeekend ? "weekend" : ""}`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
              <p className="field-hint">
                Feriados: 02/11 Finados, 15/11 Proclamação da República, 20/11 Consciência Negra.
              </p>
            </section>
            <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
              <div className="int-toolbar">
                <h3 style={{ margin: 0 }}>Cobrança de SLA</h3>
                <span className="int-test-badge">T38</span>
              </div>
              <div className="int-toolbar">
                <span className="int-sem g"><i /> 3 dias antes</span>
                <span className="field-hint">Lembrete ao responsável e ao interlocutor</span>
              </div>
              <div className="int-toolbar">
                <span className="int-sem y"><i /> No dia do vencimento</span>
                <span className="field-hint">Alerta ao responsável e ao gestor</span>
              </div>
              <div className="int-toolbar">
                <span className="int-sem r"><i /> 1 dia depois</span>
                <span className="field-hint">Escalonamento ao gestor da unidade</span>
              </div>
              <a onClick={() => setScreen("A4")}>Editar os textos das cobranças</a>
            </section>
          </div>
        )}

        {a3Tab === "d" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="int-table-wrap">
              <table className="int-table">
                <thead>
                  <tr>
                    <th>NATUREZA</th>
                    <th>NÍVEL MAIS ALTO INFORMADO</th>
                    <th>QUEM RECEBE</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>Qualquer</td><td>Diretoria ou conselho</td><td>Comissão de diretoria · dupla custódia</td></tr>
                  <tr><td>Fraude e corrupção</td><td>Gerência ou coordenação</td><td>Comissão de Ética Nacional</td></tr>
                  <tr><td>Assédio</td><td>Empregado</td><td>Comissão de Ética da UF</td></tr>
                  <tr><td>Infração ética leve</td><td>Empregado</td><td>Comissão de Ética da UF</td></tr>
                  <tr><td>Qualquer</td><td>Não sei · conversão da Ouvidoria</td><td>Comissão padrão</td></tr>
                </tbody>
              </table>
              <TablePagination />
            </div>
            <div className="two-cols">
              <section className="int-card">
                <h3>Comissão padrão</h3>
                <label style={{ marginTop: "10px" }}>
                  Recebe conversões, nível “não sei” e casos sem 2 membros livres
                  <select defaultValue="Comissão de Ética Nacional">
                    <option>Comissão de Ética Nacional</option>
                    <option>Comissão de diretoria</option>
                  </select>
                </label>
              </section>
              <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <h3>Início automático da análise</h3>
                <div className="int-toolbar">
                  <span>Comissão de Ética Nacional</span>
                  <span className="adm-toggle" />
                </div>
                <div className="int-toolbar">
                  <span>Comissão de diretoria</span>
                  <span className="adm-toggle on" />
                </div>
                <div className="int-toolbar">
                  <span>Comissões de Ética das UFs</span>
                  <span className="adm-toggle on" />
                </div>
              </section>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (screen === "A4") {
    const templates = [
      "Abertura do protocolo",
      "Pedido de complemento",
      "Resposta final e pesquisa",
      "Cobrança de complemento",
      "Encaminhamento",
      "Lembrete 3 dias antes",
      "Prazo vencido",
      "Denunciante: recebimento",
    ];
    return (
      <div className="int-page">
        <div className="int-page-head">
          <div>
            <h1>Textos e notificações</h1>
          </div>
          <div className="button-row" style={{ alignItems: "center" }}>
            {formValidated && (
              <span className="int-badge green">Formulário validado</span>
            )}
            <button
              type="button"
              className="button secondary compact adm-icon-btn"
              onClick={() => setFormValidated(true)}
            >
              <span className="material-symbols-outlined">fact_check</span>
              Validar
            </button>
            <button
              type="button"
              className="button primary compact adm-icon-btn"
              onClick={() => setModal("publicarForm")}
            >
              <span className="material-symbols-outlined">publish</span>
              Publicar versão 8
            </button>
            <button
              type="button"
              className="button secondary compact adm-icon-btn"
              onClick={() => setScreen("G1")}
            >
              <span className="material-symbols-outlined">history</span>
              Histórico de alterações
            </button>
          </div>
        </div>

        <div className="adm-a4-grid">
          <section className="int-card" style={{ padding: "14px", display: "flex", flexDirection: "column", gap: "6px" }}>
            <span className="adm-section-label">MODELOS</span>
            {templates.map((t) => (
              <button
                key={t}
                type="button"
                className={a4Selected === t ? "adm-tree-node selected" : "adm-tree-node"}
                onClick={() => setA4Selected(t)}
              >
                {t}
              </button>
            ))}
          </section>

          <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="int-toolbar">
              <h3 style={{ margin: 0 }}>{a4Selected}</h3>
              <span className="int-test-badge">T13</span>
            </div>
            <label>
              Quando enviar
              <select defaultValue="Registro da manifestação (abertura)">
                <option>Registro da manifestação (abertura)</option>
                <option>Evento ENCAMINHAR</option>
                <option>Evento PEDIR_COMPLEMENTO</option>
                <option>Evento ENCERRAR</option>
              </select>
            </label>
            <label>
              Assunto
              <input defaultValue="Recebemos sua manifestação {{protocolo}}" />
            </label>
            <label>
              Texto
              <textarea
                rows={7}
                defaultValue={
                  "Olá, {{nome}}.\n\nRecebemos sua manifestação. O número do protocolo é {{protocolo}} e o prazo de resposta é {{prazo}}.\n\nAcompanhe em {{link_acompanhamento}} com a sua chave de acesso.\n\nOuvidoria Empresa 1"
                }
              />
            </label>
            <div className="button-row" style={{ flexWrap: "wrap" }}>
              {["{{nome}}", "{{protocolo}}", "{{prazo}}", "{{link_acompanhamento}}"].map((v) => (
                <span className="int-badge green" key={v}>{v}</span>
              ))}
            </div>
          </section>

          <section className="int-card" style={{ padding: 0, overflow: "hidden" }}>
            <div style={{ padding: "12px 16px", background: "#f8fafc", borderBottom: "1px solid #e2e8f0", fontSize: "13px" }}>
              <b>Assunto:</b> Recebemos sua manifestação 2026-000123
            </div>
            <div style={{ padding: "12px 16px", background: "var(--green)", color: "#fff", display: "flex", alignItems: "center", gap: "10px" }}>
              <b>LOGO DA EMPRESA</b> · Ouvidoria
            </div>
            <div style={{ padding: "18px", display: "flex", flexDirection: "column", gap: "10px", fontSize: "13.5px" }}>
              <p>Olá, Carla Mendes de Souza.</p>
              <p>
                Recebemos sua manifestação. O número do protocolo é <b>2026-000123</b> e o prazo de
                resposta é <b>11/11/2026</b>.
              </p>
              <p>
                Acompanhe em <a>ouvidoria.empresa1.com.br/acompanhar</a> com a sua chave de acesso.
              </p>
              <p>Ouvidoria Empresa 1</p>
            </div>
          </section>
        </div>
      </div>
    );
  }

  if (screen === "A5") {
    return (
      <div className="int-page">
        <div className="int-page-head">
          <div>
            <h1>Segurança e privacidade</h1>
          </div>
          <button className="button secondary compact" onClick={() => setScreen("G2")}>
            Ver alertas gerados
          </button>
        </div>

        <div className="two-cols">
          <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <h3 style={{ margin: 0 }}>Sessão e senha</h3>
            <div className="two-cols">
              <label>
                Encerrar sessão inativa após
                <select defaultValue="30 minutos">
                  <option>15 minutos</option>
                  <option>30 minutos</option>
                  <option>60 minutos</option>
                </select>
              </label>
              <label>
                Duração máxima da sessão
                <select defaultValue="10 horas">
                  <option>8 horas</option>
                  <option>10 horas</option>
                </select>
              </label>
              <label>
                Senha local: tamanho mínimo
                <input defaultValue="12 caracteres" />
              </label>
              <label>
                Troca obrigatória
                <input defaultValue="A cada 180 dias" />
              </label>
            </div>
            <div>
              <button className="button secondary compact">Encerrar sessões de um usuário</button>
            </div>
          </section>

          <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <h3 style={{ margin: 0 }}>MFA por perfil</h3>
            <div className="int-table-wrap">
              <table className="int-table">
                <thead>
                  <tr>
                    <th>PERFIL</th>
                    <th>MFA</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Administrador e administrador técnico", true],
                    ["Comissão de Ética e investigadores", true],
                    ["Auditor", true],
                    ["Gestor", true],
                    ["Operador", true],
                    ["Interlocutor e temporário (configurável)", false],
                  ].map(([p, on]) => (
                    <tr key={String(p)}>
                      <td>{p}</td>
                      <td><span className={`adm-toggle ${on ? "on" : ""}`} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <TablePagination />
            </div>
          </section>

          <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <h3 style={{ margin: 0 }}>Bloqueio automático e alertas de uso indevido</h3>
            {[
              ["Exportação em massa", "acima de 5.000 registros"],
              ["Downloads em excesso", "mais de 50 em 10 min"],
              ["Acesso fora do horário", "entre 22h e 6h"],
              ["Negações seguidas", "5 → bloqueia por 30 min"],
              ["Consultas a denúncias sigilosas", "mais de 10 em 1 h"],
            ].map(([k, v]) => (
              <div className="int-toolbar" key={k}>
                <span>{k}</span>
                <b>{v}</b>
              </div>
            ))}
          </section>

          <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
            <h3 style={{ margin: 0 }}>Conflito de interesse</h3>
            {[
              ["Marcos A. Ferreira", "não vê denúncias da Unidade de Compras BA"],
              ["Membros da Comissão de Ética da UF", "não veem denúncias da própria unidade"],
              ["Envolvido Diretoria ou risco crítico", "dupla custódia · acesso por 8 horas"],
              ["Fila de exceção da distribuição", "0 casos sem Comissão disponível"],
            ].map(([k, v]) => (
              <div className="int-toolbar" key={k}>
                <span>{k}</span>
                <span className="field-hint">{v}</span>
              </div>
            ))}
            <div>
              <button className="button secondary compact">+ Regra</button>
            </div>
          </section>
        </div>

        <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
          <h3 style={{ margin: 0 }}>Pedidos do titular (LGPD)</h3>
          <div className="int-table-wrap">
            <table className="int-table">
              <thead>
                <tr>
                  <th>PEDIDO</th>
                  <th>TIPO</th>
                  <th>PRAZO</th>
                  <th>SITUAÇÃO</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="protocol-number">LGPD-2026-0031</td>
                  <td>Acesso</td>
                  <td><span className="int-sem g"><i /> 25/11/2026</span></td>
                  <td>Aguardando confirmação do e-mail</td>
                </tr>
                <tr>
                  <td className="protocol-number">LGPD-2026-0029</td>
                  <td>Correção</td>
                  <td><span className="int-sem y"><i /> 12/11/2026</span></td>
                  <td>Em atendimento</td>
                </tr>
                <tr>
                  <td className="protocol-number">LGPD-2026-0024</td>
                  <td>Eliminação</td>
                  <td>Concluído</td>
                  <td>Negado: guarda mínima de denúncia</td>
                </tr>
              </tbody>
            </table>
            <TablePagination />
          </div>
        </section>
      </div>
    );
  }

  if (screen === "A6") {
    const integrations = [
      ["Salesforce", "API REST · criar e consultar", "ok"],
      ["Indecx", "NPS · criar e consultar", "ok"],
      ["Power BI", "Extração incremental", "ok"],
      ["QlikSense", "Extração incremental", "warn"],
      ["WhatsApp", "Texto e áudio como anexo · só manifestação", "ok"],
      ["Caixa da Ouvidoria", "Envio e recebimento de e-mail", "ok"],
      ["SIEM", "Syslog TLS", "ok"],
      ["Microsoft Entra ID", "SSO SAML/OIDC e MFA", "ok"],
      ["Webhooks", "3 destinos", "ok"],
    ];

    return (
      <div className="int-page">
        <div className="int-page-head">
          <div>
            <h1>Integrações</h1>
          </div>
        </div>

        <div className="adm-underline-tabs">
          <button
            type="button"
            className={a6Tab === "i" ? "active" : ""}
            onClick={() => setA6Tab("i")}
          >
            Integrações
          </button>
          <button
            type="button"
            className={a6Tab === "a" ? "active" : ""}
            onClick={() => setA6Tab("a")}
          >
            Documentação da API
          </button>
        </div>

        {a6Tab === "i" ? (
          <div className="how-grid">
            {integrations.map(([name, desc, status]) => (
              <section className="int-card" key={name} style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
                <div className="int-toolbar">
                  <b>{name}</b>
                  <span className={`int-badge ${status === "ok" ? "green" : "red"}`}>
                    {status === "ok" ? "Conectado" : "Expira em 5 dias"}
                  </span>
                </div>
                <span className="field-hint">{desc}</span>
                <div>
                  <button className="button secondary compact">Configurar</button>
                </div>
              </section>
            ))}
          </div>
        ) : (
          <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "14px" }}>
            <div className="int-toolbar">
              <div>
                <b>API Ouvidoria</b> <span className="int-badge green">OpenAPI 3.0 · v1</span>
              </div>
              <span className="int-test-badge">T17</span>
            </div>
            <div className="adm-endpoint">
              <span className="int-badge green">POST</span>
              <code>/v1/manifestacoes</code>
              <span className="field-hint">Criar manifestação</span>
            </div>
            <div className="adm-endpoint">
              <span className="int-badge">GET</span>
              <code>/v1/manifestacoes/{"{protocolo}"}</code>
              <span className="field-hint">Consultar manifestação</span>
            </div>
            <div className="adm-endpoint">
              <span className="int-badge">PUT</span>
              <code>/v1/pesquisas/{"{protocolo}"}</code>
              <span className="field-hint">Registrar nota (Indecx)</span>
            </div>
          </section>
        )}
      </div>
    );
  }

  return (
    <div className="int-page">
      <div className="int-page-head">
        <div>
          <h1>Importação em bloco</h1>
        </div>
      </div>

      <div className="complaint-steps" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        {["Enviar arquivo", "Mapear colunas", "Pré-visualizar e validar"].map((label, idx) => (
          <div key={label} className={idx + 1 <= a7Step ? "done" : ""}>
            <span />
            <p>
              {idx + 1}. {label}
            </p>
          </div>
        ))}
      </div>

      {a7Step === 1 && (
        <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <label>
            O que importar
            <select defaultValue="Manifestações históricas">
              <option>Manifestações históricas</option>
              <option>Usuários</option>
              <option>Contatos para campanhas</option>
              <option>Categorias</option>
            </select>
          </label>
          <div className="complaint-dropzone">
            <p>
              <strong>Arraste o arquivo</strong> ou <a>escolha no computador</a>
            </p>
            <span>TXT, XLS, XLSX, SQL, JSON ou CSV · até 200 MB</span>
          </div>
          <div className="int-toolbar">
            <span>historico_ouvidoria_GO_2024_2025.xlsx · 18,4 MB · 1.263 linhas</span>
            <span className="int-badge green">Pronto</span>
          </div>
          <div className="button-row" style={{ justifyContent: "flex-end" }}>
            <button className="button primary compact" onClick={() => setA7Step(2)}>
              Avançar
            </button>
          </div>
        </section>
      )}

      {a7Step === 2 && (
        <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="int-table-wrap">
            <table className="int-table">
              <thead>
                <tr>
                  <th>COLUNA DO ARQUIVO</th>
                  <th>EXEMPLO</th>
                  <th>CAMPO DA PLATAFORMA</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["NUM_PROTOCOLO", "2024-GO-00871", "Protocolo"],
                  ["DT_ABERTURA", "12/03/2024", "Data de registro"],
                  ["TIPO", "RECLAMACAO", "Natureza"],
                  ["ASSUNTO", "Curso presencial", "Categoria"],
                  ["NOME_CLIENTE", "José Arantes", "Nome do manifestante"],
                  ["DESCRICAO", "Não recebi o certificado…", "Relato"],
                ].map(([col, ex, target]) => (
                  <tr key={col}>
                    <td className="protocol-number">{col}</td>
                    <td>{ex}</td>
                    <td>
                      <select defaultValue={target}>
                        <option>{target}</option>
                        <option>Ignorar</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <TablePagination />
          </div>
          <div className="int-toolbar">
            <button className="button secondary compact" onClick={() => setA7Step(1)}>
              Voltar
            </button>
            <button className="button primary compact" onClick={() => setA7Step(3)}>
              Avançar
            </button>
          </div>
        </section>
      )}

      {a7Step === 3 && (
        <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          <div className="how-grid">
            <div className="int-card int-kpi">
              <span>Linhas válidas</span>
              <b style={{ color: "var(--green)" }}>1.248</b>
            </div>
            <div className="int-card int-kpi">
              <span>Com erro</span>
              <b style={{ color: "#dc2626" }}>15</b>
            </div>
            <div className="int-card int-kpi">
              <span>Duplicadas ignoradas</span>
              <b>0</b>
            </div>
          </div>
          <div className="int-table-wrap">
            <table className="int-table">
              <thead>
                <tr>
                  <th>LINHA</th>
                  <th>COLUNA</th>
                  <th>PROBLEMA</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>88</td>
                  <td className="protocol-number">DT_ABERTURA</td>
                  <td>Data inválida: 31/02/2024</td>
                </tr>
                <tr>
                  <td>412</td>
                  <td className="protocol-number">TIPO</td>
                  <td>Natureza desconhecida: “RECLAMAÇÃO/ELOGIO”</td>
                </tr>
                <tr>
                  <td>977</td>
                  <td className="protocol-number">ASSUNTO</td>
                  <td>Categoria não encontrada: “Feira 2024”</td>
                </tr>
              </tbody>
            </table>
            <TablePagination />
          </div>
          <div className="int-toolbar">
            <button className="button secondary compact" onClick={() => setA7Step(2)}>
              Voltar
            </button>
            <div className="button-row">
              <button className="button secondary compact">Baixar relatório de erros</button>
              <button className="button primary compact" onClick={() => setScreen("O2")}>
                Importar 1.248 registros
              </button>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
