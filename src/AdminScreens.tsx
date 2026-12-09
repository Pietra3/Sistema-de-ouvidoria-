import { useEffect, useRef, useState, type FormEvent } from "react";
import { TablePagination } from "./TablePagination";
import { RichTextEditor } from "./RichTextEditor";

type OrgUnit = {
  id: string;
  name: string;
  sigla: string;
  uf?: string;
  parentId: string | null;
  responsavel: string;
  operadores: number;
  interlocutores: number;
};

const BRAZIL_UFS = [
  "AC", "AL", "AP", "AM", "BA", "CE", "DF", "ES", "GO",
  "MA", "MT", "MS", "MG", "PA", "PB", "PR", "PE", "PI",
  "RJ", "RN", "RS", "RO", "RR", "SC", "SP", "SE", "TO",
];

type A3DeadlineRule = {
  id: string;
  isDefault?: boolean;
  natureza: string;
  categoria: string;
  canal: string;
  unidade: string;
  prazoResposta: number;
  prazoArea: number;
  contagem: "Corridos" | "Úteis";
  limiteProrrogacoes: number;
};

const INITIAL_A3_DEADLINE_RULES: A3DeadlineRule[] = [
  {
    id: "rule-default",
    isDefault: true,
    natureza: "",
    categoria: "",
    canal: "",
    unidade: "",
    prazoResposta: 30,
    prazoArea: 20,
    contagem: "Corridos",
    limiteProrrogacoes: 1,
  },
  {
    id: "rule-1",
    natureza: "Solicitação",
    categoria: "Atendimento › 2ª via",
    canal: "",
    unidade: "",
    prazoResposta: 5,
    prazoArea: 3,
    contagem: "Úteis",
    limiteProrrogacoes: 1,
  },
  {
    id: "rule-2",
    natureza: "Consulta ao Código de Ética",
    categoria: "",
    canal: "",
    unidade: "Empresa 1 Nacional",
    prazoResposta: 20,
    prazoArea: 15,
    contagem: "Úteis",
    limiteProrrogacoes: 1,
  },
];

const UF_NOV_HOLIDAYS: Record<string, Array<{ day: number; label: string }>> = {
  AC: [{ day: 17, label: "17/11 Tratado de Petrópolis (AC)" }],
  AL: [{ day: 30, label: "30/11 Dia do Evangélico (AL)" }],
  DF: [{ day: 30, label: "30/11 Dia do Evangélico (DF)" }],
  MA: [{ day: 20, label: "20/11 Consciência Negra (MA)" }],
  PB: [{ day: 5, label: "05/11 Dia do Município (PB)" }],
  RJ: [{ day: 20, label: "20/11 Zumbi dos Palmares (RJ)" }],
  RN: [{ day: 21, label: "21/11 Nossa Sra. da Apresentação (RN)" }],
  RO: [{ day: 4, label: "04/11 Criação do Estado (RO)" }],
};

function formatA3RuleLabel(r: A3DeadlineRule): string {
  if (r.isDefault) return "Regra padrão (todos os filtros vazios)";
  const parts = [
    r.natureza || "Todas",
    r.categoria || "Todas",
    r.canal || "Todos",
    r.unidade || "Todas",
  ];
  return parts.join(" · ");
}

function findA3RuleTie(rules: A3DeadlineRule[]): [A3DeadlineRule, A3DeadlineRule] | null {
  const specificity = (r: A3DeadlineRule) =>
    [r.natureza, r.categoria, r.canal, r.unidade].filter(Boolean).length;
  for (let i = 0; i < rules.length; i++) {
    for (let j = i + 1; j < rules.length; j++) {
      const a = rules[i];
      const b = rules[j];
      if (a.isDefault || b.isDefault) continue;
      const specA = specificity(a);
      const specB = specificity(b);
      if (specA !== specB) continue;
      const conflictNat = !a.natureza || !b.natureza || a.natureza === b.natureza;
      const conflictCat = !a.categoria || !b.categoria || a.categoria === b.categoria;
      const conflictCan = !a.canal || !b.canal || a.canal === b.canal;
      const conflictUni = !a.unidade || !b.unidade || a.unidade === b.unidade;
      if (conflictNat && conflictCat && conflictCan && conflictUni) {
        return [a, b];
      }
    }
  }
  return null;
}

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
    login: "Senha local",
    status: "Ativo",
  },
  {
    id: "usr-2",
    name: "Diego Martins",
    email: "diego.martins@go.empresa1.com.br",
    profile: "Operador",
    units: "Empresa 1/GO, Empresa 1/DF",
    login: "Senha local",
    status: "Ativo",
  },
  {
    id: "usr-3",
    name: "Rafael Lima",
    email: "rafael.lima@go.empresa1.com.br",
    profile: "Interlocutor",
    units: "Capacitação GO",
    login: "Senha local",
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
    login: "Senha local",
    status: "Ativo",
  },
  {
    id: "usr-6",
    name: "Helena Costa",
    email: "helena.costa@empresa1.com.br",
    profile: "Comissão de Ética",
    units: "Empresa 1 Nacional",
    login: "Senha local",
    status: "Ativo",
  },
  {
    id: "usr-7",
    name: "Carlos Eduardo Pinto",
    email: "carlos.pinto@ba.empresa1.com.br",
    profile: "Operador",
    units: "Empresa 1/BA",
    login: "Senha local",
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

type A3StatusId = "triagem" | "tratamento" | "area" | "minuta" | "manif" | "encerrada";
type A3PhaseStatusId = "tratamento" | "minuta";

type A3PhaseConfig = {
  on: boolean;
  rot: string;
};

type A3Transition = {
  de: string;
  para: string;
  perfis: string[];
  travas: string[];
};

type A3FlowConfig = {
  fases: Record<A3PhaseStatusId, Record<string, A3PhaseConfig>>;
  trans: Record<A3PhaseStatusId, A3Transition[]>;
  opc: Record<string, boolean>;
  acoes: Record<string, string>;
};

const A3_PHASE_CATALOG: Record<A3PhaseStatusId, string[]> = {
  tratamento: [
    "Análise inicial",
    "Análise técnica",
    "Análise jurídica",
    "Redação da resposta",
    "Validação do gestor",
  ],
  minuta: ["Revisão da minuta", "Validação do gestor"],
};

const A3_STATUSES: Array<{ id: A3StatusId; nome: string; etapa: string; calc?: boolean }> = [
  { id: "triagem", nome: "Em triagem", etapa: "triagem" },
  { id: "tratamento", nome: "Em tratamento", etapa: "tratamento" },
  { id: "area", nome: "Aguardando área", etapa: "aguardando terceiro", calc: true },
  { id: "minuta", nome: "Minuta recebida", etapa: "tratamento" },
  { id: "manif", nome: "Aguardando manifestante", etapa: "aguardando terceiro", calc: true },
  { id: "encerrada", nome: "Encerrada", etapa: "encerrada" },
];

const A3_NATURES = [
  "Padrão (sem natureza)",
  "Reclamação",
  "Elogio",
  "Sugestão",
  "Solicitação",
];

const A3_PROFILES = ["Operador", "Gestor", "Administrador"];

const A3_LOCKS = [
  { id: "ANEXO_INTERNO", nome: "Anexo interno" },
  { id: "RESPOSTA_PREENCHIDA", nome: "Resposta preenchida" },
  { id: "APROVACAO_GESTOR", nome: "Aprovação do gestor" },
];

const A3_EVENTS: Array<{
  st: A3StatusId;
  ev: string;
  para: string;
  cond: string;
  acao: string;
  opcional?: boolean;
}> = [
  { st: "triagem", ev: "CONFIRMAR_TRIAGEM", para: "Em tratamento", cond: "Natureza, categoria e unidade", acao: "Calcular prazo pela regra mais específica" },
  { st: "triagem", ev: "ARQUIVAR", para: "Arquivada", cond: "Motivo: spam ou duplicada", acao: "E-mail com o protocolo original" },
  { st: "triagem", ev: "JUNTAR", para: "Arquivada", cond: "Protocolo de destino", acao: "Copiar relato e anexos como complemento", opcional: true },
  { st: "triagem", ev: "CONVERTER_DENUNCIA", para: "(sai da Ouvidoria)", cond: "Motivo", acao: "Mover para a Comissão padrão", opcional: true },
  { st: "tratamento", ev: "AVANCAR_FASE", para: "(mesmo status)", cond: "Transição configurada e travas cumpridas", acao: "Nenhuma" },
  { st: "tratamento", ev: "ENCAMINHAR", para: "(recalculado)", cond: "Área, interlocutor e prazo ≤ prazo final", acao: "Abrir encaminhamento" },
  { st: "tratamento", ev: "CONVERTER_DENUNCIA", para: "(sai da Ouvidoria)", cond: "Motivo", acao: "Mover para a Comissão padrão", opcional: true },
  { st: "tratamento", ev: "ENCERRAR", para: "Encerrada", cond: "Resposta conclusiva · pendências da etapa", acao: "Enviar pesquisa" },
  { st: "area", ev: "DEVOLVER_AREA", para: "(recalculado)", cond: "Parecer da área", acao: "Nenhuma" },
  { st: "minuta", ev: "AVANCAR_FASE", para: "(mesmo status)", cond: "Transição configurada e travas cumpridas", acao: "Nenhuma" },
  { st: "minuta", ev: "ENCERRAR", para: "Encerrada", cond: "Resposta conclusiva · pendências da etapa", acao: "Enviar pesquisa" },
  { st: "manif", ev: "RECEBER_COMPLEMENTO", para: "(recalculado)", cond: "Complemento do manifestante", acao: "Nenhuma" },
];

const A3_ACTIONS = [
  "Nenhuma",
  "Calcular prazo pela regra mais específica",
  "E-mail com o protocolo original",
  "Copiar relato e anexos como complemento",
  "Mover para a Comissão padrão",
  "Abrir encaminhamento",
  "Cancelar encaminhamentos",
  "Enviar pesquisa",
];

function cloneA3Config(cfg: A3FlowConfig): A3FlowConfig {
  return JSON.parse(JSON.stringify(cfg)) as A3FlowConfig;
}

function getA3StatusName(id: A3StatusId): string {
  return A3_STATUSES.find((s) => s.id === id)?.nome ?? id;
}

function createInitialA3FlowConfig(): A3FlowConfig {
  const fases: Record<A3PhaseStatusId, Record<string, A3PhaseConfig>> = {
    tratamento: {},
    minuta: {},
  };
  (Object.keys(A3_PHASE_CATALOG) as A3PhaseStatusId[]).forEach((st) => {
    A3_PHASE_CATALOG[st].forEach((f) => {
      fases[st][f] = { on: true, rot: "" };
    });
  });
  fases.tratamento["Análise jurídica"].on = false;

  const trans: Record<A3PhaseStatusId, A3Transition[]> = {
    tratamento: [
      { de: "Análise inicial", para: "Análise técnica", perfis: ["Operador", "Gestor"], travas: [] },
      { de: "Análise inicial", para: "Redação da resposta", perfis: ["Gestor"], travas: [] },
      { de: "Análise técnica", para: "Redação da resposta", perfis: [], travas: ["ANEXO_INTERNO"] },
      { de: "Redação da resposta", para: "Validação do gestor", perfis: [], travas: ["RESPOSTA_PREENCHIDA"] },
      { de: "Validação do gestor", para: "Redação da resposta", perfis: ["Gestor"], travas: [] },
    ],
    minuta: [
      { de: "Revisão da minuta", para: "Validação do gestor", perfis: [], travas: ["RESPOSTA_PREENCHIDA"] },
      { de: "Validação do gestor", para: "Revisão da minuta", perfis: ["Gestor"], travas: [] },
    ],
  };

  const opc: Record<string, boolean> = { JUNTAR: true, CONVERTER_DENUNCIA: true };
  const acoes: Record<string, string> = {};
  A3_EVENTS.forEach((e) => {
    acoes[`${e.st}:${e.ev}`] = e.acao;
  });

  return { fases, trans, opc, acoes };
}

function createInitialA3PublishedBase(cfg: A3FlowConfig): A3FlowConfig {
  const base = cloneA3Config(cfg);
  base.trans.tratamento = base.trans.tratamento.filter(
    (t) => !(t.de === "Análise inicial" && t.para === "Redação da resposta")
  );
  if (base.trans.tratamento[2]) {
    base.trans.tratamento[2].travas = [];
  }
  return base;
}

function validateA3Flow(cfg: A3FlowConfig): string[] {
  const out: string[] = [];
  (Object.keys(A3_PHASE_CATALOG) as A3PhaseStatusId[]).forEach((st) => {
    const isOn = (f: string) => cfg.fases[st][f]?.on;
    const statusLabel = getA3StatusName(st);

    cfg.trans[st].forEach((t) => {
      if (!isOn(t.de) || !isOn(t.para)) {
        out.push(`${statusLabel}: a transição ${t.de} → ${t.para} usa uma fase desligada.`);
      }
    });

    const visited = new Set<string>([A3_PHASE_CATALOG[st][0]]);
    let changed = true;
    while (changed) {
      changed = false;
      cfg.trans[st].forEach((t) => {
        if (isOn(t.de) && isOn(t.para) && visited.has(t.de) && !visited.has(t.para)) {
          visited.add(t.para);
          changed = true;
        }
      });
    }

    A3_PHASE_CATALOG[st]
      .filter((f) => isOn(f) && !visited.has(f))
      .forEach((f) => {
        out.push(`${statusLabel}: “${f}” está ligada, mas nenhuma transição chega nela a partir da fase inicial.`);
      });
  });
  return out;
}

function diffA3Flow(a: A3FlowConfig, b: A3FlowConfig): Array<{ tipo: "Entrou" | "Saiu" | "Mudou"; txt: string }> {
  const out: Array<{ tipo: "Entrou" | "Saiu" | "Mudou"; txt: string }> = [];
  (Object.keys(A3_PHASE_CATALOG) as A3PhaseStatusId[]).forEach((st) => {
    const statusLabel = getA3StatusName(st);
    A3_PHASE_CATALOG[st].forEach((f) => {
      const x = a.fases[st][f];
      const y = b.fases[st][f];
      if (x.on !== y.on) {
        out.push({ tipo: y.on ? "Entrou" : "Saiu", txt: `${statusLabel}: fase ${f}` });
      }
      if (x.rot !== y.rot) {
        out.push({ tipo: "Mudou", txt: `${statusLabel}: rótulo de ${f} → “${y.rot || f}”` });
      }
    });

    const keyOf = (t: A3Transition) => `${t.de} → ${t.para}`;
    const mapA = new Map(a.trans[st].map((t) => [keyOf(t), t]));
    const mapB = new Map(b.trans[st].map((t) => [keyOf(t), t]));

    mapB.forEach((t, key) => {
      const prev = mapA.get(key);
      if (!prev) {
        out.push({ tipo: "Entrou", txt: `${statusLabel}: transição ${key}` });
        return;
      }
      if (prev.perfis.join() !== t.perfis.join()) {
        out.push({ tipo: "Mudou", txt: `${statusLabel}: perfis de ${key} → ${t.perfis.join(", ") || "todos"}` });
      }
      if (prev.travas.join() !== t.travas.join()) {
        const lockNames = t.travas.map((id) => A3_LOCKS.find((v) => v.id === id)?.nome ?? id).join(", ");
        out.push({ tipo: "Mudou", txt: `${statusLabel}: travas de ${key} → ${lockNames || "nenhuma"}` });
      }
    });

    mapA.forEach((_t, key) => {
      if (!mapB.has(key)) {
        out.push({ tipo: "Saiu", txt: `${statusLabel}: transição ${key}` });
      }
    });
  });

  Object.keys(b.opc).forEach((ev) => {
    if (a.opc[ev] !== b.opc[ev]) {
      out.push({ tipo: "Mudou", txt: `Evento ${ev} ${b.opc[ev] ? "ligado" : "desligado"}` });
    }
  });

  Object.keys(b.acoes).forEach((key) => {
    if (a.acoes[key] !== b.acoes[key]) {
      out.push({ tipo: "Mudou", txt: `Ação de ${key.replace(":", " / ")} → ${b.acoes[key]}` });
    }
  });

  return out;
}

function getContrastRatioWithWhite(hex: string): number {
  const clean = hex.replace("#", "").trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 1;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4));
  const L = 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
  return (1 + 0.05) / (L + 0.05);
}

const A4_TEMPLATE_CATALOG: Array<{
  name: string;
  audience: "Cidadão" | "Interlocutor" | "Denunciante";
  trigger: string;
}> = [
  { name: "Abertura do protocolo", audience: "Cidadão", trigger: "Evento CONFIRMAR_TRIAGEM / Abertura" },
  { name: "Pedido de complemento", audience: "Cidadão", trigger: "Evento PEDIR_COMPLEMENTO" },
  { name: "Cobrança de complemento", audience: "Cidadão", trigger: "Status Aguardando manifestante" },
  { name: "Resposta final e pesquisa", audience: "Cidadão", trigger: "Evento ENCERRAR" },
  { name: "Encaminhamento", audience: "Interlocutor", trigger: "Evento ENCAMINHAR" },
  { name: "Convite de acesso", audience: "Interlocutor", trigger: "Convite de usuário temporário" },
  { name: "Lembrete 3 dias antes", audience: "Interlocutor", trigger: "Cobrança de SLA" },
  { name: "Prazo vencido", audience: "Interlocutor", trigger: "Vencimento de SLA" },
  { name: "Encaminhamento cancelado", audience: "Interlocutor", trigger: "Cancelamento de encaminhamento" },
  { name: "Demanda encerrada", audience: "Interlocutor", trigger: "Status Encerrada / Link expirado" },
  { name: "Denunciante: recebimento", audience: "Denunciante", trigger: "Abertura de denúncia" },
  { name: "Denunciante: conclusão", audience: "Denunciante", trigger: "Encerramento da apuração (D3)" },
];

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
  const [a4Tab, setA4Tab] = useState<"modelos" | "identidade" | "dominios">("modelos");
  const [a4AudienceFilter, setA4AudienceFilter] = useState<string>("Todos");
  const [a4Search, setA4Search] = useState("");
  const [a4Zoom, setA4Zoom] = useState<85 | 100 | 115>(100);
  const [a4ShowPreview, setA4ShowPreview] = useState(true);
  const [a4SavedBanner, setA4SavedBanner] = useState("");
  const [a4BrandName, setA4BrandName] = useState("Empresa 1 · Ouvidoria");
  const [a4LogoLight, setA4LogoLight] = useState("logo-claro.png");
  const [a4LogoDark, setA4LogoDark] = useState("logo-escuro.png");
  const [a4Favicon, setA4Favicon] = useState("favicon.png");
  const [a4LogoError, setA4LogoError] = useState("");
  const [a4PrimaryColor, setA4PrimaryColor] = useState("#0E4A3B");
  const [a4SecondaryColor, setA4SecondaryColor] = useState("#1E293B");
  const [a4FooterText, setA4FooterText] = useState(
    "Ouvidoria e Canal de Denúncias · Atendimento conforme LGPD (Lei 13.709/2018)."
  );
  const [a4PreviewChannel, setA4PreviewChannel] = useState<"portal" | "login" | "email">("portal");
  const [a4IdentityMsg, setA4IdentityMsg] = useState("");
  const [a4EmbedDomains, setA4EmbedDomains] = useState<string[]>([
    "https://www.empresa1.com.br",
    "https://portal.empresa1.com.br",
  ]);
  const [a4NewDomain, setA4NewDomain] = useState("");
  const [a6Tab, setA6Tab] = useState<"i" | "a">("i");
  const [a7Step, setA7Step] = useState<1 | 2 | 3>(1);
  const [userSearch, setUserSearch] = useState("");
  const [adminUsers, setAdminUsers] = useState<AdminUser[]>(INITIAL_ADMIN_USERS);
  const [newUserModalOpen, setNewUserModalOpen] = useState(false);
  const [newUserName, setNewUserName] = useState("");
  const [newUserEmail, setNewUserEmail] = useState("");
  const [newUserProfile, setNewUserProfile] = useState("Operador");
  const [newUserUnit, setNewUserUnit] = useState("Empresa 1/GO");
  const [newUserLogin, setNewUserLogin] = useState("Senha local");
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
  const [newUnitUf, setNewUnitUf] = useState("");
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
  const [a3FlowType, setA3FlowType] = useState<"ouv" | "den">("ouv");
  const [a3Nature, setA3Nature] = useState<string>("Reclamação");
  const [a3NatureConfigs, setA3NatureConfigs] = useState<string[]>(["Padrão (sem natureza)", "Reclamação"]);
  const [a3SelectedStatus, setA3SelectedStatus] = useState<A3StatusId>("tratamento");
  const [a3PublishedVersion, setA3PublishedVersion] = useState<number>(5);
  const [a3DraftVersion, setA3DraftVersion] = useState<number | null>(6);
  const [a3PublishedBase, setA3PublishedBase] = useState<A3FlowConfig>(() =>
    createInitialA3PublishedBase(createInitialA3FlowConfig())
  );
  const [a3Config, setA3Config] = useState<A3FlowConfig>(() => createInitialA3FlowConfig());
  const [a3ValidationState, setA3ValidationState] = useState<"loading" | "ok" | "erro" | null>(null);
  const [a3ValidToastOpen, setA3ValidToastOpen] = useState<boolean>(false);
  const [a3ShowDiff, setA3ShowDiff] = useState<boolean>(false);
  const a3ValidateTimerRef = useRef<number | null>(null);
  const a3ValidToastTimerRef = useRef<number | null>(null);
  const a3DiffWrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    return () => {
      if (a3ValidateTimerRef.current !== null) {
        window.clearTimeout(a3ValidateTimerRef.current);
      }
      if (a3ValidToastTimerRef.current !== null) {
        window.clearTimeout(a3ValidToastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!a3ShowDiff) return;
    const handlePointerDown = (ev: MouseEvent) => {
      if (a3DiffWrapRef.current && !a3DiffWrapRef.current.contains(ev.target as Node)) {
        setA3ShowDiff(false);
      }
    };
    const handleKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === "Escape") setA3ShowDiff(false);
    };
    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [a3ShowDiff]);
  const [a3AddPhaseOpen, setA3AddPhaseOpen] = useState<boolean>(false);
  const [a3PhasesModalOpen, setA3PhasesModalOpen] = useState<boolean>(false);
  const [a3AddTransitionOpen, setA3AddTransitionOpen] = useState<boolean>(false);
  const [a3NewFrom, setA3NewFrom] = useState<string>("");
  const [a3NewTo, setA3NewTo] = useState<string>("");
  const [a3StatusMsg, setA3StatusMsg] = useState<string>("");
  const [a3DeadlineRules, setA3DeadlineRules] = useState<A3DeadlineRule[]>(INITIAL_A3_DEADLINE_RULES);
  const [a3RulesPubVer, setA3RulesPubVer] = useState<number>(4);
  const [a3RuleModalOpen, setA3RuleModalOpen] = useState<boolean>(false);
  const [a3EditingRuleId, setA3EditingRuleId] = useState<string | null>(null);
  const [a3RuleForm, setA3RuleForm] = useState<Omit<A3DeadlineRule, "id">>({
    natureza: "",
    categoria: "",
    canal: "",
    unidade: "",
    prazoResposta: 30,
    prazoArea: 20,
    contagem: "Corridos",
    limiteProrrogacoes: 1,
  });
  const [a3RuleFormError, setA3RuleFormError] = useState<string>("");
  const [a3RulesPublishStatus, setA3RulesPublishStatus] = useState<{
    type: "ok" | "tie" | "art16";
    message: string;
    pair?: [A3DeadlineRule, A3DeadlineRule];
  } | null>(null);
  const [a3DeviationOpen, setA3DeviationOpen] = useState<boolean>(false);
  const [a3DeviationText, setA3DeviationText] = useState<string>("");
  const [a3CalendarUf, setA3CalendarUf] = useState<string>("GO");
  const [inactiveUnitIds, setInactiveUnitIds] = useState<string[]>([]);
  const [a1DeniedProrrog, setA1DeniedProrrog] = useState<string[]>([]);
  const [a1BlockStatus, setA1BlockStatus] = useState<"pending" | "validated" | "refused">("pending");
  const [a1ActiveBlockUndone, setA1ActiveBlockUndone] = useState(false);
  const [a3AutoStart, setA3AutoStart] = useState<Record<string, boolean>>({
    nacional: false,
    diretoria: true,
    ufs: true,
  });
  const [a4Templates, setA4Templates] = useState<Record<string, { subject: string; body: string }>>({
    "Abertura do protocolo": {
      subject: "Recebemos sua manifestação {{protocolo}}",
      body: "Olá, {{nome}}.\n\nRecebemos sua manifestação. O número do protocolo é {{protocolo}} e o prazo de resposta é {{prazo}}.\n\nAcompanhe em {{link_acompanhamento}} com a sua chave de acesso.\n\nOuvidoria Empresa 1",
    },
    "Pedido de complemento": {
      subject: "Precisamos de mais informações · {{protocolo}}",
      body: "Olá, {{nome}}.\n\nA Ouvidoria solicitou um complemento para a manifestação {{protocolo}}. Responda até {{prazo}} em {{link_acompanhamento}}.\n\nOuvidoria Empresa 1",
    },
    "Resposta final e pesquisa": {
      subject: "Resposta da sua manifestação {{protocolo}}",
      body: "Olá, {{nome}}.\n\nSua manifestação {{protocolo}} foi respondida. Acesse {{link_acompanhamento}} para ler a resposta e avaliar o atendimento.\n\nOuvidoria Empresa 1",
    },
  });
  const [a5Mfa, setA5Mfa] = useState<Record<string, boolean>>({
    "Administrador e administrador técnico": true,
    "Comissão de Ética e investigadores": true,
    Auditor: true,
    Gestor: true,
    Operador: true,
    "Interlocutor e temporário (configurável)": false,
  });
  const [a5Tab, setA5Tab] = useState<
    "sessao" | "mfa" | "conflito" | "lgpd" | "legais" | "desvios"
  >("sessao");
  const [a5SavedMsg, setA5SavedMsg] = useState<string>("");
  const [a5CustodyHours, setA5CustodyHours] = useState<number>(8);
  const [a5ConflictRules, setA5ConflictRules] = useState<
    Array<{ id: string; alvo: string; regra: string }>
  >([
    { id: "cf-1", alvo: "Marcos A. Ferreira · Empresa 1/BA", regra: "Não vê denúncias da Unidade de Compras BA" },
    { id: "cf-2", alvo: "Membros da Comissão de Ética da UF", regra: "Não veem denúncias da própria unidade" },
  ]);
  const [a5NewConflictTarget, setA5NewConflictTarget] = useState<string>("");
  const [a5NewConflictRule, setA5NewConflictRule] = useState<string>("");
  const [a5EliminationApproved, setA5EliminationApproved] = useState<string[]>([]);
  // Referência e controle do pop-up flutuante de aviso da aba "Construtor de formulário" (apenas back-end)
  const formBuilderPopupRef = useRef<HTMLDialogElement | null>(null);
  const [formBuilderPopupMinimized, setFormBuilderPopupMinimized] = useState(false);

  useEffect(() => {
    const dialog = formBuilderPopupRef.current;
    const isFormBuilderActive = screen === "A2" && a2Tab === "c";

    if (!isFormBuilderActive || formBuilderPopupMinimized) {
      if (dialog?.open) {
        dialog.close();
      }
      if (!isFormBuilderActive) {
        setFormBuilderPopupMinimized(false);
      }
      return;
    }

    if (dialog && !dialog.open) {
      dialog.show();
    }
  }, [screen, a2Tab, formBuilderPopupMinimized]);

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
            <button
              type="button"
              className="button secondary compact adm-icon-btn"
              disabled
              aria-disabled="true"
              title="Tela desativada"
              onClick={() => setScreen("A5")}
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
              Regras de conflito de interesse
            </button>
          </div>
        </div>

        <div className="adm-underline-tabs">
          {[
            ["f", "Filas"],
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
                      {a1DeniedProrrog.includes("2026-000098") ? (
                        <span className="int-badge red">Negado</span>
                      ) : (
                        <div className="button-row">
                          <button
                            className="button primary compact"
                            onClick={() => setModal("prorrogarAdm")}
                          >
                            Prorrogar
                          </button>
                          <button
                            type="button"
                            className="button secondary compact"
                            onClick={() => setA1DeniedProrrog((prev) => [...prev, "2026-000098"])}
                          >
                            Negar
                          </button>
                        </div>
                      )}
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
                      {a1DeniedProrrog.includes("2026-000123") ? (
                        <span className="int-badge red">Negado</span>
                      ) : (
                        <div className="button-row">
                          <button
                            className="button primary compact"
                            onClick={() => setModal("prorrogarAdm")}
                          >
                            Prorrogar
                          </button>
                          <button
                            type="button"
                            className="button secondary compact"
                            onClick={() => setA1DeniedProrrog((prev) => [...prev, "2026-000123"])}
                          >
                            Negar
                          </button>
                        </div>
                      )}
                    </div>
                  </article>

                  <article className="adm-queue-item">
                    <div className="adm-queue-top">
                      <div className="adm-queue-title">
                        <span className="protocol-number">2026-000071</span>
                        <span className="adm-queue-dates">—</span>
                      </div>
                      <span className="adm-delta-pill">Resposta conclusiva</span>
                    </div>
                    <div className="adm-queue-author">
                      Pedido por <b>Diego Martins</b> · Operador
                    </div>
                    <p className="adm-queue-desc">Segundo pedido na mesma etapa.</p>
                    <div className="adm-queue-foot">
                      <span className="int-badge red">Recusado: limite de 1 por etapa (RN-14)</span>
                    </div>
                  </article>
                </div>
              </section>

              <section className="int-card adm-queue-panel">
                <div className="int-toolbar">
                  <h3 style={{ margin: 0 }}>Pedidos de bloqueio de usuário</h3>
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
                      {a1BlockStatus === "pending" ? (
                        <div className="button-row">
                          <button
                            type="button"
                            className="button primary compact"
                            onClick={() => setA1BlockStatus("validated")}
                          >
                            Validar
                          </button>
                          <button
                            type="button"
                            className="button secondary compact"
                            onClick={() => setA1BlockStatus("refused")}
                          >
                            Recusar
                          </button>
                        </div>
                      ) : (
                        <div className="button-row">
                          <span className={`int-badge ${a1BlockStatus === "validated" ? "green" : "red"}`}>
                            {a1BlockStatus === "validated" ? "Validado" : "Recusado"}
                          </span>
                          {a1BlockStatus === "validated" && (
                            <button
                              type="button"
                              className="button secondary compact"
                              onClick={() => setA1BlockStatus("pending")}
                            >
                              Desfazer
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </article>

                  <article className="adm-queue-item">
                    <div className="adm-queue-top">
                      <div className="adm-queue-title">
                        <span className="protocol-number">2026-000057</span>
                        <span className="adm-queue-dates">Carlos Eduardo Pinto</span>
                      </div>
                      <span className="adm-delta-pill">Bloqueio ativo</span>
                    </div>
                    <p className="adm-queue-desc">Usuário é parte da reclamação (RN-41).</p>
                    <div className="adm-queue-foot">
                      {a1ActiveBlockUndone ? (
                        <span className="int-badge">Bloqueio desfeito</span>
                      ) : (
                        <div className="button-row">
                          <span className="int-badge green">Validado em 30/10</span>
                          <button
                            type="button"
                            className="button secondary compact"
                            onClick={() => setA1ActiveBlockUndone(true)}
                          >
                            Desfazer
                          </button>
                        </div>
                      )}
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
            setNewUnitUf(unit.uf ?? "");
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
            const uf = newUnitUf || undefined;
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
                        uf,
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
                uf,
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
            setNewUnitUf("");
            setNewUnitParentId("");
            setNewUnitResp("");
            setNewUnitOps("0");
            setNewUnitInter("0");
            setUnitModalOpen(false);
          };

          const handleDeleteUnit = () => {
            if (!deleteUnitTarget) return;
            setInactiveUnitIds((prev) =>
              prev.includes(deleteUnitTarget.id) ? prev : [...prev, deleteUnitTarget.id],
            );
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
                        setNewUnitUf("");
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
                      <dt>UF</dt>
                      <dd>
                        {selectedUnitObj?.uf
                          ? selectedUnitObj.uf
                          : parentUnitObj?.uf
                            ? `${parentUnitObj.uf} (herdada da unidade superior)`
                            : "Não definida (herda da unidade acima)"}
                      </dd>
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

                        <label>
                          UF
                          <select
                            value={newUnitUf}
                            onChange={(e) => setNewUnitUf(e.target.value)}
                          >
                            <option value="">Sem UF (herda da unidade acima)</option>
                            {BRAZIL_UFS.map((uf) => (
                              <option key={uf} value={uf}>
                                {uf}
                              </option>
                            ))}
                          </select>
                          <small className="field-hint">
                            Opcional. Sem UF definida, a unidade herda a UF da unidade acima.
                          </small>
                        </label>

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
                      <h3>Inativar {deleteUnitTarget.parentId ? "subunidade" : "unidade"} (RN-29)</h3>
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
                        Unidades com usuários ou registros não são apagadas definitivamente, apenas
                        inativadas logicamente. Deseja inativar <b>{deleteUnitTarget.name}</b>?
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
                        Inativar (lógico)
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
                  <button
                    type="button"
                    className="button primary compact"
                    onClick={() => {
                      setNewUserName("");
                      setNewUserEmail("");
                      setNewUserProfile("Operador");
                      setNewUserUnit("Empresa 1/GO");
                      setNewUserLogin("Senha local");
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
                              <option>Administrador</option>
                              <option>Administrador técnico</option>
                              <option>Auditor</option>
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
                          setTempUsers((prev) =>
                            prev.map((u) =>
                              u.id === revokeUser.id ? { ...u, validUntil: "Desativado (lógico)" } : u,
                            ),
                          );
                          setRevokeTargetId(null);
                        }}
                      >
                        Desativar acesso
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
              {/* Sinalização visual de que o Construtor de formulário ficará apenas no back-end */}
              {k === "c" && <span className="adm-backend-tag">Back-end</span>}
            </button>
          ))}
        </div>

        {/* ========================================================================
            AVISO / SINALIZAÇÃO: CONSTRUTOR DE FORMULÁRIO (APENAS BACK-END)
            Esta tela permanece comentada e desativada visualmente no front-end
            (acinzentada e sem interação) porque o Construtor de formulário ficará
            disponível exclusivamente no back-end.
            ======================================================================== */}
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
            <div className="adm-gforms-backend-shell">
              {/* Pop-up flutuante fixo no canto informando que o Construtor de formulário estará disponível apenas no back-end */}
              <dialog
                ref={formBuilderPopupRef}
                className="adm-backend-floating-dialog"
                aria-labelledby="adm-form-builder-backend-title"
                onClose={() => setFormBuilderPopupMinimized(true)}
              >
                <div className="adm-backend-floating-head">
                  <div className="adm-backend-floating-title-wrap">
                    <span className="material-symbols-outlined adm-backend-floating-icon" aria-hidden="true">
                      dns
                    </span>
                    <h2 id="adm-form-builder-backend-title">Disponível apenas no back-end</h2>
                  </div>
                  <button
                    type="button"
                    className="adm-backend-floating-close"
                    aria-label="Minimizar aviso"
                    title="Minimizar"
                    onClick={() => setFormBuilderPopupMinimized(true)}
                  >
                    −
                  </button>
                </div>
                <p className="adm-backend-floating-body">
                  A página <strong>Construtor de formulário</strong> está destacada como desativada
                  no front-end e estará disponível apenas no <strong>back-end</strong>.
                </p>
              </dialog>

              {formBuilderPopupMinimized && (
                <button
                  type="button"
                  className="adm-backend-floating-pill"
                  onClick={() => setFormBuilderPopupMinimized(false)}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    dns
                  </span>
                  <span>Disponível apenas no back-end</span>
                </button>
              )}

              {/* Conteúdo do Construtor de formulário mantido colorido, com contraste e destaque visual */}
              <div className="adm-gforms-container adm-gforms-backend-disabled" aria-disabled="true" inert>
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
    const isOuv = a3FlowType === "ouv";
    const hasNatureConfig = a3NatureConfigs.includes(a3Nature);
    const showEditor = isOuv && hasNatureConfig;
    const nextOrDraftVersion = a3DraftVersion ?? a3PublishedVersion + 1;

    const updateA3Config = (mutator: (draft: A3FlowConfig) => void) => {
      if (a3ValidateTimerRef.current !== null) {
        window.clearTimeout(a3ValidateTimerRef.current);
        a3ValidateTimerRef.current = null;
      }
      if (a3ValidToastTimerRef.current !== null) {
        window.clearTimeout(a3ValidToastTimerRef.current);
        a3ValidToastTimerRef.current = null;
      }
      setA3Config((prev) => {
        const next = cloneA3Config(prev);
        mutator(next);
        return next;
      });
      if (a3DraftVersion === null) {
        setA3DraftVersion(a3PublishedVersion + 1);
      }
      setA3ValidationState(null);
      setA3ValidToastOpen(false);
      setA3StatusMsg("");
    };

    const selectedStatusObj = A3_STATUSES.find((s) => s.id === a3SelectedStatus) ?? A3_STATUSES[0];
    const isPhaseStatus = a3SelectedStatus === "tratamento" || a3SelectedStatus === "minuta";
    const phaseStatusId: A3PhaseStatusId | null = isPhaseStatus ? a3SelectedStatus : null;
    const phaseCatalog = phaseStatusId ? A3_PHASE_CATALOG[phaseStatusId] : [];
    const enabledPhases = phaseStatusId
      ? phaseCatalog.filter((f) => a3Config.fases[phaseStatusId][f]?.on)
      : [];
    const disabledPhases = phaseStatusId
      ? phaseCatalog.filter((f) => !a3Config.fases[phaseStatusId][f]?.on)
      : [];
    const transitions = phaseStatusId ? a3Config.trans[phaseStatusId] : [];
    const statusEvents = A3_EVENTS.filter((e) => e.st === a3SelectedStatus);

    const validationErrors = validateA3Flow(a3Config);
    const diffs = diffA3Flow(a3PublishedBase, a3Config);

    const duplicateTransition =
      !!phaseStatusId &&
      transitions.some((t) => t.de === a3NewFrom && t.para === a3NewTo);
    const invalidNewTransition =
      !a3NewFrom || !a3NewTo || a3NewFrom === a3NewTo || duplicateTransition;
    const newTransitionHint = duplicateTransition
      ? "Essa transição já existe."
      : a3NewFrom && a3NewFrom === a3NewTo
        ? "Escolha fases diferentes."
        : "";

    return (
      <div className="int-page">
        <div className="int-page-head">
          <div>
            <h1>Fluxos e prazos</h1>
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
          <div className="a3-flow-shell">
            <div className="int-toolbar a3-flow-toolbar">
              <div className="a3-flow-selects">
                <label className="a3-flow-field">
                  <span className="a3-flow-label-row">Fluxo</span>
                  <select
                    value={a3FlowType}
                    onChange={(e) => {
                      setA3FlowType(e.target.value as "ouv" | "den");
                      setA3StatusMsg("");
                    }}
                  >
                    <option value="ouv">Manifestação de Ouvidoria</option>
                    <option value="den">Denúncia</option>
                  </select>
                </label>
                {isOuv && (
                  <label className="a3-flow-field">
                    <span className="a3-flow-label-row">
                      Natureza
                      <span className="int-badge green">novo</span>
                    </span>
                    <select
                      value={a3Nature}
                      onChange={(e) => {
                        setA3Nature(e.target.value);
                        setA3StatusMsg("");
                        setA3AddPhaseOpen(false);
                        setA3AddTransitionOpen(false);
                      }}
                    >
                      {A3_NATURES.map((n) => (
                        <option key={n} value={n}>
                          {n}
                        </option>
                      ))}
                    </select>
                  </label>
                )}
              </div>

              {showEditor && (
                <div className="button-row" style={{ alignItems: "center" }}>
                  <div className="a3-ver-pill-wrap" ref={a3DiffWrapRef}>
                    <div className="a3-ver-pill">
                      <span className="a3-ver-dot" aria-hidden="true" />
                      <span className="a3-ver-text">
                        <strong>v{a3PublishedVersion}</strong>{" "}
                        <span className="a3-ver-muted">publicada</span>
                        {a3DraftVersion !== null ? (
                          <>
                            <span className="a3-ver-arrow" aria-hidden="true">→</span>
                            <strong>v{a3DraftVersion}</strong>{" "}
                            <span className="a3-ver-muted">rascunho</span>
                          </>
                        ) : (
                          <span className="a3-ver-muted"> · sem rascunho</span>
                        )}
                      </span>
                      <span className="a3-ver-sep" aria-hidden="true" />
                      <button
                        type="button"
                        className={`a3-ver-diff-btn ${a3ShowDiff ? "open" : ""}`}
                        aria-expanded={a3ShowDiff}
                        onClick={() => setA3ShowDiff((v) => !v)}
                      >
                        <span>
                          {diffs.length === 0
                            ? "sem alterações"
                            : diffs.length === 1
                              ? "1 alteração"
                              : `${diffs.length} alterações`}
                        </span>
                        <span className="material-symbols-outlined a3-ver-chev" aria-hidden="true">
                          expand_more
                        </span>
                      </button>
                    </div>

                    {a3ShowDiff && (
                      <div className="int-card a3-diff-popover" role="dialog" aria-label="Diferença entre versões">
                        <div className="a3-diff-popover-head">
                          <strong>
                            Diferença: versão {a3PublishedVersion} → {nextOrDraftVersion}
                          </strong>
                          <button
                            type="button"
                            className="a3-diff-popover-close"
                            aria-label="Fechar diferenças"
                            onClick={() => setA3ShowDiff(false)}
                          >
                            ×
                          </button>
                        </div>
                        {diffs.length > 0 ? (
                          <div className="a3-diff-list">
                            {diffs.map((d, idx) => (
                              <div className="a3-diff-item" key={idx}>
                                <span
                                  className={`a3-tag ${
                                    d.tipo === "Entrou" ? "in" : d.tipo === "Saiu" ? "out" : "mod"
                                  }`}
                                >
                                  {d.tipo}
                                </span>
                                <span>{d.txt}</span>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="a3-muted" style={{ margin: 0 }}>
                            Nada mudou em relação à versão {a3PublishedVersion}.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  <button
                    type="button"
                    className={`button secondary compact a3-validate-btn ${
                      a3ValidationState === "ok" ? "a3-btn-validated" : ""
                    }`}
                    disabled={a3DraftVersion === null || a3ValidationState === "loading"}
                    onClick={() => {
                      if (a3ValidateTimerRef.current !== null) {
                        window.clearTimeout(a3ValidateTimerRef.current);
                      }
                      if (a3ValidToastTimerRef.current !== null) {
                        window.clearTimeout(a3ValidToastTimerRef.current);
                      }
                      setA3ValidToastOpen(false);
                      setA3ValidationState("loading");
                      setA3StatusMsg("");
                      const hasErrors = validationErrors.length > 0;
                      a3ValidateTimerRef.current = window.setTimeout(() => {
                        a3ValidateTimerRef.current = null;
                        setA3ValidationState(hasErrors ? "erro" : "ok");
                        if (!hasErrors) {
                          setA3ValidToastOpen(true);
                          a3ValidToastTimerRef.current = window.setTimeout(() => {
                            a3ValidToastTimerRef.current = null;
                            setA3ValidToastOpen(false);
                          }, 4000);
                        }
                      }, 650);
                    }}
                  >
                    {a3ValidationState === "loading" ? (
                      <>
                        Validar
                        <span className="a3-spinner" aria-hidden="true" />
                      </>
                    ) : a3ValidationState === "ok" ? (
                      <>
                        <span className="material-symbols-outlined" style={{ fontSize: "16px" }} aria-hidden="true">
                          check
                        </span>
                        Validado
                      </>
                    ) : (
                      "Validar"
                    )}
                  </button>
                  <button
                    type="button"
                    className="button primary compact"
                    disabled={a3DraftVersion === null}
                    onClick={() => {
                      if (a3DraftVersion === null) return;
                      if (validationErrors.length) {
                        setA3ValidationState("erro");
                        setA3StatusMsg("");
                        return;
                      }
                      const publishedVer = a3DraftVersion;
                      setA3PublishedBase(cloneA3Config(a3Config));
                      setA3PublishedVersion(publishedVer);
                      setA3DraftVersion(null);
                      setA3ValidationState(null);
                      setA3ShowDiff(false);
                      setA3StatusMsg(
                        `Versão ${publishedVer} publicada para ${a3Nature}. Os casos novos seguem esta versão; os abertos continuam na versão em que nasceram.`
                      );
                    }}
                  >
                    Publicar versão {nextOrDraftVersion}
                  </button>
                </div>
              )}
            </div>

            {a3StatusMsg && (
              <div role="status" className="a3-banner-ok">
                {a3StatusMsg}
              </div>
            )}

            {!isOuv && (
              <section className="int-card a3-banner-info-card">
                <h3 style={{ margin: 0 }}>Fluxo da denúncia: só leitura</h3>
                <p style={{ margin: 0, fontSize: "14px", color: "#334155" }}>
                  A denúncia usa a configuração padrão do motor. A escolha da Comissão por natureza e nível fica na aba Fluxograma de denúncias (fatia 29).
                </p>
              </section>
            )}

            {isOuv && !hasNatureConfig && (
              <section className="int-card a3-banner-warn-card">
                <div>
                  <h3 style={{ margin: 0 }}>{a3Nature} usa a configuração Padrão</h3>
                  <p style={{ margin: "4px 0 0", fontSize: "14px", color: "#78350f" }}>
                    Esta natureza ainda não tem configuração própria. Os casos novos seguem as fases da Padrão.
                  </p>
                </div>
                <button
                  type="button"
                  className="button primary compact"
                  onClick={() => {
                    setA3NatureConfigs((prev) => (prev.includes(a3Nature) ? prev : [...prev, a3Nature]));
                    if (a3DraftVersion === null) setA3DraftVersion(a3PublishedVersion + 1);
                    setA3StatusMsg(`Rascunho criado para ${a3Nature} a partir da Padrão.`);
                  }}
                >
                  Criar configuração própria
                </button>
              </section>
            )}

            {showEditor && (
              <div className="a3-editor-stack">
                <div className="a3-chevron-scroll">
                  <div className="a3-chevron-bar" role="list" aria-label="Status do fluxo">
                    {A3_STATUSES.map((s) => {
                      const cat =
                        s.id === "tratamento" || s.id === "minuta" ? A3_PHASE_CATALOG[s.id] : null;
                      const infoText = s.calc
                        ? "calculado"
                        : cat
                          ? `${cat.filter((f) => a3Config.fases[s.id as A3PhaseStatusId][f]?.on).length} de ${cat.length} fases`
                          : "sem fases";
                      const isSelected = a3SelectedStatus === s.id;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          role="listitem"
                          className={`a3-chevron-step ${isSelected ? "active" : ""}`}
                          aria-pressed={isSelected}
                          onClick={() => {
                            setA3SelectedStatus(s.id);
                            setA3AddPhaseOpen(false);
                            setA3AddTransitionOpen(false);
                            setA3NewFrom("");
                            setA3NewTo("");
                          }}
                        >
                          <b>{s.nome}</b>
                          <span>etapa: {s.etapa} · {infoText}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="a3-editor-main">
                {phaseStatusId && (
                  <>
                    <section className="int-card a3-phases-bar" aria-label="Resumo das fases do status">
                      <div className="a3-phases-bar-left">
                        <span className="a3-phases-bar-label">
                          Fases ativas em <b>{selectedStatusObj.nome}</b>:
                        </span>
                        <div className="a3-active-phases-list">
                          {enabledPhases.map((f) => {
                            const customLabel = a3Config.fases[phaseStatusId][f]?.rot?.trim();
                            return (
                              <span className="a3-active-phase-pill" key={f}>
                                <span className="a3-active-phase-dot" />
                                {customLabel || f}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                      <button
                        type="button"
                        className="button secondary compact a3-manage-phases-btn"
                        onClick={() => {
                          setA3AddPhaseOpen(false);
                          setA3PhasesModalOpen(true);
                        }}
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: "17px" }}>
                          tune
                        </span>
                        Gerenciar fases ({enabledPhases.length}/{phaseCatalog.length})
                      </button>
                    </section>

                    <section className="int-card a3-card" aria-label="Transições entre fases">
                      <div className="a3-card-head" style={{ alignItems: "center" }}>
                        <h3 style={{ margin: 0 }}>Transições entre fases</h3>
                        <button
                          type="button"
                          className="button secondary compact"
                          onClick={() => {
                            setA3AddTransitionOpen((v) => !v);
                            setA3NewFrom("");
                            setA3NewTo("");
                          }}
                        >
                          + Transição
                        </button>
                      </div>

                      {a3AddTransitionOpen && (
                        <div className="a3-inline-drawer">
                          <div className="a3-drawer-line">
                            <span className="a3-drawer-label">De</span>
                            <div className="a3-chip-group">
                              {enabledPhases.map((f) => (
                                <button
                                  key={f}
                                  type="button"
                                  className={`a3-chip ${a3NewFrom === f ? "on" : ""}`}
                                  aria-pressed={a3NewFrom === f}
                                  onClick={() => setA3NewFrom(f)}
                                >
                                  {f}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="a3-drawer-line">
                            <span className="a3-drawer-label">Para</span>
                            <div className="a3-chip-group">
                              {enabledPhases.map((f) => (
                                <button
                                  key={f}
                                  type="button"
                                  className={`a3-chip ${a3NewTo === f ? "on" : ""}`}
                                  aria-pressed={a3NewTo === f}
                                  onClick={() => setA3NewTo(f)}
                                >
                                  {f}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="a3-drawer-actions">
                            <button
                              type="button"
                              className="button primary compact"
                              disabled={invalidNewTransition}
                              onClick={() => {
                                if (invalidNewTransition) return;
                                const de = a3NewFrom;
                                const para = a3NewTo;
                                updateA3Config((draft) => {
                                  draft.trans[phaseStatusId].push({
                                    de,
                                    para,
                                    perfis: [],
                                    travas: [],
                                  });
                                });
                                setA3AddTransitionOpen(false);
                                setA3NewFrom("");
                                setA3NewTo("");
                              }}
                            >
                              Adicionar transição
                            </button>
                            {newTransitionHint && <span className="a3-muted">{newTransitionHint}</span>}
                          </div>
                        </div>
                      )}

                      <div className="a3-scroll-x">
                        <div className="a3-trans-table">
                          <div className="a3-trans-row head">
                            <span>De → Para</span>
                            <span>Perfis</span>
                            <span>Travas (RN-18)</span>
                            <span />
                          </div>
                          {transitions.map((t, i) => {
                            const idxFrom = phaseCatalog.indexOf(t.de);
                            const idxTo = phaseCatalog.indexOf(t.para);
                            const skipsPhase = idxTo - idxFrom > 1;
                            const goesBack = idxTo < idxFrom;
                            const usesDisabled =
                              !a3Config.fases[phaseStatusId][t.de]?.on ||
                              !a3Config.fases[phaseStatusId][t.para]?.on;
                            return (
                              <div className="a3-trans-row" key={`${t.de}-${t.para}-${i}`}>
                                <div className="a3-trans-route">
                                  <strong>
                                    {t.de} → {t.para}
                                  </strong>
                                  <div className="a3-tag-row">
                                    {skipsPhase && <span className="a3-tag mod">pula fase</span>}
                                    {goesBack && <span className="a3-tag mod">volta</span>}
                                    {usesDisabled && <span className="a3-tag out">fase desligada</span>}
                                  </div>
                                </div>

                                <div className="a3-chip-group">
                                  {A3_PROFILES.map((p) => {
                                    const active = t.perfis.includes(p);
                                    return (
                                      <button
                                        key={p}
                                        type="button"
                                        className={`a3-chip ${active ? "on" : ""}`}
                                        aria-pressed={active}
                                        onClick={() =>
                                          updateA3Config((draft) => {
                                            const item = draft.trans[phaseStatusId][i];
                                            item.perfis = A3_PROFILES.filter((x) =>
                                              x === p ? !active : item.perfis.includes(x)
                                            );
                                          })
                                        }
                                      >
                                        {p}
                                      </button>
                                    );
                                  })}
                                  {t.perfis.length === 0 && <span className="a3-muted">todos</span>}
                                </div>

                                <div className="a3-chip-group">
                                  {A3_LOCKS.map((v) => {
                                    const active = t.travas.includes(v.id);
                                    return (
                                      <button
                                        key={v.id}
                                        type="button"
                                        className={`a3-chip trv ${active ? "on" : ""}`}
                                        aria-pressed={active}
                                        onClick={() =>
                                          updateA3Config((draft) => {
                                            const item = draft.trans[phaseStatusId][i];
                                            item.travas = A3_LOCKS.map((x) => x.id).filter((x) =>
                                              x === v.id ? !active : item.travas.includes(x)
                                            );
                                          })
                                        }
                                      >
                                        {v.nome}
                                      </button>
                                    );
                                  })}
                                </div>

                                <button
                                  type="button"
                                  className="a3-icon-btn"
                                  aria-label={`Remover transição ${t.de} → ${t.para}`}
                                  title="Remover transição"
                                  onClick={() =>
                                    updateA3Config((draft) => {
                                      draft.trans[phaseStatusId].splice(i, 1);
                                    })
                                  }
                                >
                                  <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                                    delete
                                  </span>
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    </section>
                  </>
                )}

                {selectedStatusObj.calc && (
                  <div className="int-card a3-note-card">
                    {selectedStatusObj.nome} é calculado pelo sistema (RN-17) e não tem fases para configurar.
                  </div>
                )}

                {!phaseStatusId && !selectedStatusObj.calc && (
                  <div className="int-card a3-note-card">
                    {selectedStatusObj.nome} não tem fases no catálogo.
                  </div>
                )}
                </div>
              </div>
            )}

            {a3ValidationState === "erro" && (
              <div role="alert" className="int-card a3-validation-err">
                <h3 style={{ margin: 0, color: "var(--red)" }}>
                  Não dá para publicar: {validationErrors.length === 1 ? "1 erro" : `${validationErrors.length} erros`}
                </h3>
                <ul className="a3-err-list">
                  {validationErrors.map((err) => (
                    <li key={err}>{err}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="info">
              <img src="/assets/info.svg" alt="" />
              <span>
                <b>Status calculado:</b> complemento aberto → Aguardando manifestante; área aberta →
                Aguardando área; todas devolveram → Minuta recebida; senão → Em tratamento.
              </span>
            </div>

            {a3ValidToastOpen && a3ValidationState === "ok" && (
              <div role="status" className="a3-valid-toast">
                <span
                  className="material-symbols-outlined"
                  style={{ fontSize: "20px", color: "var(--green)", flexShrink: 0 }}
                  aria-hidden="true"
                >
                  check_circle
                </span>
                <span>
                  <b>Rascunho válido.</b> Pode publicar a versão {nextOrDraftVersion}.
                </span>
                <button
                  type="button"
                  className="a3-valid-toast-close"
                  aria-label="Fechar notificação"
                  onClick={() => setA3ValidToastOpen(false)}
                >
                  ×
                </button>
              </div>
            )}

            {a3PhasesModalOpen && phaseStatusId && (
              <div
                className="int-modal-overlay"
                role="presentation"
                onClick={(e) => {
                  if (e.target === e.currentTarget) setA3PhasesModalOpen(false);
                }}
              >
                <div
                  className="int-modal a3-phases-modal"
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="a3-phases-modal-title"
                >
                  <div className="int-modal-head">
                    <h3 id="a3-phases-modal-title">Fases em {selectedStatusObj.nome}</h3>
                    <button
                      type="button"
                      className="int-modal-close"
                      aria-label="Fechar"
                      onClick={() => setA3PhasesModalOpen(false)}
                    >
                      ×
                    </button>
                  </div>
                  <div className="int-modal-body">
                    <div className="a3-card-head">
                      <p className="a3-muted" style={{ margin: 0 }}>
                        Catálogo fixo no código. Ligue as que esta natureza usa e personalize o rótulo na tela.
                      </p>
                      <button
                        type="button"
                        className="button secondary compact"
                        disabled={disabledPhases.length === 0}
                        onClick={() => setA3AddPhaseOpen((v) => !v)}
                      >
                        + Fase
                      </button>
                    </div>

                    {a3AddPhaseOpen && disabledPhases.length > 0 && (
                      <div className="a3-inline-drawer">
                        <span className="a3-muted">Ligar uma fase do catálogo:</span>
                        <div className="a3-chip-group">
                          {disabledPhases.map((f) => (
                            <button
                              key={f}
                              type="button"
                              className="a3-chip"
                              onClick={() => {
                                updateA3Config((draft) => {
                                  draft.fases[phaseStatusId][f].on = true;
                                });
                                setA3AddPhaseOpen(false);
                              }}
                            >
                              {f}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="a3-phase-list">
                      {phaseCatalog.map((f, i) => {
                        const ph = a3Config.fases[phaseStatusId][f];
                        const isInitial = i === 0;
                        return (
                          <div className="a3-phase-row" key={f}>
                            <button
                              type="button"
                              className={`adm-toggle ${ph.on ? "on" : ""}`}
                              disabled={isInitial}
                              aria-pressed={ph.on}
                              aria-label={`${ph.on ? "Desligar" : "Ligar"} ${f}`}
                              onClick={() =>
                                updateA3Config((draft) => {
                                  draft.fases[phaseStatusId][f].on = !ph.on;
                                })
                              }
                            />
                            <div className="a3-phase-meta">
                              <strong>{f}</strong>
                              {isInitial && <span className="a3-muted">fase inicial do status</span>}
                            </div>
                            <input
                              type="text"
                              className="a3-phase-input"
                              value={ph.rot}
                              placeholder="Rótulo na tela"
                              aria-label={`Rótulo de ${f}`}
                              onChange={(e) => {
                                const val = e.target.value;
                                updateA3Config((draft) => {
                                  draft.fases[phaseStatusId][f].rot = val;
                                });
                              }}
                            />
                          </div>
                        );
                      })}
                    </div>
                  </div>
                  <div className="int-modal-foot">
                    <button
                      type="button"
                      className="button primary compact"
                      onClick={() => setA3PhasesModalOpen(false)}
                    >
                      Concluir
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {a3Tab === "p" && (() => {
          const openNewRule = () => {
            setA3EditingRuleId(null);
            setA3RuleForm({
              natureza: "",
              categoria: "",
              canal: "",
              unidade: "",
              prazoResposta: 30,
              prazoArea: 20,
              contagem: "Corridos",
              limiteProrrogacoes: 1,
            });
            setA3RuleFormError("");
            setA3RuleModalOpen(true);
          };

          const openEditRule = (rule: A3DeadlineRule) => {
            setA3EditingRuleId(rule.id);
            setA3RuleForm({
              isDefault: rule.isDefault,
              natureza: rule.natureza,
              categoria: rule.categoria,
              canal: rule.canal,
              unidade: rule.unidade,
              prazoResposta: rule.prazoResposta,
              prazoArea: rule.prazoArea,
              contagem: rule.contagem,
              limiteProrrogacoes: rule.limiteProrrogacoes,
            });
            setA3RuleFormError("");
            setA3RuleModalOpen(true);
          };

          const handleSaveRule = (e: FormEvent) => {
            e.preventDefault();
            const isDefault = !!a3RuleForm.isDefault;
            if (
              !isDefault &&
              !a3RuleForm.natureza.trim() &&
              !a3RuleForm.categoria.trim() &&
              !a3RuleForm.canal.trim() &&
              !a3RuleForm.unidade.trim()
            ) {
              setA3RuleFormError("A regra padrão já cobre todos os filtros vazios. Preencha ao menos um filtro.");
              return;
            }
            const cleaned: Omit<A3DeadlineRule, "id"> = {
              isDefault,
              natureza: isDefault ? "" : a3RuleForm.natureza.trim(),
              categoria: isDefault ? "" : a3RuleForm.categoria.trim(),
              canal: isDefault ? "" : a3RuleForm.canal.trim(),
              unidade: isDefault ? "" : a3RuleForm.unidade.trim(),
              prazoResposta: Math.max(1, Number(a3RuleForm.prazoResposta) || 30),
              prazoArea: Math.max(1, Number(a3RuleForm.prazoArea) || 20),
              contagem: a3RuleForm.contagem,
              limiteProrrogacoes: Math.max(0, Number(a3RuleForm.limiteProrrogacoes) || 0),
            };
            if (a3EditingRuleId) {
              setA3DeadlineRules((prev) =>
                prev.map((r) => (r.id === a3EditingRuleId ? { ...cleaned, id: r.id } : r))
              );
            } else {
              setA3DeadlineRules((prev) => [...prev, { ...cleaned, id: `rule-${Date.now()}` }]);
            }
            setA3RulesPublishStatus(null);
            setA3RuleModalOpen(false);
          };

          const handlePublishRules = (skipDeviationCheck = false) => {
            const tie = findA3RuleTie(a3DeadlineRules);
            if (tie) {
              setA3RulesPublishStatus({
                type: "tie",
                message: "Empate entre duas regras com a mesma especificidade. Ajuste os filtros para desempatar.",
                pair: tie,
              });
              return;
            }
            const violatesArt16 = a3DeadlineRules.some(
              (r) => r.prazoResposta > 30 || r.limiteProrrogacoes > 1 || r.prazoArea > r.prazoResposta
            );
            if (violatesArt16) {
              setA3RulesPublishStatus({
                type: "art16",
                message:
                  "Recusa pela conferência legal (art. 16): o prazo de resposta não pode ultrapassar 30 dias, o prazo da área não pode exceder o prazo de resposta e o limite de prorrogações máximo é 1.",
              });
              return;
            }
            const hasDeviation = a3DeadlineRules.some(
              (r) => r.prazoResposta !== 30 || r.prazoArea !== 20 || r.limiteProrrogacoes !== 1
            );
            if (hasDeviation && !skipDeviationCheck) {
              setA3DeviationText("");
              setA3DeviationOpen(true);
              return;
            }
            const nextVer = a3RulesPubVer + 1;
            setA3RulesPubVer(nextVer);
            setA3DeviationOpen(false);
            setA3RulesPublishStatus({
              type: "ok",
              message: `Conjunto de regras publicado (versão ${nextVer}).`,
            });
          };

          return (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div className="int-toolbar">
                <div className="button-row" style={{ alignItems: "center" }}>
                  <span className="int-badge green">Publicada: versão {a3RulesPubVer}</span>
                  <span className="a3-muted" style={{ margin: 0 }}>
                    {a3DeadlineRules.length} {a3DeadlineRules.length === 1 ? "regra" : "regras"}
                  </span>
                </div>
                <div className="button-row" style={{ alignItems: "center" }}>
                  <button
                    type="button"
                    className="button secondary compact"
                    onClick={openNewRule}
                  >
                    + Nova regra
                  </button>
                  <button
                    type="button"
                    className="button primary compact"
                    onClick={() => handlePublishRules(false)}
                  >
                    Publicar
                  </button>
                </div>
              </div>

              {a3RulesPublishStatus?.type === "ok" && (
                <div role="status" className="a3-banner-ok">
                  {a3RulesPublishStatus.message}
                </div>
              )}

              {a3RulesPublishStatus && a3RulesPublishStatus.type !== "ok" && (
                <div role="alert" className="int-card a3-validation-err">
                  <h3 style={{ margin: 0, color: "var(--red)" }}>
                    {a3RulesPublishStatus.type === "tie"
                      ? "Publicação bloqueada: empate entre regras"
                      : "Publicação recusada pela conferência legal (art. 16)"}
                  </h3>
                  <p style={{ margin: 0, fontSize: "13.5px", color: "#7f1d1d" }}>
                    {a3RulesPublishStatus.message}
                  </p>
                  {a3RulesPublishStatus.pair && (
                    <ul className="a3-err-list">
                      <li>
                        <b>Regra A:</b> {formatA3RuleLabel(a3RulesPublishStatus.pair[0])}
                      </li>
                      <li>
                        <b>Regra B:</b> {formatA3RuleLabel(a3RulesPublishStatus.pair[1])}
                      </li>
                    </ul>
                  )}
                </div>
              )}

              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>NATUREZA</th>
                      <th>CATEGORIA</th>
                      <th>CANAL</th>
                      <th>UNIDADE</th>
                      <th>PRAZO DE RESPOSTA</th>
                      <th>PRAZO DA ÁREA</th>
                      <th>CONTAGEM</th>
                      <th>LIMITE DE PRORROGAÇÕES</th>
                      <th>AÇÕES</th>
                    </tr>
                  </thead>
                  <tbody>
                    {a3DeadlineRules.map((r) => (
                      <tr key={r.id}>
                        <td>
                          {r.natureza || "Todas"}{" "}
                          {r.isDefault && <span className="int-badge green">Padrão</span>}
                        </td>
                        <td>{r.categoria || "Todas"}</td>
                        <td>{r.canal || "Todos"}</td>
                        <td>{r.unidade || "Todas"}</td>
                        <td>{r.prazoResposta} dias</td>
                        <td>{r.prazoArea} dias</td>
                        <td>{r.contagem}</td>
                        <td>{r.limiteProrrogacoes}</td>
                        <td>
                          <div className="button-row" style={{ gap: "6px" }}>
                            <button
                              type="button"
                              className="button secondary compact"
                              onClick={() => openEditRule(r)}
                            >
                              Editar
                            </button>
                            {!r.isDefault && (
                              <button
                                type="button"
                                className="a3-icon-btn"
                                title="Excluir regra"
                                aria-label="Excluir regra"
                                onClick={() => {
                                  setA3DeadlineRules((prev) => prev.filter((item) => item.id !== r.id));
                                  setA3RulesPublishStatus(null);
                                }}
                              >
                                <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                                  delete
                                </span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                <TablePagination />
              </div>
              <p className="field-hint">
                Vence a regra mais específica. O prazo é calculado ao sair da triagem e fica gravado no
                registro. A regra padrão (todos os filtros vazios) é obrigatória e não pode ser excluída.
              </p>

              {a3RuleModalOpen && (
                <div
                  className="int-modal-overlay adm-blur-overlay"
                  onClick={() => setA3RuleModalOpen(false)}
                >
                  <div className="int-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="int-modal-head">
                      <h3>
                        {a3EditingRuleId
                          ? a3RuleForm.isDefault
                            ? "Editar regra padrão"
                            : "Editar regra de prazo"
                          : "Nova regra de prazo"}
                      </h3>
                      <button
                        type="button"
                        className="int-modal-close"
                        onClick={() => setA3RuleModalOpen(false)}
                        aria-label="Fechar"
                      >
                        ×
                      </button>
                    </div>
                    <form onSubmit={handleSaveRule}>
                      <div className="int-modal-body">
                        {a3RuleForm.isDefault ? (
                          <div className="a3-note-card" style={{ padding: "10px 12px", borderRadius: "8px" }}>
                            Regra padrão: todos os filtros permanecem vazios (Todas / Todos).
                          </div>
                        ) : (
                          <>
                            <div className="int-grid-2">
                              <label>
                                Natureza
                                <select
                                  value={a3RuleForm.natureza}
                                  onChange={(e) =>
                                    setA3RuleForm((prev) => ({ ...prev, natureza: e.target.value }))
                                  }
                                >
                                  <option value="">Todas</option>
                                  <option>Reclamação</option>
                                  <option>Solicitação</option>
                                  <option>Sugestão</option>
                                  <option>Elogio</option>
                                  <option>Consulta ao Código de Ética</option>
                                </select>
                              </label>
                              <label>
                                Categoria
                                <input
                                  placeholder="Todas (ex.: Atendimento › 2ª via)"
                                  value={a3RuleForm.categoria}
                                  onChange={(e) =>
                                    setA3RuleForm((prev) => ({ ...prev, categoria: e.target.value }))
                                  }
                                />
                              </label>
                            </div>
                            <div className="int-grid-2">
                              <label>
                                Canal
                                <select
                                  value={a3RuleForm.canal}
                                  onChange={(e) =>
                                    setA3RuleForm((prev) => ({ ...prev, canal: e.target.value }))
                                  }
                                >
                                  <option value="">Todos</option>
                                  <option>Portal</option>
                                  <option>E-mail</option>
                                  <option>Telefone / 0800</option>
                                  <option>Presencial</option>
                                </select>
                              </label>
                              <label>
                                Unidade
                                <select
                                  value={a3RuleForm.unidade}
                                  onChange={(e) =>
                                    setA3RuleForm((prev) => ({ ...prev, unidade: e.target.value }))
                                  }
                                >
                                  <option value="">Todas</option>
                                  {orgUnits.map((u) => (
                                    <option key={u.id} value={u.name}>
                                      {u.name}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            </div>
                          </>
                        )}

                        <div className="int-grid-2">
                          <label>
                            Prazo de resposta (dias) <span className="req-star">*</span>
                            <input
                              type="number"
                              min={1}
                              required
                              value={a3RuleForm.prazoResposta}
                              onChange={(e) =>
                                setA3RuleForm((prev) => ({
                                  ...prev,
                                  prazoResposta: Number(e.target.value),
                                }))
                              }
                            />
                          </label>
                          <label>
                            Prazo da área (dias) <span className="req-star">*</span>
                            <input
                              type="number"
                              min={1}
                              required
                              value={a3RuleForm.prazoArea}
                              onChange={(e) =>
                                setA3RuleForm((prev) => ({
                                  ...prev,
                                  prazoArea: Number(e.target.value),
                                }))
                              }
                            />
                          </label>
                        </div>

                        <div className="int-grid-2">
                          <label>
                            Contagem <span className="req-star">*</span>
                            <select
                              value={a3RuleForm.contagem}
                              onChange={(e) =>
                                setA3RuleForm((prev) => ({
                                  ...prev,
                                  contagem: e.target.value as "Corridos" | "Úteis",
                                }))
                              }
                            >
                              <option value="Corridos">Corridos</option>
                              <option value="Úteis">Úteis</option>
                            </select>
                          </label>
                          <label>
                            Limite de prorrogações <span className="req-star">*</span>
                            <input
                              type="number"
                              min={0}
                              required
                              value={a3RuleForm.limiteProrrogacoes}
                              onChange={(e) =>
                                setA3RuleForm((prev) => ({
                                  ...prev,
                                  limiteProrrogacoes: Number(e.target.value),
                                }))
                              }
                            />
                          </label>
                        </div>

                        {a3RuleFormError && (
                          <p style={{ margin: 0, fontSize: "13px", color: "var(--red)" }}>
                            {a3RuleFormError}
                          </p>
                        )}
                      </div>
                      <div className="int-modal-foot">
                        <button
                          type="button"
                          className="button secondary compact"
                          onClick={() => setA3RuleModalOpen(false)}
                        >
                          Cancelar
                        </button>
                        <button type="submit" className="button primary compact">
                          Salvar regra
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

              {a3DeviationOpen && (
                <div
                  className="int-modal-overlay adm-blur-overlay"
                  onClick={() => setA3DeviationOpen(false)}
                >
                  <div className="int-modal" onClick={(e) => e.stopPropagation()}>
                    <div className="int-modal-head">
                      <h3>Pedido de justificativa (desvio)</h3>
                      <button
                        type="button"
                        className="int-modal-close"
                        onClick={() => setA3DeviationOpen(false)}
                        aria-label="Fechar"
                      >
                        ×
                      </button>
                    </div>
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!a3DeviationText.trim()) return;
                        handlePublishRules(true);
                      }}
                    >
                      <div className="int-modal-body">
                        <p style={{ margin: 0, fontSize: "13.5px", color: "#334155" }}>
                          Há regras com valores diferentes do padrão (30 dias resposta / 20 dias área / 1 prorrogação). Registre a justificativa do desvio para concluir a publicação.
                        </p>
                        <label>
                          Justificativa do desvio <span className="req-star">*</span>
                          <textarea
                            rows={3}
                            required
                            placeholder="Descreva o motivo técnico ou normativo para o desvio de prazo…"
                            value={a3DeviationText}
                            onChange={(e) => setA3DeviationText(e.target.value)}
                          />
                        </label>
                      </div>
                      <div className="int-modal-foot">
                        <button
                          type="button"
                          className="button secondary compact"
                          onClick={() => setA3DeviationOpen(false)}
                        >
                          Cancelar
                        </button>
                        <button
                          type="submit"
                          className="button primary compact"
                          disabled={!a3DeviationText.trim()}
                        >
                          Confirmar desvio e publicar
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </div>
          );
        })()}

        {a3Tab === "c" && (() => {
          const ufHolidays = UF_NOV_HOLIDAYS[a3CalendarUf] ?? [];
          const ufHolidayDays = ufHolidays.map((h) => h.day);
          const nationalHolidayDays = [2, 15, 20];
          const allHolidayLabels = [
            "02/11 Finados (Nacional)",
            "15/11 Proclamação da República (Nacional)",
            "20/11 Consciência Negra (Nacional)",
            ...ufHolidays.map((h) => h.label),
          ];

          return (
            <div className="two-cols">
              <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <div className="int-toolbar">
                  <h3 style={{ margin: 0 }}>Novembro de 2026</h3>
                  <label style={{ display: "inline-flex", alignItems: "center", gap: "8px", fontSize: "13px", fontWeight: 600 }}>
                    UF
                    <select
                      value={a3CalendarUf}
                      aria-label="Selecionar UF para visualizar feriados"
                      onChange={(e) => setA3CalendarUf(e.target.value)}
                      style={{ minWidth: "88px", height: "34px", minHeight: "34px" }}
                    >
                      {BRAZIL_UFS.map((uf) => (
                        <option key={uf} value={uf}>
                          {uf}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <div className="adm-cal">
                  {["D", "S", "T", "Q", "Q", "S", "S"].map((d, i) => (
                    <div className="adm-cal-head" key={i}>{d}</div>
                  ))}
                  {Array.from({ length: 30 }, (_, i) => {
                    const day = i + 1;
                    const wd = day % 7;
                    const isHoliday =
                      nationalHolidayDays.includes(day) || ufHolidayDays.includes(day);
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
                <p className="field-hint" style={{ margin: 0 }}>
                  <b>Feriados (somente leitura · {a3CalendarUf}):</b> {allHolidayLabels.join(", ")}.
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
                <span className="disabled-inline-link" aria-disabled="true" title="Tela desativada">
                  Editar os textos das cobranças
                </span>
              </section>
            </div>
          );
        })()}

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
                {[
                  ["nacional", "Comissão de Ética Nacional"],
                  ["diretoria", "Comissão de diretoria"],
                  ["ufs", "Comissões de Ética das UFs"],
                ].map(([key, label]) => (
                  <div className="int-toolbar" key={key}>
                    <span>{label}</span>
                    <button
                      type="button"
                      aria-pressed={!!a3AutoStart[key]}
                      className={`adm-toggle ${a3AutoStart[key] ? "on" : ""}`}
                      style={{ border: 0, cursor: "pointer" }}
                      onClick={() =>
                        setA3AutoStart((prev) => ({ ...prev, [key]: !prev[key] }))
                      }
                    />
                  </div>
                ))}
              </section>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (screen === "A4") {
    const q = a4Search.trim().toLowerCase();
    const filteredTemplates = A4_TEMPLATE_CATALOG.filter((t) => {
      const matchAudience = a4AudienceFilter === "Todos" || t.audience === a4AudienceFilter;
      const matchQuery =
        !q ||
        t.name.toLowerCase().includes(q) ||
        t.trigger.toLowerCase().includes(q) ||
        t.audience.toLowerCase().includes(q);
      return matchAudience && matchQuery;
    });
    const activeTplMeta =
      A4_TEMPLATE_CATALOG.find((t) => t.name === a4Selected) ?? A4_TEMPLATE_CATALOG[0];
    const currentTpl = a4Templates[a4Selected] ?? {
      subject: `${a4Selected} · {{protocolo}}`,
      body: `<p>Olá, <strong>{{nome}}</strong>.</p><p>Atualização referente ao modelo <strong>${a4Selected}</strong> do protocolo <strong>{{protocolo}}</strong> (prazo: {{prazo}}).</p><p>Acesse: {{link}}</p><p>${a4BrandName}</p>`,
    };
    const renderPreviewHtml = (txt: string) =>
      txt
        .replace(/\{\{nome\}\}/g, "Carla Mendes de Souza")
        .replace(/\{\{protocolo\}\}/g, "2026-000123")
        .replace(/\{\{prazo\}\}/g, "11/11/2026")
        .replace(/\{\{link_acompanhamento\}\}/g, "ouvidoria.empresa1.com.br/acompanhar")
        .replace(/\{\{link\}\}/g, "ouvidoria.empresa1.com.br/acompanhar");

    const primaryContrast = getContrastRatioWithWhite(a4PrimaryColor);
    const secondaryContrast = getContrastRatioWithWhite(a4SecondaryColor);
    const hasContrastError = primaryContrast < 4.5 || secondaryContrast < 4.5;

    const handlePngUpload = (
      file: File | undefined,
      setter: (name: string) => void,
      fieldLabel: string
    ) => {
      if (!file) return;
      if (file.type !== "image/png" && !file.name.toLowerCase().endsWith(".png")) {
        setA4LogoError(`${fieldLabel}: envie apenas arquivos no formato PNG (.png).`);
        return;
      }
      setA4LogoError("");
      setter(file.name);
    };

    return (
      <div className="int-page">
        <div className="int-page-head">
          <div>
            <h1>Textos, notificações e identidade visual</h1>
          </div>
        </div>

        {/* Barra superior estilo Word + Canva */}
        <div className="a4-studio-topbar">
          <div className="a4-mode-pills" role="tablist" aria-label="Modos de edição">
            {(
              [
                ["modelos", "article", "Modelos de texto"],
                ["identidade", "palette", "Identidade visual"],
                ["dominios", "language", "Domínios que podem embutir"],
              ] as const
            ).map(([k, icon, l]) => (
              <button
                key={k}
                type="button"
                role="tab"
                aria-selected={a4Tab === k}
                className={`a4-mode-pill ${a4Tab === k ? "active" : ""}`}
                onClick={() => {
                  setA4Tab(k);
                  setA4IdentityMsg("");
                  setA4SavedBanner("");
                }}
              >
                <span className="material-symbols-outlined" style={{ fontSize: "17px" }}>
                  {icon}
                </span>
                <span>{l}</span>
              </button>
            ))}
          </div>

          {a4Tab !== "dominios" && (
            <div style={{ display: "flex", alignItems: "center", gap: "10px", flexWrap: "wrap" }}>
              {a4Tab === "modelos" && (
                <button
                  type="button"
                  className={`a3-chip ${a4ShowPreview ? "on" : ""}`}
                  onClick={() => setA4ShowPreview((v) => !v)}
                >
                  {a4ShowPreview ? "Ocultar pré-visualização" : "Mostrar pré-visualização"}
                </button>
              )}

              <div className="a4-zoom-group" aria-label="Zoom do documento">
                {([85, 100, 115] as const).map((z) => (
                  <button
                    key={z}
                    type="button"
                    className={`a4-zoom-btn ${a4Zoom === z ? "active" : ""}`}
                    onClick={() => setA4Zoom(z)}
                  >
                    {z}%
                  </button>
                ))}
              </div>

              <button
                type="button"
                className="button primary compact"
                disabled={a4Tab === "identidade" && hasContrastError}
                onClick={() => {
                  if (a4Tab === "modelos") {
                    setA4SavedBanner(`Modelo "${a4Selected}" salvo.`);
                  } else {
                    setA4IdentityMsg("Identidade visual salva com sucesso.");
                  }
                }}
              >
                {a4Tab === "modelos" ? "Salvar modelo" : "Salvar identidade visual"}
              </button>
            </div>
          )}
        </div>

        {a4SavedBanner && a4Tab === "modelos" && (
          <div role="status" className="a3-banner-ok">
            {a4SavedBanner}
          </div>
        )}

        {a4Tab === "modelos" && (
          <div className={`a4-studio-shell ${a4ShowPreview ? "" : "no-preview"}`}>
            {/* Painel esquerdo estilo Canva: busca, filtros de público e lista de modelos */}
            <aside className="a4-drawer" aria-label="Catálogo de modelos">
              <span className="adm-section-label">MODELOS E EVENTOS</span>
              <input
                type="search"
                aria-label="Buscar modelo"
                placeholder="Buscar modelo ou evento..."
                value={a4Search}
                onChange={(e) => setA4Search(e.target.value)}
              />
              <div className="a4-drawer-chips">
                {["Todos", "Cidadão", "Interlocutor", "Denunciante"].map((aud) => (
                  <button
                    key={aud}
                    type="button"
                    className={`a3-chip ${a4AudienceFilter === aud ? "on" : ""}`}
                    onClick={() => setA4AudienceFilter(aud)}
                  >
                    {aud}
                  </button>
                ))}
              </div>

              <span className="adm-section-label" style={{ marginTop: "4px" }}>
                DISPONÍVEIS ({filteredTemplates.length})
              </span>
              <div className="a4-tpl-list">
                {filteredTemplates.map((t) => (
                  <button
                    key={t.name}
                    type="button"
                    className={`a4-tpl-card ${a4Selected === t.name ? "selected" : ""}`}
                    onClick={() => {
                      setA4Selected(t.name);
                      setA4SavedBanner("");
                    }}
                  >
                    <span className="a4-tpl-card-title">{t.name}</span>
                    <div className="a4-tpl-card-meta">
                      <span>{t.trigger}</span>
                      <span className="int-badge green" style={{ fontSize: "10px", padding: "1px 6px" }}>
                        {t.audience}
                      </span>
                    </div>
                  </button>
                ))}
                {filteredTemplates.length === 0 && (
                  <p className="field-hint" style={{ margin: "8px 0" }}>
                    Nenhum modelo encontrado para "{a4Search}".
                  </p>
                )}
              </div>
            </aside>

            {/* Área central estilo Word + Canva: mesa neutra com folha de documento */}
            <main className="a4-canvas-desk">
              <div className="a4-word-ribbon">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "8px", flexWrap: "wrap" }}>
                  <div>
                    <strong style={{ fontSize: "14px", color: "#0f172a" }}>{a4Selected}</strong>
                    <div className="field-hint">
                      Público: <b>{activeTplMeta.audience}</b> · {activeTplMeta.trigger}
                    </div>
                  </div>
                  <span className="int-badge green">{activeTplMeta.audience}</span>
                </div>

                <div className="a4-word-subject-row">
                  <label htmlFor="a4-subject-input">Assunto:</label>
                  <input
                    id="a4-subject-input"
                    value={currentTpl.subject}
                    onChange={(e) =>
                      setA4Templates((prev) => ({
                        ...prev,
                        [a4Selected]: { ...currentTpl, subject: e.target.value },
                      }))
                    }
                  />
                </div>
              </div>

              <div
                className="a4-word-sheet-wrap"
                style={{ transform: `scale(${a4Zoom / 100})` }}
              >
                <div className="a4-word-sheet">
                  <div className="a4-word-sheet-header" style={{ background: a4PrimaryColor }}>
                    <strong>{a4BrandName}</strong>
                    <span style={{ fontSize: "11.5px", opacity: 0.9 }}>{a4LogoDark}</span>
                  </div>

                  <div className="a4-word-sheet-body">
                    <RichTextEditor
                      resetKey={a4Selected}
                      value={currentTpl.body}
                      ariaLabel={`Texto do modelo ${a4Selected}`}
                      minHeight={280}
                      onChange={(html) =>
                        setA4Templates((prev) => ({
                          ...prev,
                          [a4Selected]: { ...currentTpl, body: html },
                        }))
                      }
                    />
                  </div>

                  <div className="a4-word-sheet-footer">{a4FooterText}</div>
                </div>
              </div>
            </main>

            {/* Inspetor direito estilo Canva: pré-visualização ao vivo com variáveis preenchidas */}
            {a4ShowPreview && (
              <aside className="a4-inspector" aria-label="Pré-visualização ao vivo">
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <span className="adm-section-label">PRÉ-VISUALIZAÇÃO AO VIVO</span>
                  <span className="field-hint">Dados de exemplo</span>
                </div>

                <div className="a4-preview-box">
                  <div
                    style={{
                      padding: "10px 14px",
                      background: "#f8fafc",
                      borderBottom: "1px solid #e2e8f0",
                      fontSize: "12.5px",
                    }}
                  >
                    <b>Assunto:</b> {renderPreviewHtml(currentTpl.subject)}
                  </div>
                  <div
                    style={{
                      padding: "10px 14px",
                      background: a4PrimaryColor,
                      color: "#fff",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      fontSize: "13px",
                    }}
                  >
                    <b>{a4BrandName}</b>
                  </div>
                  <div
                    style={{ padding: "14px", fontSize: "13px", lineHeight: 1.55 }}
                    dangerouslySetInnerHTML={{ __html: renderPreviewHtml(currentTpl.body) }}
                  />
                  <div className="a4-preview-foot">{a4FooterText}</div>
                </div>

                <div className="a4-swatch-card">
                  <span className="adm-section-label">VARIÁVEIS SUBSTITUÍDAS</span>
                  <div style={{ fontSize: "12px", color: "#475569", display: "grid", gap: "4px" }}>
                    <div><code>{"{{nome}}"}</code> → Carla Mendes de Souza</div>
                    <div><code>{"{{protocolo}}"}</code> → 2026-000123</div>
                    <div><code>{"{{prazo}}"}</code> → 11/11/2026</div>
                    <div><code>{"{{link}}"}</code> → ouvidoria.empresa1.com.br/acompanhar</div>
                  </div>
                </div>
              </aside>
            )}
          </div>
        )}

        {a4Tab === "identidade" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {a4IdentityMsg && (
              <div role="status" className="a3-banner-ok">
                {a4IdentityMsg}
              </div>
            )}

            {hasContrastError && (
              <div role="alert" className="int-card a3-validation-err">
                <h3 style={{ margin: 0, color: "var(--red)" }}>
                  Erro de contraste mínimo (4,5:1)
                </h3>
                <p style={{ margin: 0, fontSize: "13.5px", color: "#7f1d1d" }}>
                  {primaryContrast < 4.5 &&
                    `Cor primária (${a4PrimaryColor}) tem contraste ${primaryContrast.toFixed(2)}:1 com texto branco. `}
                  {secondaryContrast < 4.5 &&
                    `Cor secundária (${a4SecondaryColor}) tem contraste ${secondaryContrast.toFixed(2)}:1 com texto branco. `}
                  Escolha cores com contraste igual ou superior a 4,5:1.
                </p>
              </div>
            )}

            {a4LogoError && (
              <div role="alert" className="int-card a3-validation-err">
                <p style={{ margin: 0, fontSize: "13.5px", color: "#7f1d1d" }}>{a4LogoError}</p>
              </div>
            )}

            <div className="a4-brand-shell">
              {/* Painel esquerdo estilo Brand Kit do Canva */}
              <aside className="a4-drawer" style={{ gap: "14px" }} aria-label="Kit de Marca">
                <span className="adm-section-label">KIT DE MARCA</span>

                <label>
                  Nome exibido <span className="req-star">*</span>
                  <input
                    value={a4BrandName}
                    onChange={(e) => setA4BrandName(e.target.value)}
                  />
                </label>

                <span className="adm-section-label">LOGOTIPOS E FAVICON</span>
                <div className="a4-upload-tile">
                  <label style={{ margin: 0 }}>
                    Logo para fundo claro (só PNG)
                    <input
                      type="file"
                      accept=".png,image/png"
                      onChange={(e) =>
                        handlePngUpload(e.target.files?.[0], setA4LogoLight, "Logo fundo claro")
                      }
                    />
                  </label>
                  <small className="field-hint">Atual: {a4LogoLight}</small>
                </div>

                <div className="a4-upload-tile">
                  <label style={{ margin: 0 }}>
                    Logo para fundo escuro (só PNG)
                    <input
                      type="file"
                      accept=".png,image/png"
                      onChange={(e) =>
                        handlePngUpload(e.target.files?.[0], setA4LogoDark, "Logo fundo escuro")
                      }
                    />
                  </label>
                  <small className="field-hint">Atual: {a4LogoDark}</small>
                </div>

                <div className="a4-upload-tile">
                  <label style={{ margin: 0 }}>
                    Favicon
                    <input
                      type="file"
                      accept=".png,.ico,image/png,image/x-icon"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) setA4Favicon(f.name);
                      }}
                    />
                  </label>
                  <small className="field-hint">Atual: {a4Favicon}</small>
                </div>

                <span className="adm-section-label">PALETA DE CORES</span>
                <div className="a4-swatch-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ fontSize: "12.5px" }}>Cor primária</strong>
                    <span className={`int-badge ${primaryContrast >= 4.5 ? "green" : "red"}`}>
                      {primaryContrast.toFixed(2)}:1
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <input
                      type="color"
                      aria-label="Seletor de cor primária"
                      value={a4PrimaryColor}
                      onChange={(e) => setA4PrimaryColor(e.target.value)}
                      style={{ width: "44px", padding: "2px", height: "36px" }}
                    />
                    <input
                      aria-label="Código hexadecimal da cor primária"
                      value={a4PrimaryColor}
                      onChange={(e) => setA4PrimaryColor(e.target.value)}
                    />
                  </div>
                </div>

                <div className="a4-swatch-card">
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <strong style={{ fontSize: "12.5px" }}>Cor secundária</strong>
                    <span className={`int-badge ${secondaryContrast >= 4.5 ? "green" : "red"}`}>
                      {secondaryContrast.toFixed(2)}:1
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <input
                      type="color"
                      aria-label="Seletor de cor secundária"
                      value={a4SecondaryColor}
                      onChange={(e) => setA4SecondaryColor(e.target.value)}
                      style={{ width: "44px", padding: "2px", height: "36px" }}
                    />
                    <input
                      aria-label="Código hexadecimal da cor secundária"
                      value={a4SecondaryColor}
                      onChange={(e) => setA4SecondaryColor(e.target.value)}
                    />
                  </div>
                </div>

                <label>
                  Rodapé
                  <textarea
                    rows={3}
                    value={a4FooterText}
                    onChange={(e) => setA4FooterText(e.target.value)}
                  />
                </label>
              </aside>

              {/* Canvas direito estilo Canva: prancheta com seletor Portal / Login / E-mail */}
              <main className="a4-canvas-desk">
                <div className="a4-word-ribbon" style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
                  <strong style={{ fontSize: "13.5px" }}>Pré-visualização do canal</strong>
                  <div className="button-row" style={{ gap: "6px" }}>
                    {(
                      [
                        ["portal", "Portal"],
                        ["login", "Login"],
                        ["email", "E-mail"],
                      ] as const
                    ).map(([key, lbl]) => (
                      <button
                        key={key}
                        type="button"
                        className={`a3-chip ${a4PreviewChannel === key ? "on" : ""}`}
                        onClick={() => setA4PreviewChannel(key)}
                      >
                        {lbl}
                      </button>
                    ))}
                  </div>
                </div>

                <div
                  className="a4-canva-frame"
                  style={{ transform: `scale(${a4Zoom / 100})` }}
                >
                  <div className="a4-canva-chrome">
                    <span className="a4-canva-dot" />
                    <span className="a4-canva-dot" />
                    <span className="a4-canva-dot" />
                    <span style={{ marginLeft: "6px" }}>
                      {a4PreviewChannel === "portal"
                        ? "ouvidoria.empresa1.com.br"
                        : a4PreviewChannel === "login"
                        ? "ouvidoria.empresa1.com.br/entrar"
                        : `Notificação por e-mail · ${a4BrandName}`}
                    </span>
                  </div>

                  {a4PreviewChannel === "portal" && (
                    <div>
                      <div className="a4-preview-bar" style={{ background: a4PrimaryColor }}>
                        <strong>{a4BrandName}</strong>
                        <span style={{ fontSize: "12px", opacity: 0.9 }}>{a4LogoDark}</span>
                      </div>
                      <div style={{ padding: "24px", display: "flex", flexDirection: "column", gap: "12px" }}>
                        <strong style={{ color: a4PrimaryColor, fontSize: "18px" }}>
                          Portal de Ouvidoria e Denúncias
                        </strong>
                        <p style={{ margin: 0, fontSize: "13.5px", color: "#475569" }}>
                          Registre sua manifestação ou acompanhe um protocolo existente.
                        </p>
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                          <span
                            style={{
                              padding: "8px 14px",
                              borderRadius: "8px",
                              background: a4PrimaryColor,
                              color: "#fff",
                              fontSize: "12.5px",
                              fontWeight: 700,
                            }}
                          >
                            Nova manifestação
                          </span>
                          <span
                            style={{
                              padding: "8px 14px",
                              borderRadius: "8px",
                              background: a4SecondaryColor,
                              color: "#fff",
                              fontSize: "12.5px",
                              fontWeight: 700,
                            }}
                          >
                            Acompanhar protocolo
                          </span>
                        </div>
                      </div>
                      <div className="a4-preview-foot">{a4FooterText}</div>
                    </div>
                  )}

                  {a4PreviewChannel === "login" && (
                    <div style={{ background: "#f8fafc", padding: "32px 24px" }}>
                      <div
                        style={{
                          maxWidth: "320px",
                          margin: "0 auto",
                          background: "#fff",
                          border: "1px solid #e2e8f0",
                          borderRadius: "12px",
                          padding: "20px",
                          display: "flex",
                          flexDirection: "column",
                          gap: "10px",
                        }}
                      >
                        <div style={{ fontSize: "12px", color: "#64748b" }}>{a4LogoLight}</div>
                        <strong style={{ color: a4PrimaryColor, fontSize: "15px" }}>{a4BrandName}</strong>
                        <div style={{ height: "34px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#f8fafc" }} />
                        <div style={{ height: "34px", borderRadius: "6px", border: "1px solid #cbd5e1", background: "#f8fafc" }} />
                        <div
                          style={{
                            padding: "9px",
                            borderRadius: "8px",
                            background: a4PrimaryColor,
                            color: "#fff",
                            textAlign: "center",
                            fontSize: "13px",
                            fontWeight: 700,
                          }}
                        >
                          Entrar com senha
                        </div>
                        <small style={{ fontSize: "11px", color: "#64748b", textAlign: "center" }}>
                          {a4FooterText}
                        </small>
                      </div>
                    </div>
                  )}

                  {a4PreviewChannel === "email" && (
                    <div>
                      <div className="a4-preview-bar" style={{ background: a4PrimaryColor }}>
                        <strong>{a4BrandName}</strong>
                      </div>
                      <div style={{ padding: "24px", fontSize: "13.5px", color: "#334155", display: "flex", flexDirection: "column", gap: "8px" }}>
                        <strong>Recebemos sua manifestação 2026-000123</strong>
                        <span>Olá, Carla Mendes de Souza. Sua manifestação foi registrada com sucesso.</span>
                      </div>
                      <div className="a4-preview-foot">{a4FooterText}</div>
                    </div>
                  )}
                </div>
              </main>
            </div>
          </div>
        )}

        {a4Tab === "dominios" && (
          <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div>
              <h3 style={{ margin: 0 }}>Domínios autorizados a embutir o formulário</h3>
              <p className="field-hint" style={{ margin: "4px 0 0" }}>
                Origens permitidas via cabeçalho CSP <code>frame-ancestors</code>.
              </p>
            </div>
            <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
              <input
                style={{ maxWidth: "360px" }}
                placeholder="https://exemplo.com.br"
                value={a4NewDomain}
                onChange={(e) => setA4NewDomain(e.target.value)}
              />
              <button
                type="button"
                className="button primary compact"
                disabled={!a4NewDomain.trim()}
                onClick={() => {
                  const val = a4NewDomain.trim();
                  if (!val || a4EmbedDomains.includes(val)) return;
                  setA4EmbedDomains((prev) => [...prev, val]);
                  setA4NewDomain("");
                }}
              >
                + Adicionar domínio
              </button>
            </div>
            <div className="int-table-wrap">
              <table className="int-table">
                <thead>
                  <tr>
                    <th>DOMÍNIO / ORIGEM</th>
                    <th>SITUAÇÃO</th>
                    <th>AÇÕES</th>
                  </tr>
                </thead>
                <tbody>
                  {a4EmbedDomains.map((dom) => (
                    <tr key={dom}>
                      <td className="protocol-number">{dom}</td>
                      <td><span className="int-badge green">Autorizado</span></td>
                      <td>
                        <button
                          type="button"
                          className="a3-icon-btn"
                          aria-label={`Remover ${dom}`}
                          onClick={() =>
                            setA4EmbedDomains((prev) => prev.filter((d) => d !== dom))
                          }
                        >
                          <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                            delete
                          </span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </div>
    );
  }

  if (screen === "A5") {
    const a5Tabs: Array<[typeof a5Tab, string]> = [
      ["sessao", "Sessão e senha"],
      ["mfa", "MFA por perfil"],
      ["conflito", "Conflito de interesse e dupla custódia"],
      ["lgpd", "Privacidade (LGPD)"],
      ["legais", "Regras legais"],
      ["desvios", "Desvios ativos"],
    ];

    return (
      <div className="int-page">
        <div className="int-page-head">
          <div>
            <h1>Segurança e privacidade</h1>
          </div>
          <button
            type="button"
            className="button secondary compact"
            onClick={() => setScreen("G2")}
          >
            Ver alertas gerados
          </button>
        </div>

        <div className="adm-underline-tabs">
          {a5Tabs.map(([k, l]) => (
            <button
              key={k}
              type="button"
              className={a5Tab === k ? "active" : ""}
              onClick={() => {
                setA5Tab(k);
                setA5SavedMsg("");
              }}
            >
              {l}
            </button>
          ))}
        </div>

        {a5SavedMsg && (
          <div role="status" className="a3-banner-ok">
            {a5SavedMsg}
          </div>
        )}

        {a5Tab === "sessao" && (
          <div className="two-cols">
            <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <h3 style={{ margin: 0 }}>Sessão e política de senha</h3>
              <div className="two-cols">
                <label>
                  Encerrar sessão por inatividade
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
                    <option>12 horas</option>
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
              <label>
                Critério de complexidade
                <input defaultValue="Maiúsculas, minúsculas, número e símbolo · histórico das últimas 5 senhas" />
              </label>
              <div className="button-row">
                <button
                  type="button"
                  className="button secondary compact"
                  onClick={() => setA5SavedMsg("Sessões ativas encerradas para revisão.")}
                >
                  Encerrar sessões de um usuário
                </button>
                <button
                  type="button"
                  className="button primary compact"
                  onClick={() => setA5SavedMsg("Configurações de sessão e senha salvas.")}
                >
                  Salvar
                </button>
              </div>
            </section>

            <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <h3 style={{ margin: 0 }}>Critérios de bloqueio automático e limites dos alertas</h3>
              <div className="two-cols">
                <label>
                  Exportação em massa (limite)
                  <input defaultValue="5.000 registros" />
                </label>
                <label>
                  Downloads em excesso (10 min)
                  <input defaultValue="50 arquivos" />
                </label>
                <label>
                  Acesso fora do horário
                  <input defaultValue="Entre 22h e 06h" />
                </label>
                <label>
                  Negações repetidas (bloqueio 30 min)
                  <input defaultValue="5 tentativas" />
                </label>
                <label>
                  Consultas seguidas a denúncias (1 h)
                  <input defaultValue="10 consultas" />
                </label>
                <label>
                  Ação automática
                  <select defaultValue="Bloquear e gerar alerta em G2">
                    <option>Bloquear e gerar alerta em G2</option>
                    <option>Apenas gerar alerta em G2</option>
                  </select>
                </label>
              </div>
              <div className="button-row">
                <button
                  type="button"
                  className="button primary compact"
                  onClick={() => setA5SavedMsg("Limites de bloqueio e alertas atualizados.")}
                >
                  Salvar limites
                </button>
              </div>
            </section>
          </div>
        )}

        {a5Tab === "mfa" && (
          <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="int-toolbar">
              <h3 style={{ margin: 0 }}>MFA por perfil</h3>
              <span className="field-hint">Autenticação em dois fatores exigida no login</span>
            </div>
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
                    "Administrador e administrador técnico",
                    "Comissão de Ética e investigadores",
                    "Auditor",
                    "Gestor",
                    "Operador",
                    "Interlocutor e temporário (configurável)",
                  ].map((p) => (
                    <tr key={p}>
                      <td>{p}</td>
                      <td>
                        <button
                          type="button"
                          aria-pressed={!!a5Mfa[p]}
                          className={`adm-toggle ${a5Mfa[p] ? "on" : ""}`}
                          style={{ border: 0, cursor: "pointer" }}
                          onClick={() => setA5Mfa((prev) => ({ ...prev, [p]: !prev[p] }))}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <TablePagination />
            </div>
          </section>
        )}

        {a5Tab === "conflito" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <div className="two-cols">
              <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <h3 style={{ margin: 0 }}>Conflito de interesse (usuário e unidade)</h3>
                <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                  {a5ConflictRules.map((r) => (
                    <div className="int-toolbar" key={r.id}>
                      <div>
                        <b>{r.alvo}</b>
                        <div className="field-hint">{r.regra}</div>
                      </div>
                      <button
                        type="button"
                        className="a3-icon-btn"
                        aria-label="Remover regra"
                        onClick={() =>
                          setA5ConflictRules((prev) => prev.filter((item) => item.id !== r.id))
                        }
                      >
                        <span className="material-symbols-outlined" style={{ fontSize: "18px" }}>
                          delete
                        </span>
                      </button>
                    </div>
                  ))}
                </div>
                <div className="a3-inline-drawer">
                  <div className="int-grid-2">
                    <input
                      placeholder="Usuário ou perfil · Unidade"
                      value={a5NewConflictTarget}
                      onChange={(e) => setA5NewConflictTarget(e.target.value)}
                    />
                    <input
                      placeholder="Regra de impedimento"
                      value={a5NewConflictRule}
                      onChange={(e) => setA5NewConflictRule(e.target.value)}
                    />
                  </div>
                  <div>
                    <button
                      type="button"
                      className="button secondary compact"
                      disabled={!a5NewConflictTarget.trim() || !a5NewConflictRule.trim()}
                      onClick={() => {
                        setA5ConflictRules((prev) => [
                          ...prev,
                          {
                            id: `cf-${Date.now()}`,
                            alvo: a5NewConflictTarget.trim(),
                            regra: a5NewConflictRule.trim(),
                          },
                        ]);
                        setA5NewConflictTarget("");
                        setA5NewConflictRule("");
                      }}
                    >
                      + Adicionar regra
                    </button>
                  </div>
                </div>
              </section>

              <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
                <h3 style={{ margin: 0 }}>Critérios de dupla custódia</h3>
                <label>
                  Quando exigir dupla custódia
                  <input defaultValue="Envolvido Diretoria/Conselho ou criticidade Crítica" />
                </label>
                <label>
                  Tempo de acesso temporário após aprovação (horas · padrão 8 h)
                  <input
                    type="number"
                    min={1}
                    max={72}
                    value={a5CustodyHours}
                    onChange={(e) => setA5CustodyHours(Math.max(1, Number(e.target.value) || 8))}
                  />
                </label>
                <div>
                  <button
                    type="button"
                    className="button primary compact"
                    onClick={() =>
                      setA5SavedMsg(`Dupla custódia salva (acesso padrão: ${a5CustodyHours} h).`)
                    }
                  >
                    Salvar critérios
                  </button>
                </div>
              </section>
            </div>

            <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              <div className="int-toolbar">
                <h3 style={{ margin: 0 }}>Fila de exceção da distribuição</h3>
                <span className="int-badge red">2 sem Comissão disponível</span>
              </div>
              <p className="field-hint" style={{ margin: 0 }}>
                Aviso de denúncias sem Comissão disponível para a UF/nível informado (sem exibir protocolo nem conteúdo).
              </p>
              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>ID DA EXCEÇÃO</th>
                      <th>UNIDADE / NÍVEL</th>
                      <th>MOTIVO</th>
                      <th>DATA</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="protocol-number">EXC-2026-019</td>
                      <td>Empresa 1/AC · Diretoria</td>
                      <td>Nenhuma Comissão ativa para o nível na UF</td>
                      <td>03/11/2026 10:15</td>
                    </tr>
                    <tr>
                      <td className="protocol-number">EXC-2026-018</td>
                      <td>Empresa 1/RR · Gerência</td>
                      <td>Todos os membros em conflito de interesse</td>
                      <td>02/11/2026 16:40</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {a5Tab === "lgpd" && (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <h3 style={{ margin: 0 }}>Aviso de privacidade por canal (com versão)</h3>
              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>CANAL</th>
                      <th>VERSÃO</th>
                      <th>RESUMO DO AVISO</th>
                      <th>ATUALIZADA EM</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Portal", "v2.3", "Coleta para apuração e retorno com chave de acesso (LGPD art. 7º).", "01/10/2026"],
                      ["WhatsApp", "v1.8", "Aviso resumido antes da coleta de relato e anexos.", "15/09/2026"],
                      ["E-mail", "v2.0", "Rodapé com política de privacidade e canal do DPO.", "01/10/2026"],
                      ["Telefone / Presencial / Carta", "v1.5", "Leitura ou termo físico de ciência de privacidade.", "10/08/2026"],
                    ].map(([ch, ver, desc, dt]) => (
                      <tr key={ch}>
                        <td><b>{ch}</b></td>
                        <td><span className="int-badge green">{ver}</span></td>
                        <td>{desc}</td>
                        <td>{dt}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <div className="int-toolbar">
                <h3 style={{ margin: 0 }}>Matriz de retenção por categoria (RN-40)</h3>
                <span className="int-badge green">Mínimo legal: 60 meses para denúncias</span>
              </div>
              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>CATEGORIA</th>
                      <th>PRAZO DE RETENÇÃO</th>
                      <th>GUARDA PERMANENTE</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      ["Denúncias (Comissão de Ética)", "60 meses (bloqueado abaixo)", "Não"],
                      ["Atendimento e Manifestações", "60 meses", "Não"],
                      ["Capacitação › Cursos e Certificados", "60 meses", "Não"],
                      ["Decisões normativas e atas da Comissão", "—", "Sim (guarda permanente)"],
                    ].map(([cat, prazo, perm]) => (
                      <tr key={cat}>
                        <td><b>{cat}</b></td>
                        <td>{prazo}</td>
                        <td>
                          <span className={`int-badge ${perm.startsWith("Sim") ? "blue" : ""}`}>
                            {perm}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>

            <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
              <h3 style={{ margin: 0 }}>Registros aguardando autorização de eliminação</h3>
              <div className="int-table-wrap">
                <table className="int-table">
                  <thead>
                    <tr>
                      <th>LOTE / CATEGORIA</th>
                      <th>VENCIMENTO</th>
                      <th>NÚMERO DO TERMO</th>
                      <th>SITUAÇÃO</th>
                      <th>AÇÃO</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { id: "elim-1", lote: "Manifestações de Atendimento (142 registros)", venc: "30/09/2026", termo: "TERMO-ELIM-2026-014" },
                      { id: "elim-2", lote: "Dúvidas gerais de Eventos (38 registros)", venc: "15/10/2026", termo: "TERMO-ELIM-2026-015" },
                    ].map((row) => {
                      const approved = a5EliminationApproved.includes(row.id);
                      return (
                        <tr key={row.id}>
                          <td><b>{row.lote}</b></td>
                          <td>{row.venc}</td>
                          <td className="protocol-number">{row.termo}</td>
                          <td>
                            <span className={`int-badge ${approved ? "green" : ""}`}>
                              {approved ? "Eliminação autorizada" : "Aguardando autorização de eliminação"}
                            </span>
                          </td>
                          <td>
                            <button
                              type="button"
                              className="button secondary compact"
                              disabled={approved}
                              onClick={() => setA5EliminationApproved((prev) => [...prev, row.id])}
                            >
                              {approved ? "Autorizado" : "Autorizar eliminação"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </section>
          </div>
        )}

        {a5Tab === "legais" && (
          <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="int-toolbar">
              <h3 style={{ margin: 0 }}>Regras legais</h3>
              <span className="int-badge">Somente leitura</span>
            </div>
            <div className="int-table-wrap">
              <table className="int-table">
                <thead>
                  <tr>
                    <th>REGRA</th>
                    <th>LEI / NORMATIVO</th>
                    <th>MODO NO CLIENTE</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    ["Retenção mínima de 60 meses para denúncias", "LGPD (Lei 13.709/2018) · RN-40", "Bloqueio estrito abaixo de 60 meses"],
                    ["Prazo máximo de resposta (30 dias + 1 prorrogação)", "Decreto 9.492/2018 · Art. 16", "Validação obrigatória na publicação"],
                    ["Sigilo absoluto de denúncia na trilha e alertas", "Lei 13.608/2018 · RN-27 / RN-44", "Ocultação de protocolo e conteúdo"],
                    ["Comunicação de incidente de dados em 3 dias úteis", "LGPD Art. 48 · RN-46", "Contagem regressiva em G2"],
                    ["Mascaramento de identidade até revelação formal", "RN-35 / Dupla custódia", "Mascaramento automático"],
                  ].map(([regra, lei, modo]) => (
                    <tr key={regra}>
                      <td><b>{regra}</b></td>
                      <td>{lei}</td>
                      <td><span className="int-badge">{modo}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {a5Tab === "desvios" && (
          <section className="int-card" style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div className="int-toolbar">
              <h3 style={{ margin: 0 }}>Desvios ativos</h3>
              <span className="int-badge">Somente leitura</span>
            </div>
            <div className="int-table-wrap">
              <table className="int-table">
                <thead>
                  <tr>
                    <th>JUSTIFICATIVA</th>
                    <th>QUEM PUBLICOU</th>
                    <th>QUANDO</th>
                  </tr>
                </thead>
                <tbody>
                  {[
                    [
                      "SLA reduzido de 30 para 5 dias úteis em Solicitação › 2ª via por exigência regulatória.",
                      "Bruno Tavares",
                      "02/11/2026 14:20",
                    ],
                    [
                      "Prazo de 20 dias úteis para Consulta ao Código de Ética na Empresa 1 Nacional.",
                      "Helena Costa",
                      "28/10/2026 09:15",
                    ],
                    [
                      "Acesso de dupla custódia estendido para 12h durante auditoria extraordinária.",
                      "Bruno Tavares",
                      "21/10/2026 11:05",
                    ],
                  ].map(([just, quem, quando], idx) => (
                    <tr key={idx}>
                      <td>{just}</td>
                      <td><b>{quem}</b></td>
                      <td className="protocol-number">{quando}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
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
