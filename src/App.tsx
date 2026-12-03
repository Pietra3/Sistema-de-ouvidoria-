import { useRef, useState } from "react";
import { InternalSystem } from "./InternalSystem";

type Page =
  | "login"
  | "create-password"
  | "home"
  | "privacy"
  | "internal"
  | "type"
  | "identity"
  | "report"
  | "review"
  | "receipt"
  | "tracking-search"
  | "tracking-waiting"
  | "tracking-analysis"
  | "tracking-answered"
  | "rating"
  | "complaint-intro"
  | "complaint-report"
  | "complaint-receipt"
  | "complaint-tracking-waiting"
  | "complaint-tracking-analysis"
  | "complaint-tracking-concluded";

const ALLOWED_ATTACHMENT_EXTS = ["pdf", "jpg", "jpeg", "png", "avi", "mp3", "mp4", "ogg"];
const MAX_ATTACHMENT_COUNT = 10;
const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;

function isValidCpf(raw: string): boolean {
  const digits = raw.replace(/\D/g, "");
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;
  let sum = 0;
  for (let i = 0; i < 9; i++) sum += Number(digits[i]) * (10 - i);
  let check1 = (sum * 10) % 11;
  if (check1 === 10) check1 = 0;
  if (check1 !== Number(digits[9])) return false;
  sum = 0;
  for (let i = 0; i < 10; i++) sum += Number(digits[i]) * (11 - i);
  let check2 = (sum * 10) % 11;
  if (check2 === 10) check2 = 0;
  return check2 === Number(digits[10]);
}

function validateAttachmentFiles(fileList: FileList | null): { count: number; names: string[]; error: string | null } {
  if (!fileList || fileList.length === 0) return { count: 0, names: [], error: null };
  const files = Array.from(fileList);
  if (files.length > MAX_ATTACHMENT_COUNT) {
    return {
      count: 0,
      names: [],
      error: `Limite excedido: máximo de ${MAX_ATTACHMENT_COUNT} arquivos por envio (RN-04).`,
    };
  }
  for (const file of files) {
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    if (!ALLOWED_ATTACHMENT_EXTS.includes(ext)) {
      return {
        count: 0,
        names: [],
        error: `Formato não permitido (${file.name}). Aceitos: PDF, JPG, JPEG, PNG, AVI, MP3, MP4 e OGG.`,
      };
    }
    if (file.size > MAX_ATTACHMENT_BYTES) {
      return {
        count: 0,
        names: [],
        error: `O arquivo "${file.name}" ultrapassa o limite de 10 MB (RN-04).`,
      };
    }
  }
  return { count: files.length, names: files.map((f) => f.name), error: null };
}

type ManifestationDraft = {
  kind: string;
  subject: string;
  unit: string;
  previousProtocol: string;
  name: string;
  cpf: string;
  email: string;
  phone: string;
  uf: string;
  publicType: string;
  gender: string;
  lgpdConsent: boolean;
  attachments: string[];
};

const steps = ["Tipo de manifestação", "Identificação", "Relato e anexos", "Revisão e envio"];

function Accessibility({
  scale,
  setScale,
  contrast,
  setContrast,
  go,
  onOpenInternal,
}: {
  scale: number;
  setScale: (value: number) => void;
  contrast: boolean;
  setContrast: (value: boolean) => void;
  go: (page: Page) => void;
  onOpenInternal: (role: "operador" | "admin") => void;
}) {
  const [activeFont, setActiveFont] = useState<"plus" | "minus" | "normal" | null>(null);
  const [devOpen, setDevOpen] = useState(false);
  return (
    <div className="accessibility">
      <div className="wide accessibility-inner">
        <strong>Acessibilidade</strong>
        <button
          className={scale > 1 || activeFont === "plus" ? "active" : ""}
          aria-pressed={scale > 1 || activeFont === "plus"}
          onClick={() => {
            const next = Math.min(1.2, Math.round((scale + 0.1) * 10) / 10);
            setScale(next);
            setActiveFont(next > 1 ? "plus" : next < 1 ? "minus" : "normal");
          }}
        >
          A+
        </button>
        <button
          className={scale < 1 || activeFont === "minus" ? "active" : ""}
          aria-pressed={scale < 1 || activeFont === "minus"}
          onClick={() => {
            const next = Math.max(0.9, Math.round((scale - 0.1) * 10) / 10);
            setScale(next);
            setActiveFont(next < 1 ? "minus" : next > 1 ? "plus" : "normal");
          }}
        >
          A−
        </button>
        <button
          className={activeFont === "normal" && scale === 1 ? "active" : ""}
          aria-pressed={activeFont === "normal" && scale === 1}
          onClick={() => {
            setScale(1);
            setActiveFont((prev) => (prev === "normal" ? null : "normal"));
          }}
        >
          A
        </button>
        <button
          className={contrast ? "active" : ""}
          aria-pressed={contrast}
          onClick={() => setContrast(!contrast)}
        >
          Alto contraste
        </button>
        <span>· Pensado para WCAG 2.1 AA</span>
        <a href="#libras">Libras (VLibras, abre em nova aba)</a>
        <div className="dev-menu-wrap">
          <button
            type="button"
            className="dev-dots-btn"
            title="Opções do desenvolvedor"
            aria-label="Opções do desenvolvedor"
            aria-expanded={devOpen}
            onClick={() => setDevOpen((prev) => !prev)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
              <circle cx="12" cy="5" r="2" />
              <circle cx="12" cy="12" r="2" />
              <circle cx="12" cy="19" r="2" />
            </svg>
          </button>
          {devOpen && (
            <div className="dev-dropdown">
              <button
                type="button"
                onClick={() => {
                  setDevOpen(false);
                  onOpenInternal("operador");
                }}
              >
                Acessar painel interno
              </button>
              <button
                type="button"
                onClick={() => {
                  setDevOpen(false);
                  onOpenInternal("admin");
                }}
              >
                Painel do administrador
              </button>
              <button
                type="button"
                onClick={() => {
                  setDevOpen(false);
                  go("home");
                }}
              >
                Portal público
              </button>
              <button
                type="button"
                onClick={() => {
                  setDevOpen(false);
                  go("login");
                }}
              >
                Tela de login
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function Header({ go, complaint = false }: { go: (page: Page) => void; complaint?: boolean }) {
  return (
    <header className={`site-header ${complaint ? "complaint-header" : ""}`}>
      <div className="wide header-inner">
        <button className="brand" onClick={() => go("home")}>
          <span>icone da empresa</span>
          <b>{complaint ? "Canal de Denúncias" : "Ouvidoria"}</b>
        </button>
        <nav>
          <button onClick={() => go("home")}>Início</button>
          <button onClick={() => go(complaint ? "complaint-tracking-waiting" : "tracking-search")}>
            Acompanhar protocolo
          </button>
        </nav>
      </div>
    </header>
  );
}

function Footer({ go, login = false }: { go: (page: Page) => void; login?: boolean }) {
  return (
    <footer className={login ? "login-footer" : ""}>
      <div className="wide footer-inner">
        <strong>icone da empresa</strong>
        <div className="footer-links">
          <span>Ouvidoria Nacional</span>
          <span>
            Central de Relacionamento: <a href="tel:08005700800">0800 570 0800</a>
          </span>
          <a onClick={() => go("privacy")}>Política de privacidade (LGPD)</a>
        </div>
      </div>
    </footer>
  );
}

function Login({
  go,
  onOpenInternal,
}: {
  go: (page: Page) => void;
  onOpenInternal: (role: "operador" | "admin") => void;
}) {
  const [show, setShow] = useState(false);
  const [step, setStep] = useState<"credentials" | "mfa">("credentials");
  const [email, setEmail] = useState("fernanda@consultoriarocha.com.br");
  const [password, setPassword] = useState("");
  const [attemptsLeft, setAttemptsLeft] = useState(5);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [mfaCode, setMfaCode] = useState("482913");
  const [mfaError, setMfaError] = useState<string | null>(null);

  const handlePasswordLogin = () => {
    if (attemptsLeft <= 0) {
      setLoginError("Conta bloqueada por 30 minutos devido a tentativas incorretas (RN-28).");
      return;
    }
    if (!email.trim() || password.trim().length < 6) {
      const next = Math.max(0, attemptsLeft - 1);
      setAttemptsLeft(next);
      setLoginError(
        next === 0
          ? "Conta bloqueada por 30 minutos após 5 tentativas inválidas."
          : `Credenciais inválidas. Restam ${next} de 5 tentativas antes do bloqueio por 30 minutos.`,
      );
      return;
    }
    setLoginError(null);
    setStep("mfa");
  };

  const handleConfirmMfa = () => {
    if (!/^\d{6}$/.test(mfaCode.trim())) {
      setMfaError("Informe o código de 6 dígitos do aplicativo autenticador.");
      return;
    }
    setMfaError(null);
    onOpenInternal("operador");
  };

  return (
    <main className="login-main">
      {step === "credentials" ? (
        <section className="login-card">
          <div className="login-header">
            <strong className="login-brand">icone da empresa</strong>
            <h1>Entrar</h1>
            <p>Acesso interno à Ouvidoria e ao Canal de Denúncias.</p>
          </div>
          <label>
            E-mail
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </label>
          <div className="login-password-group">
            <div className="login-password-head">
              <strong>Senha</strong>
              <a className="forgot-link" onClick={() => go("create-password")}>
                Recebi um convite / Esqueci minha senha
              </a>
            </div>
            <div className="login-password-field">
              <input
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Digite sua senha"
              />
              <button
                type="button"
                className="login-show-btn"
                onClick={() => setShow(!show)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                {show ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </div>
          {loginError && (
            <p style={{ color: "#b42318", fontSize: "13px", fontWeight: 600, margin: 0 }}>
              {loginError}
            </p>
          )}
          <label className="login-remember">
            <input type="checkbox" />
            <span>Manter conectado neste dispositivo</span>
          </label>
          <button
            type="button"
            className="button primary full login-submit"
            disabled={attemptsLeft <= 0}
            onClick={handlePasswordLogin}
          >
            Entrar
          </button>
        </section>
      ) : (
        <section className="login-card">
          <div className="login-header">
            <strong className="login-brand">icone da empresa</strong>
            <h1>Confirme que é você</h1>
            <p>Digite o código de 6 dígitos do aplicativo autenticador (MFA).</p>
          </div>
          <label>
            Código de verificação
            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={mfaCode}
              onChange={(e) => setMfaCode(e.target.value.replace(/\D/g, ""))}
              placeholder="000000"
            />
          </label>
          {mfaError && (
            <p style={{ color: "#b42318", fontSize: "13px", fontWeight: 600, margin: 0 }}>
              {mfaError}
            </p>
          )}
          <button
            type="button"
            className="button primary full login-submit"
            onClick={handleConfirmMfa}
          >
            Confirmar e acessar painel
          </button>
          <p className="password-hint" style={{ margin: 0 }}>
            MFA obrigatório para perfis internos (RN-28). Sessão expira após 30 minutos de
            inatividade.
          </p>
          <a className="forgot-link back-to-login" onClick={() => setStep("credentials")}>
            ← Voltar
          </a>
        </section>
      )}
    </main>
  );
}

function CreatePassword({ go }: { go: (page: Page) => void }) {
  const [showNew, setShowNew] = useState(false);
  const [showRepeat, setShowRepeat] = useState(false);
  const [newPass, setNewPass] = useState("Senhaboa2026!");
  const [repeatPass, setRepeatPass] = useState("Senhaboa2026!");
  const [passError, setPassError] = useState<string | null>(null);

  const handleSubmit = () => {
    if (newPass.length < 12) {
      setPassError("A senha deve ter no mínimo 12 caracteres (política da A5).");
      return;
    }
    if (newPass !== repeatPass) {
      setPassError("As senhas digitadas não conferem.");
      return;
    }
    setPassError(null);
    go("login");
  };

  return (
    <>
      <div className="login-nav">
        <div className="wide login-nav-inner">
          <strong>icone da empresa</strong>
          <div>
            Ouvidoria Nacional　 Central de Relacionamento: <a>0000 570 0000</a>　{" "}
            <a onClick={() => go("privacy")}>Política de privacidade (LGPD)</a>
          </div>
        </div>
      </div>
      <main className="login-main">
        <section className="login-card create-password-card">
          <div className="login-header">
            <h1>Crie sua senha</h1>
            <p>
              Convite para <b>juliana.prado@go.empresa1.com.br</b> · válido até 10/11/2026 às 16:40
              (2 horas a partir do envio).
            </p>
          </div>
          <div className="login-password-group">
            <div className="login-password-head">
              <strong>Nova senha</strong>
            </div>
            <div className="login-password-field">
              <input
                type={showNew ? "text" : "password"}
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                placeholder="Digite a nova senha"
              />
              <button
                type="button"
                className="login-show-btn"
                onClick={() => setShowNew(!showNew)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                {showNew ? "Ocultar" : "Mostrar"}
              </button>
            </div>
            <small className="password-hint">Mínimo de 12 caracteres (política da A5)</small>
          </div>
          <div className="login-password-group">
            <div className="login-password-head">
              <strong>Repita a senha</strong>
            </div>
            <div className="login-password-field">
              <input
                type={showRepeat ? "text" : "password"}
                value={repeatPass}
                onChange={(e) => setRepeatPass(e.target.value)}
                placeholder="Repita a nova senha"
              />
              <button
                type="button"
                className="login-show-btn"
                onClick={() => setShowRepeat(!showRepeat)}
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                  <circle cx="12" cy="12" r="3" />
                </svg>
                {showRepeat ? "Ocultar" : "Mostrar"}
              </button>
            </div>
          </div>
          {passError && (
            <p style={{ color: "#b42318", fontSize: "13px", fontWeight: 600, margin: 0 }}>
              {passError}
            </p>
          )}
          <button type="button" className="button primary full login-submit" onClick={handleSubmit}>
            Criar senha e entrar
          </button>
          <div className="complaint-notice create-password-notice">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: "2px" }}>
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>
              Convite vencido mostra “convite expirado” e pede ao Administrador (ou ao operador, no
              caso de temporário) que reenvie. O reenvio gera um token novo.
            </span>
          </div>
          <a className="forgot-link back-to-login" onClick={() => go("login")}>
            ← Voltar para o login
          </a>
        </section>
      </main>
    </>
  );
}

function Home({ go }: { go: (page: Page) => void }) {
  const [showKey, setShowKey] = useState(false);
  const [protocol, setProtocol] = useState("");
  const [accessKey, setAccessKey] = useState("");
  const [followError, setFollowError] = useState<string | null>(null);

  const handleTrack = () => {
    if (!protocol.trim() || !accessKey.trim()) {
      setFollowError("Informe o número do protocolo e a chave de acesso para consultar.");
      return;
    }
    setFollowError(null);
    go("tracking-waiting");
  };

  return (
    <>
      <section className="home-hero">
        <img src="/assets/home-hero.svg" alt="" />
        <div className="wide hero-content">
          <p className="eyebrow">Ouvidoria da Empresa 1</p>
          <h1>Olá! Como podemos ajudar?</h1>
          <p>
            Estamos ao seu lado para ouvir você. Escolha o canal que combina com o seu caso e conte
            o que aconteceu com as suas palavras.
          </p>
        </div>
      </section>
      <main className="wide home-content">
        <section id="canais" className="channels-section">
          <h2>Canais de Escuta e Acompanhamento</h2>
          <p>
            Escolha o canal adequado para enviar sua manifestação ou acompanhe o andamento de um
            protocolo já registrado.
          </p>
          <div className="channel-grid">
            <article className="channel-card">
              <h2>Fale com a Ouvidoria</h2>
              <p>
                Para conversar sobre um atendimento, curso, consultoria, evento ou serviço do
                Empresa 1.
              </p>
              <div className="tags">
                {[
                  "Elogio",
                  "Reclamação",
                  "Solicitação",
                  "Sugestão",
                  "Consulta ao Código de Ética",
                ].map((tag) => (
                  <span key={tag}>{tag}</span>
                ))}
              </div>
              <p className="small">
                Damos uma resposta conclusiva em até 30 dias. Você pode se identificar ou enviar de
                forma anônima.
              </p>
              <button className="button primary" onClick={() => go("type")}>
                Registrar manifestação
                <img className="button-icon" src="/assets/arrow-white.svg" alt="" />
              </button>
            </article>
            <article className="channel-card danger">
              <h2>Canal de Denúncias</h2>
              <p>
                Para relatar fraude, corrupção, assédio, conflito de interesse ou outra violação do
                Código de Ética.
              </p>
              <ul className="check-list">
                <li>
                  <img src="/assets/check-red.svg" alt="" />
                  <span>Você decide se quer se identificar ou ficar anônimo.</span>
                </li>
                <li>
                  <img src="/assets/check-red.svg" alt="" />
                  <span>Não registramos IP, navegador nem localização.</span>
                </li>
                <li>
                  <img src="/assets/check-red.svg" alt="" />
                  <span>Só a Comissão de Ética tem acesso ao relato.</span>
                </li>
              </ul>
              <button className="button red" onClick={() => go("complaint-intro")}>
                Fazer uma denúncia
                <img className="button-icon" src="/assets/arrow-white.svg" alt="" />
              </button>
            </article>
          </div>
        </section>
        <section>
          <h2>Como funciona</h2>
          <div className="how-grid">
            {[
              ["1", "Conte o que aconteceu", "Escreva do seu jeito. Se quiser, anexe arquivos."],
              [
                "2",
                "Guarde seu protocolo",
                "No comprovante você recebe um número e uma chave de acesso.",
              ],
              ["3", "Acompanhe a resposta", "Consulte quando quiser. Respondemos em até 30 dias."],
            ].map(([n, title, text]) => (
              <div className="how" key={n}>
                <b>{n}</b>
                <p>
                  <strong>{title}</strong>
                  <br />
                  {text}
                </p>
              </div>
            ))}
          </div>
        </section>
        <section className="follow-card">
          <div className="follow-header">
            <h2>Acompanhar meu protocolo</h2>
            <p>Use o número do protocolo e a chave de acesso que você recebeu no comprovante.</p>
          </div>
          <div className="follow-fields">
            <label>
              Número do protocolo
              <input
                placeholder="2026-000000"
                value={protocol}
                onChange={(e) => setProtocol(e.target.value)}
              />
            </label>
            <label>
              Chave de acesso
              <div className="follow-key-field">
                <input
                  type={showKey ? "text" : "password"}
                  placeholder="XXXX-XXXX-XXXX-XXXX"
                  value={accessKey}
                  onChange={(e) => setAccessKey(e.target.value)}
                />
                <button
                  type="button"
                  className="follow-key-toggle"
                  onClick={() => setShowKey(!showKey)}
                >
                  {showKey ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </label>
            <button type="button" className="button primary follow-submit" onClick={handleTrack}>
              Consultar
            </button>
          </div>
          {followError && (
            <p style={{ color: "#b42318", fontSize: "13px", fontWeight: 600, marginTop: "8px" }}>
              {followError}
            </p>
          )}
        </section>
        <section>
          <h2>Não sabe qual escolher?</h2>
          <p>Sem problema. Veja qual caminho serve melhor para o seu caso.</p>
          <div className="choice-grid">
            <div>
              <strong>Use a Ouvidoria se você quer...</strong>
              <p>
                · reclamar de um atendimento, curso ou cobrança;
                <br />· elogiar uma pessoa ou um serviço;
                <br />· pedir algo ou dar uma sugestão.
              </p>
            </div>
            <div>
              <strong>Use o Canal de Denúncias se você viu...</strong>
              <p>
                · fraude ou corrupção;
                <br />· assédio ou conflito de interesse;
                <br />· qualquer outra violação do Código de Ética.
              </p>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}

function FormHero({
  title,
  step,
  className = "",
}: {
  title: string;
  step: number;
  className?: string;
}) {
  return (
    <>
      <section className={`form-hero ${className}`}>
        <div className="form-width">
          <p className="eyebrow">Ouvidoria · Registrar manifestação</p>
          <h1>{title}</h1>
          <p>Etapa {step} de 4 · Canal “Portal”, data e hora gravados automaticamente</p>
        </div>
      </section>
      <div className="form-width">
        <div className="steps">
          {steps.map((item, i) => (
            <div className={i + 1 <= step ? "done" : ""} key={item}>
              <span></span>
              <p>
                {i + 1}. {item}
                {i + 1 < step ? " ✓" : ""}
              </p>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function FormActions({
  back,
  next,
  nextLabel = "Avançar",
}: {
  back: () => void;
  next: () => void;
  nextLabel?: string;
}) {
  return (
    <div className="form-actions">
      <button className="button secondary" onClick={back}>
        Voltar
      </button>
      <button className="button primary" onClick={next}>
        {nextLabel}
      </button>
    </div>
  );
}

function TypeStep({
  go,
  draft,
  setDraft,
}: {
  go: (page: Page) => void;
  draft: ManifestationDraft;
  setDraft: React.Dispatch<React.SetStateAction<ManifestationDraft>>;
}) {
  const [error, setError] = useState<string | null>(null);
  const options = [
    ["Elogio", "Reconhecer um bom atendimento"],
    ["Reclamação", "Algo não saiu como esperado"],
    ["Solicitação", "Pedir uma providência"],
    ["Sugestão", "Propor uma melhoria"],
    ["Consulta ao Código de Ética", "Tirar dúvida sobre conduta"],
  ];

  const handleNext = () => {
    if (!draft.subject || !draft.unit) {
      setError("Selecione o assunto e a unidade da Empresa 1 antes de avançar.");
      return;
    }
    setError(null);
    go("identity");
  };

  return (
    <>
      <FormHero title="Tipo e assunto" step={1} />
      <main className="form-width">
        <section className="form-card">
          <h2>O que você quer registrar?</h2>
          <div className="radio-list">
            {options.map(([title, text]) => (
              <label key={title} className={draft.kind === title ? "selected" : ""}>
                <input
                  type="radio"
                  name="kind"
                  checked={draft.kind === title}
                  onChange={() => setDraft((prev) => ({ ...prev, kind: title }))}
                />
                <span>
                  <strong>{title}</strong>
                  <small>{text}</small>
                </span>
              </label>
            ))}
          </div>
          <div className="two-cols">
            <label>
              Assunto <small>(obrigatório)</small>
              <select
                value={draft.subject}
                onChange={(e) => setDraft((prev) => ({ ...prev, subject: e.target.value }))}
              >
                <option value="" disabled>
                  Escolha um assunto
                </option>
                <option>Cursos e capacitações</option>
                <option>Consultoria</option>
                <option>Eventos e feiras</option>
                <option>Atendimento</option>
                <option>Financeiro e cobranças</option>
                <option>Outros</option>
              </select>
            </label>
            <label>
              Unidade da Empresa 1 <small>(obrigatório)</small>
              <select
                value={draft.unit}
                onChange={(e) => setDraft((prev) => ({ ...prev, unit: e.target.value }))}
              >
                <option value="" disabled>
                  Escolha a unidade
                </option>
                <option>Empresa 1 Nacional</option>
                <option>Empresa 1/GO</option>
                <option>Empresa 1/BA</option>
                <option>Empresa 1/SP</option>
                <option>Não sei</option>
              </select>
            </label>
          </div>
          <label>
            Protocolo anterior <small>(opcional)</small>
            <p>
              Se o assunto já foi tratado, informe o protocolo e as duas manifestações ficam
              ligadas. Manifestação encerrada não é reaberta.
            </p>
            <input
              placeholder="2026-000000"
              value={draft.previousProtocol}
              onChange={(e) => setDraft((prev) => ({ ...prev, previousProtocol: e.target.value }))}
            />
          </label>
          {error && (
            <p style={{ color: "#b42318", fontSize: "13px", fontWeight: 600, margin: 0 }}>{error}</p>
          )}
          <div className="info">
            <img src="/assets/info.svg" alt="" />
            <span>
              É uma denúncia de fraude, assédio ou corrupção?{" "}
              <a onClick={() => go("complaint-intro")}>
                <b>Use o Canal de Denúncias.</b>
              </a>
            </span>
          </div>
        </section>
        <FormActions back={() => go("home")} next={handleNext} />
      </main>
    </>
  );
}

function IdentityStep({
  go,
  anonymous,
  setAnonymous,
  draft,
  setDraft,
}: {
  go: (page: Page) => void;
  anonymous: boolean;
  setAnonymous: (v: boolean) => void;
  draft: ManifestationDraft;
  setDraft: React.Dispatch<React.SetStateAction<ManifestationDraft>>;
}) {
  const [error, setError] = useState<string | null>(null);

  const handleNext = () => {
    if (!anonymous) {
      if (!draft.name.trim() || !draft.email.trim() || !draft.phone.trim() || !draft.uf || !draft.publicType) {
        setError("Preencha todos os campos obrigatórios de identificação (RN-03).");
        return;
      }
      if (!isValidCpf(draft.cpf)) {
        setError("Informe um CPF válido (11 dígitos com verificador correto, RN-03).");
        return;
      }
      if (!draft.lgpdConsent) {
        setError("Confirme a autorização de contato conforme a LGPD para continuar.");
        return;
      }
    }
    setError(null);
    go("report");
  };

  return (
    <>
      <FormHero title="Identificação" step={2} className="identity-form-hero" />
      <main className="form-width">
        <section className="form-card identity-card">
          <div>
            <h2>Como você quer se manifestar?</h2>
            <p className="choice-subtitle">
              Selecione uma das opções abaixo para definir o nível de identificação do seu relato.
            </p>
          </div>
          <div className="identity-options">
            <button
              type="button"
              className={!anonymous ? "selected identified-option" : "identified-option"}
              onClick={() => {
                setError(null);
                setAnonymous(false);
              }}
            >
              <div className="option-card-top">
                <div className="option-title-group">
                  <div className="option-icon-badge">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 20c0-3.866 3.134-7 7-7s7 3.134 7 7" />
                      <line x1="5" y1="20" x2="19" y2="20" />
                    </svg>
                  </div>
                  <strong>Quero me identificar</strong>
                </div>
                <div className="option-radio-indicator">
                  {!anonymous && <img src="/assets/check-white.svg" alt="" />}
                </div>
              </div>
              <span>Recebo respostas por e-mail e acompanho pelo protocolo</span>
            </button>
            <button
              type="button"
              className={anonymous ? "selected" : ""}
              onClick={() => {
                setError(null);
                setAnonymous(true);
              }}
            >
              <div className="option-card-top">
                <div className="option-title-group">
                  <div className="option-icon-badge">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </div>
                  <strong>Enviar anônimo</strong>
                </div>
                <div className="option-radio-indicator">
                  {anonymous && <img src="/assets/check-white.svg" alt="" />}
                </div>
              </div>
              <span>Acompanho só pelo protocolo e pela chave de acesso</span>
            </button>
          </div>
          {anonymous ? (
            <p>
              Você escolheu enviar de forma anônima. Não pedimos nome, CPF, e-mail nem telefone
              (RN-03). Guarde bem o protocolo e a chave de acesso no final.
            </p>
          ) : (
            <div className="fields-grid">
              <label>
                Nome completo <small>(obrigatório)</small>
                <input
                  value={draft.name}
                  onChange={(e) => setDraft((prev) => ({ ...prev, name: e.target.value }))}
                />
              </label>
              <label>
                CPF <small>(obrigatório)</small>
                <input
                  placeholder="000.000.000-00"
                  value={draft.cpf}
                  onChange={(e) => setDraft((prev) => ({ ...prev, cpf: e.target.value }))}
                />
              </label>
              <label>
                E-mail <small>(obrigatório)</small>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft((prev) => ({ ...prev, email: e.target.value }))}
                />
              </label>
              <label>
                Telefone <small>(obrigatório)</small>
                <input
                  placeholder="(00) 00000-0000"
                  value={draft.phone}
                  onChange={(e) => setDraft((prev) => ({ ...prev, phone: e.target.value }))}
                />
              </label>
              <label>
                UF <small>(obrigatório)</small>
                <select
                  value={draft.uf}
                  onChange={(e) => setDraft((prev) => ({ ...prev, uf: e.target.value }))}
                >
                  <option value="">Escolha</option>
                  <option>GO</option>
                  <option>BA</option>
                  <option>DF</option>
                  <option>MG</option>
                  <option>SP</option>
                </select>
              </label>
              <label>
                Você é <small>(obrigatório)</small>
                <select
                  value={draft.publicType}
                  onChange={(e) => setDraft((prev) => ({ ...prev, publicType: e.target.value }))}
                >
                  <option value="">Escolha</option>
                  <option>Cliente</option>
                  <option>Cidadão</option>
                  <option>Colaborador</option>
                  <option>Fornecedor</option>
                  <option>Parceiro</option>
                </select>
              </label>
              <label>
                Gênero <small>(opcional)</small>
                <select
                  value={draft.gender}
                  onChange={(e) => setDraft((prev) => ({ ...prev, gender: e.target.value }))}
                >
                  <option>Prefiro não informar</option>
                  <option>Feminino</option>
                  <option>Masculino</option>
                  <option>Outro</option>
                </select>
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={draft.lgpdConsent}
                  onChange={(e) => setDraft((prev) => ({ ...prev, lgpdConsent: e.target.checked }))}
                />{" "}
                Autorizo a Empresa 1 a entrar em contato comigo sobre esta manifestação e a usar meus
                dados conforme a LGPD.
              </label>
            </div>
          )}
          {error && (
            <p style={{ color: "#b42318", fontSize: "13px", fontWeight: 600, margin: 0 }}>{error}</p>
          )}
        </section>
        <FormActions back={() => go("type")} next={handleNext} />
      </main>
    </>
  );
}

function ReportStep({
  go,
  report,
  setReport,
  draft,
  setDraft,
}: {
  go: (p: Page) => void;
  report: string;
  setReport: (v: string) => void;
  draft: ManifestationDraft;
  setDraft: React.Dispatch<React.SetStateAction<ManifestationDraft>>;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [reportError, setReportError] = useState<string | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const handleNext = () => {
    if (report.trim().length < 30) {
      setReportError("O relato deve ter no mínimo 30 caracteres para prosseguir (RN-02).");
      return;
    }
    setReportError(null);
    go("review");
  };

  return (
    <>
      <FormHero title="Relato e anexos" step={3} />
      <main className="form-width">
        <section className="form-card">
          <label>
            Conte o que aconteceu <small>(obrigatório)</small>
            <p>
              Escreva do seu jeito. Quanto mais detalhes, melhor podemos ajudar. Mínimo de 30
              caracteres.
            </p>
            <textarea
              value={report}
              onChange={(e) => {
                setReport(e.target.value);
                if (e.target.value.trim().length >= 30) setReportError(null);
              }}
            />
          </label>
          <p style={{ marginTop: "-14px" }}>
            {report.trim().length} caracteres ·{" "}
            {report.trim().length < 30
              ? `faltam ${30 - report.trim().length} para o mínimo`
              : "mínimo atingido"}
          </p>
          {reportError && (
            <p style={{ color: "#b42318", fontSize: "13px", fontWeight: 600, margin: 0 }}>
              {reportError}
            </p>
          )}
          <label>
            Anexos <small>(opcional)</small>
          </label>
          <div className="dropzone">
            <strong>Arraste arquivos até aqui</strong> ou use o botão.
            <button
              type="button"
              className="button secondary"
              onClick={() => fileRef.current?.click()}
            >
              Escolher arquivos
            </button>
            <input
              ref={fileRef}
              hidden
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.avi,.mp3,.mp4,.ogg"
              onChange={(e) => {
                const res = validateAttachmentFiles(e.target.files);
                setFileError(res.error);
                setDraft((prev) => ({ ...prev, attachments: res.names }));
              }}
            />
            <span>
              {draft.attachments.length
                ? `${draft.attachments.length} arquivo(s) selecionado(s): ${draft.attachments.join(", ")}`
                : "Até 10 arquivos de até 10 MB cada. Formatos: PDF, JPG, JPEG, PNG, AVI, MP3, MP4 e OGG."}
            </span>
          </div>
          {fileError && (
            <p style={{ color: "#b42318", fontSize: "13px", fontWeight: 600, margin: 0 }}>
              {fileError}
            </p>
          )}
        </section>
        <FormActions back={() => go("identity")} next={handleNext} />
      </main>
    </>
  );
}

function ReviewStep({
  go,
  report,
  anonymous,
  draft,
}: {
  go: (p: Page) => void;
  report: string;
  anonymous: boolean;
  draft: ManifestationDraft;
}) {
  return (
    <>
      <FormHero title="Revisão e envio" step={4} />
      <main className="form-width">
        <section className="form-card review">
          <h2>Confira antes de enviar</h2>
          <dl>
            <dt>Tipo</dt>
            <dd>{draft.kind}</dd>
            <dt>Assunto</dt>
            <dd>{draft.subject || "—"}</dd>
            <dt>Unidade</dt>
            <dd>{draft.unit || "—"}</dd>
            <dt>Identificação</dt>
            <dd>
              {anonymous
                ? "Anônimo (sem identificação)"
                : `${draft.name} · ${draft.email} · ${draft.phone}`}
            </dd>
            <dt>Contato autorizado</dt>
            <dd>{anonymous ? "Não aplicável" : draft.lgpdConsent ? "Sim" : "Não"}</dd>
            <dt>Anexos</dt>
            <dd>
              {draft.attachments.length
                ? `${draft.attachments.length} arquivo(s) (${draft.attachments.join(", ")})`
                : "Nenhum"}
            </dd>
          </dl>
          <hr />
          <strong>O que você contou</strong>
          <p className="report-preview">{report}</p>
          <div className="info" style={{ flexDirection: "column" }}>
            <span style={{ display: "flex", alignItems: "flex-start", gap: "8px" }}>
              <img src="/assets/info.svg" alt="" />
              <span>
                Você vai receber o número do protocolo e uma chave de acesso.{" "}
                <b>Guarde a chave: ela aparece uma única vez.</b>
              </span>
            </span>
          </div>
        </section>
        <FormActions
          back={() => go("report")}
          next={() => go("receipt")}
          nextLabel="Enviar manifestação"
        />
      </main>
    </>
  );
}

function Receipt({ go }: { go: (p: Page) => void }) {
  const [copied, setCopied] = useState(false);
  const key = "UMA3-LRNE-5VTL-W7YN";
  return (
    <>
      <section className="form-hero receipt-hero">
        <div className="form-width">
          <p className="eyebrow">Ouvidoria · Comprovante</p>
          <h1>Manifestação registrada</h1>
        </div>
      </section>
      <main className="form-width">
        <section className="form-card receipt-card">
          <label>
            Número do protocolo<div className="code-box">2026-513516</div>
          </label>
          <label>
            Chave de acesso<div className="code-box">{key}</div>
          </label>
          <div className="button-row">
            <button
              className="button receipt-action-btn compact"
              onClick={() => {
                navigator.clipboard?.writeText(key);
                setCopied(true);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              {copied ? "Chave copiada" : "Copiar chave"}
            </button>
            <button className="button receipt-action-btn compact" onClick={() => window.print()}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Baixar comprovante
            </button>
          </div>
          <div className="info">
            <img src="/assets/info.svg" alt="" />A chave aparece só agora. Também enviamos o
            comprovante para l•••••@exem.com.
          </div>
          <dl>
            <dt>Registrada em</dt>
            <dd>
              <b>13/11/2026 às 17:53</b>
            </dd>
            <dt>Tipo</dt>
            <dd>
              <b>Reclamação · Cursos e capacitações</b>
            </dd>
            <dt>Prazo de resposta</dt>
            <dd>
              <b>até 13/12/2026 (30 dias)</b>
            </dd>
          </dl>
        </section>
        <div className="form-actions">
          <button className="button secondary" onClick={() => go("home")}>
            Voltar ao início
          </button>
          <button className="button primary" onClick={() => go("tracking-waiting")}>
            Acompanhar protocolo
          </button>
        </div>
      </main>
    </>
  );
}

function Tracking({
  go,
  state,
}: {
  go: (p: Page) => void;
  state: "search" | "waiting" | "analysis" | "answered";
}) {
  const [show, setShow] = useState(false);
  const [lostKeyOpen, setLostKeyOpen] = useState(false);
  const [lostKeySent, setLostKeySent] = useState(false);
  const [replyFiles, setReplyFiles] = useState<string[]>([]);
  const replyFileRef = useRef<HTMLInputElement>(null);
  const searching = state === "search";
  const waiting = state === "waiting";
  const answered = state === "answered";
  return (
    <>
      <section className="tracking-hero">
        <div className="wide">
          <p className="eyebrow">Acompanhar protocolo</p>
          {searching ? (
            <>
              <h1 className="tracking-search-title">Acompanhar protocolo</h1>
              <p>Digite o número do protocolo e a chave de acesso que estão no seu comprovante.</p>
            </>
          ) : (
            <>
              <div>
                <h1>2026-000123</h1>
                <span className={`status ${waiting ? "waiting" : ""} ${answered ? "answered" : ""}`}>
                  {waiting ? "Aguardando você" : answered ? "Respondida" : "●  Em análise"}
                </span>
              </div>
              <p>Reclamação · Cursos e capacitações · Empresa 1/GO</p>
            </>
          )}
        </div>
      </section>
      <main className="wide tracking-grid">
        <aside>
          <section className="side-card">
            <h2>Consultar</h2>
            <label>
              Protocolo
              {searching ? (
                <input key="search-input" placeholder="2026-000000" />
              ) : (
                <input key="filled-input" defaultValue="2026-000123" />
              )}
            </label>
            <small>Exemplo: 2026-000123</small>
            <label>
              Chave de acesso
              <div className="follow-key-field">
                <input type={show ? "text" : "password"} placeholder="XXXX-XXXX-XXXX-XXXX" />
                <button
                  type="button"
                  className="follow-key-toggle"
                  onClick={() => setShow(!show)}
                >
                  {show ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </label>
            <p>
              16 letras e números, como no comprovante. 4 de 5 tentativas restantes. Depois disso, a
              consulta fica bloqueada por 30 minutos.
            </p>
            <button className="button primary full" onClick={() => go("tracking-waiting")}>
              Consultar
            </button>
            <a onClick={() => { setLostKeyOpen((prev) => !prev); setLostKeySent(false); }}>
              Perdi minha chave
            </a>
            {lostKeyOpen && (
              <div
                style={{
                  marginTop: "10px",
                  padding: "12px",
                  borderRadius: "8px",
                  background: "#f8fafc",
                  border: "1px solid #cbd5e1",
                  display: "flex",
                  flexDirection: "column",
                  gap: "8px",
                }}
              >
                <strong style={{ fontSize: "13px" }}>Recuperar chave (somente identificada)</strong>
                <input placeholder="E-mail cadastrado" />
                {lostKeySent ? (
                  <small style={{ color: "#15803d", fontWeight: 600 }}>
                    Nova chave enviada ao e-mail cadastrado; a anterior foi invalidada (RN-31).
                  </small>
                ) : (
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => setLostKeySent(true)}
                  >
                    Enviar nova chave
                  </button>
                )}
              </div>
            )}
          </section>
          {!searching && (
            <>
              <section className="side-card timeline">
                <h2>Andamento</h2>
                {[
                  ["Recebida", "21/10/2026 · 14:32"],
                  ["Em análise", "21/10/2026 · 15:10"],
                  ["Aguardando você", "30/10/2026 · pedido de complemento"],
                  ["Respondida", answered ? "06/11/2026 · 16:05" : "—"],
                ].map(([a, b], i) => (
                  <div
                    className={waiting && i === 2 ? "current" : answered && i === 3 ? "complete" : ""}
                    key={a}
                  >
                    <i style={i === 3 && !answered ? { background: "#fff" } : undefined}></i>
                    <p>
                      <b>{a}</b>
                      <small>{b}</small>
                    </p>
                  </div>
                ))}
              </section>
              <button className="button secondary" onClick={() => go("home")}>
                Sair
              </button>
            </>
          )}
        </aside>
        <div className="tracking-content">
          {searching ? (
            <section className="story how-it-works-card">
              <h2>Como funciona</h2>
              <p>
                Com o protocolo e a chave de acesso você vê em que etapa está a sua manifestação, lê
                a resposta da Ouvidoria e envia informações quando a gente pedir.
              </p>
              <p style={{ marginTop: "12px" }}>
                A chave aparece uma única vez, no comprovante. Se você a perdeu, use “Perdi minha
                chave”.
              </p>
            </section>
          ) : answered ? (
            <>
              <div className="info answered-notice">
                <img src="/assets/info.svg" alt="" />
                Recebemos o seu complemento e a Ouvidoria já respondeu a sua manifestação.
              </div>
              <section className="story answer-card">
                <h2>Resposta da Ouvidoria</h2>
                <p>
                  Olá, Carla. A Unidade de Capacitação da Empresa 1/GO confirmou que sua vaga na turma
                  Empretec de 18 a 23/11 foi garantida. O valor não será cobrado de novo e a
                  confirmação foi enviada para o seu e-mail. Pedimos desculpas pela demora no
                  retorno da Central.
                </p>
                <small>Ana Paula Ribeiro · Ouvidoria Empresa 1/GO · 06/11/2026</small>
              </section>
              <section className="story answer-card">
                <h2>Como foi o nosso atendimento?</h2>
                <p>
                  Leva 1 minuto. Uma resposta por protocolo. Também aparece aqui para quem não tem
                  e-mail.
                </p>
                <button className="button primary" onClick={() => go("rating")}>
                  Avaliar atendimento
                </button>
              </section>
              <div className="info answered-notice">
                <img src="/assets/info.svg" alt="" />
                <span>
                  Esta manifestação está encerrada e não pode ser reaberta. Se o problema continuar,{" "}
                  <a onClick={() => go("type")}>abra uma nova manifestação (abre em nova aba)</a>{" "}
                  informando o protocolo <b>2026-000123</b>.
                </span>
              </div>
            </>
          ) : waiting ? (
            <section className="reply-card">
              <div className="reply-title">
                <h2>Aguardando você</h2>
                <span>Responda até 10/11/2026</span>
              </div>
              <p className="request">
                <b>A Ouvidoria pediu:</b> “Carla, para localizar sua inscrição, envie o número do
                pedido que aparece no e-mail de confirmação do pagamento e o nome do titular do
                boleto.”
              </p>
              <label>
                Sua resposta
                <textarea defaultValue="O número do pedido é 2026-GO-118743. O boleto está no nome da minha empresa, Mendes Doces Finos ME." />
              </label>
              <div className="reply-actions">
                <input
                  ref={replyFileRef}
                  hidden
                  type="file"
                  multiple
                  accept=".pdf,.jpg,.jpeg,.png,.avi,.mp3,.mp4,.ogg"
                  onChange={(e) => {
                    const res = validateAttachmentFiles(e.target.files);
                    setReplyFiles(res.names);
                  }}
                />
                <a onClick={() => replyFileRef.current?.click()}>
                  <img src="/assets/paperclip.svg" alt="" />
                  {replyFiles.length ? `${replyFiles.length} anexo(s)` : "Anexar arquivo"}
                </a>
                <button className="button primary" onClick={() => go("tracking-analysis")}>
                  Enviar complemento
                </button>
              </div>
            </section>
          ) : (
            <section className="reply-card">
              <h2>Complemento enviado</h2>
              <p>
                Obrigado, Carla! Recebemos as informações e vamos retomar a análise. Avisaremos por
                e-mail quando houver resposta.
              </p>
              <p>Demonstração: nada foi enviado a nenhum sistema.</p>
            </section>
          )}
          {!answered && (
            <section className="story">
              <h2>Seu relato</h2>
              <p>
                Fiz a inscrição no curso presencial Empretec de Goiânia no dia 02/10, paguei o
                boleto no mesmo dia e até agora não recebi a confirmação da vaga...
              </p>
            </section>
          )}
          {state === "analysis" && (
            <p>
              Exemplo da mesma tela depois da resposta final:{" "}
              <a onClick={() => go("tracking-answered")}>ver protocolo respondido</a>.
            </p>
          )}
        </div>
      </main>
    </>
  );
}

function Rating({ go }: { go: (p: Page) => void }) {
  const [score, setScore] = useState(9);
  const [resolved, setResolved] = useState<"Sim" | "Em parte" | "Não">("Sim");
  const [comment, setComment] = useState(
    "A resposta foi clara e a vaga foi confirmada. Só achei que demorou para a Central dar retorno.",
  );
  const [sent, setSent] = useState(false);

  return (
    <>
      <section className="rating-hero">
        <div className="form-width">
          <span className="rating-eyebrow">Pesquisa de satisfação</span>
          <h1>
            Como foi o atendimento do
            <br />
            protocolo <span className="protocol-number">2026-000123</span>?
          </h1>
        </div>
      </section>
      <main className="form-width rating-main">
        <section className="form-card rating-card">
          {sent ? (
            <div className="rating-success" role="status">
              <h2>Avaliação enviada</h2>
              <p>Obrigado por compartilhar sua experiência com a Ouvidoria da Empresa 1.</p>
              <div className="button-row">
                <button className="button primary" onClick={() => go("tracking-answered")}>
                  Voltar ao protocolo
                </button>
                <button className="button secondary" onClick={() => go("home")}>
                  Voltar ao início
                </button>
              </div>
            </div>
          ) : (
            <>
              <fieldset>
                <legend>De 0 a 10, quanto você recomendaria a Ouvidoria da Empresa 1?</legend>
                <div className="score-grid">
                  {Array.from({ length: 11 }, (_, value) => (
                    <button
                      className={score === value ? "selected" : ""}
                      key={value}
                      type="button"
                      onClick={() => setScore(value)}
                      aria-pressed={score === value}
                    >
                      {value}
                    </button>
                  ))}
                </div>
                <div className="score-labels">
                  <span>Nada provável</span>
                  <span>Muito provável</span>
                </div>
              </fieldset>
              <fieldset>
                <legend>Sua demanda foi resolvida?</legend>
                <div className="resolution-grid">
                  {(["Sim", "Em parte", "Não"] as const).map((option) => (
                    <button
                      className={resolved === option ? "selected" : ""}
                      key={option}
                      type="button"
                      onClick={() => setResolved(option)}
                      aria-pressed={resolved === option}
                    >
                      {option}
                      {resolved === option && <img src="/assets/check-white.svg" alt="" />}
                    </button>
                  ))}
                </div>
              </fieldset>
              <label>
                Comentário <small>(opcional)</small>
                <textarea
                  maxLength={500}
                  value={comment}
                  onChange={(event) => setComment(event.target.value)}
                />
              </label>
              <p className="character-count">{comment.length} de 500 caracteres</p>
              <p>
                Uma resposta por protocolo. A avaliação fica ligada à manifestação e aparece nos
                relatórios.
              </p>
            </>
          )}
        </section>
        {!sent && (
          <div className="rating-actions">
            <button className="button primary" onClick={() => setSent(true)}>
              Enviar avaliação
            </button>
          </div>
        )}
      </main>
    </>
  );
}

function ComplaintIntro({
  go,
  anonymousComplaint,
  setAnonymousComplaint,
}: {
  go: (p: Page) => void;
  anonymousComplaint: boolean;
  setAnonymousComplaint: (v: boolean) => void;
}) {
  const assurances = [
    {
      icon: "/assets/complaint-shield.svg",
      title: "Não rastreamos você",
      text: "Esta página não grava IP, navegador, cookies de rastreio nem localização. Os registros de rede mascaram o IP.",
    },
    {
      icon: "/assets/complaint-lock.svg",
      title: "Você escolhe se identificar",
      text: "A denúncia pode ser identificada ou anônima. Mesmo anônimo, você conversa com a Comissão pelo protocolo.",
    },
    {
      icon: "/assets/complaint-paperclip.svg",
      title: "Fotos sem metadados",
      text: "Removemos dados de câmera e localização (EXIF) das fotos antes de guardar.",
    },
    {
      icon: "/assets/complaint-info-red.svg",
      title: "O relato não muda",
      text: "Depois de enviada, a denúncia não pode ser editada nem apagada. Você pode enviar complementos.",
    },
  ];

  return (
    <>
      <section className="complaint-hero">
        <div className="form-width">
          <p className="eyebrow">Canal de denúncias</p>
          <h1>Antes de começar: seu sigilo</h1>
        </div>
      </section>
      <main className="form-width complaint-main">
        <div className="complaint-steps">
          {["Sigilo e anonimato", "Relato e evidências", "Envio"].map((step, index) => (
            <div className={index === 0 ? "active" : ""} key={step}>
              <span />
              <p>
                {index + 1}. {step}
              </p>
            </div>
          ))}
        </div>
        <section className="complaint-card">
          <div className="assurance-grid">
            {assurances.map((item) => (
              <article key={item.title}>
                <h2>
                  <img src={item.icon} alt="" />
                  {item.title}
                </h2>
                <p>{item.text}</p>
              </article>
            ))}
          </div>
          <hr />
          <h2>Como você quer enviar?</h2>
          <p className="choice-subtitle">
            Selecione uma das opções abaixo para definir o nível de identificação do seu relato.
          </p>
          <div className="complaint-options">
            <button
              type="button"
              className={!anonymousComplaint ? "selected" : ""}
              onClick={() => setAnonymousComplaint(false)}
            >
              <div className="option-card-top">
                <div className="option-title-group">
                  <div className="option-icon-badge">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <circle cx="12" cy="8" r="4" />
                      <path d="M5 20c0-3.866 3.134-7 7-7s7 3.134 7 7" />
                      <line x1="5" y1="20" x2="19" y2="20" />
                    </svg>
                  </div>
                  <strong>Identificada</strong>
                </div>
                <div className="option-radio-indicator">
                  {!anonymousComplaint && <img src="/assets/check-white.svg" alt="" />}
                </div>
              </div>
              <span>Você informa seus dados para contato. Sua identidade é protegida pela Comissão.</span>
            </button>
            <button
              type="button"
              className={anonymousComplaint ? "selected anonymous-option" : "anonymous-option"}
              onClick={() => setAnonymousComplaint(true)}
            >
              <div className="option-card-top">
                <div className="option-title-group">
                  <div className="option-icon-badge">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                      <path d="m9 12 2 2 4-4" />
                    </svg>
                  </div>
                  <strong>Anônima</strong>
                </div>
                <div className="option-radio-indicator">
                  {anonymousComplaint && <img src="/assets/check-white.svg" alt="" />}
                </div>
              </div>
              <span>Nenhum dado pessoal; acompanho pela chave</span>
            </button>
          </div>
          <p>
            Como tratamos seus dados:{" "}
            <a onClick={() => go("privacy")}>aviso de privacidade do Canal de Denúncias.</a>
          </p>
        </section>
        <div className="complaint-notice">
          <img src="/assets/info.svg" alt="" />
          <span>
            Sua questão é sobre um atendimento, curso ou cobrança?{" "}
            <a onClick={() => go("type")}>Registre na Ouvidoria (abre em nova aba).</a>
          </span>
        </div>
        <div className="form-actions">
          <button className="button complaint-secondary" onClick={() => go("home")}>
            Voltar ao início
          </button>
          <button className="button red" onClick={() => go("complaint-report")}>
            Entendi, continuar
          </button>
        </div>
      </main>
    </>
  );
}

function ComplaintReport({
  go,
  anonymousComplaint,
}: {
  go: (p: Page) => void;
  anonymousComplaint: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [files, setFiles] = useState<string[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [retaliation, setRetaliation] = useState(false);
  const [retaliationProtocol, setRetaliationProtocol] = useState("");
  const [reportError, setReportError] = useState<string | null>(null);
  const [people, setPeople] = useState([
    { name: "Marcos A. Ferreira", role: "Gerência ou coordenação", unit: "Empresa 1/BA" },
    { name: "", role: "Não sei", unit: "Não sei" },
  ]);
  const [complaintText, setComplaintText] = useState(
    "Desde agosto, as cotações para eventos da Empresa 1/BA chegam sempre com as mesmas três empresas e a Alfa Eventos vence todas. Vi mensagens em que o coordenador pede à Alfa para mandar as outras duas propostas com valores maiores. O contrato de setembro foi assinado antes do fim do prazo de cotação.",
  );

  const updatePerson = (index: number, field: "name" | "role" | "unit", value: string) => {
    setPeople((prev) =>
      prev.map((person, i) => (i === index ? { ...person, [field]: value } : person)),
    );
  };

  const handleSubmitComplaint = () => {
    if (complaintText.trim().length < 30) {
      setReportError("O relato da denúncia deve ter no mínimo 30 caracteres.");
      return;
    }
    if (retaliation && !retaliationProtocol.trim()) {
      setReportError("Informe o protocolo da denúncia original (RN-38).");
      return;
    }
    setReportError(null);
    go("complaint-receipt");
  };

  return (
    <>
      <section className="complaint-hero">
        <div className="form-width">
          <p className="eyebrow">Canal de denúncias</p>
          <h1>Relato da denúncia</h1>
        </div>
      </section>
      <main className="form-width complaint-main">
        <div className="complaint-steps">
          {["Sigilo e anonimato", "Relato e evidências", "Envio"].map((step, index) => (
            <div className={index <= 1 ? "active" : ""} key={step}>
              <span />
              <p style={index === 1 ? { fontFamily: '"Figtree:Bold", Arial, sans-serif' } : undefined}>
                {index + 1}. {step}
                {index === 0 ? " ✓" : ""}
              </p>
            </div>
          ))}
        </div>
        <section className="complaint-card complaint-report-card">
          {!anonymousComplaint && (
            <div className="two-cols" style={{ paddingBottom: "8px", borderBottom: "1px solid #f1d5d9" }}>
              <label>
                Seu nome completo <small>(sigiloso · RN-37)</small>
                <input placeholder="Nome completo" />
              </label>
              <label>
                E-mail para contato <small>(sigiloso · RN-31)</small>
                <input type="email" placeholder="nome@dominio.com.br" />
              </label>
            </div>
          )}
          <div className="two-cols">
            <label>
              Tema <small>(obrigatório)</small>
              <select defaultValue="Licitações, contratos e parcerias">
                <option>Licitações, contratos e parcerias</option>
                <option>Assédio moral ou sexual</option>
                <option>Fraude ou corrupção</option>
                <option>Conflito de interesses</option>
                <option>Outros</option>
              </select>
            </label>
            <label>
              Unidade envolvida <small>(obrigatório)</small>
              <select defaultValue="Empresa 1/BA — Unidade de Compras">
                <option>Empresa 1/BA — Unidade de Compras</option>
                <option>Empresa 1/GO</option>
                <option>Empresa 1 Nacional</option>
                <option>Não sei informar</option>
              </select>
            </label>
          </div>
          <div className="two-cols">
            <label>
              Quando aconteceu <small>(opcional)</small>
              <input defaultValue="Entre agosto e setembro de 2026" />
            </label>
            <label>
              Onde aconteceu <small>(opcional)</small>
              <input defaultValue="Sede da Empresa 1/BA, Salvador" />
            </label>
          </div>

          <div className="people-section">
            <div className="people-header">
              <div className="people-title-group">
                <strong>Pessoas envolvidas</strong>
                <span className="optional-badge">opcional</span>
              </div>
              <span className="people-count">
                {people.length} {people.length === 1 ? "registro" : "registros"}
              </span>
            </div>
            <div className="people-columns-head">
              <span>NOME OU EMPRESA</span>
              <span>CARGO OU NÍVEL</span>
              <span>UNIDADE</span>
              <span>AÇÃO</span>
            </div>
            <div className="people-list">
              {people.map((person, index) => (
                <div className="person-row" key={index}>
                  <input
                    value={person.name}
                    placeholder="Nome ou empresa"
                    onChange={(e) => updatePerson(index, "name", e.target.value)}
                  />
                  <select
                    value={person.role}
                    onChange={(e) => updatePerson(index, "role", e.target.value)}
                  >
                    <option>Diretoria ou conselho</option>
                    <option>Gerência ou coordenação</option>
                    <option>Empregado</option>
                    <option>Terceiro ou fornecedor</option>
                    <option>Não sei</option>
                  </select>
                  <select
                    value={person.unit}
                    onChange={(e) => updatePerson(index, "unit", e.target.value)}
                  >
                    <option>Empresa 1/BA</option>
                    <option>Empresa 1/GO</option>
                    <option>Empresa 1 Nacional</option>
                    <option>Não sei</option>
                  </select>
                  <button
                    type="button"
                    className="person-delete-btn"
                    title="Remover pessoa"
                    aria-label="Remover pessoa"
                    onClick={() =>
                      setPeople((prev) =>
                        prev.length > 1
                          ? prev.filter((_, i) => i !== index)
                          : [{ name: "", role: "Não sei", unit: "Não sei" }],
                      )
                    }
                  >
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M3 6h18" />
                      <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                      <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      <line x1="10" y1="11" x2="10" y2="17" />
                      <line x1="14" y1="11" x2="14" y2="17" />
                    </svg>
                  </button>
                </div>
              ))}
            </div>
            <button
              type="button"
              className="add-person-btn"
              onClick={() =>
                setPeople((prev) => [...prev, { name: "", role: "Não sei", unit: "Não sei" }])
              }
            >
              <span>+</span> Adicionar outra pessoa
            </button>
          </div>

          <label>
            Relato <small>(obrigatório)</small>
            <p className="field-hint">
              Conte o que viu ou soube, com datas e detalhes que ajudem na apuração. Mínimo de 30
              caracteres.
            </p>
            <textarea
              value={complaintText}
              onChange={(e) => setComplaintText(e.target.value)}
            />
          </label>
          <p className="field-hint" style={{ marginTop: "-12px" }}>
            {complaintText.trim().length} caracteres ·{" "}
            {complaintText.trim().length < 30
              ? `faltam ${30 - complaintText.trim().length} para o mínimo`
              : "mínimo atingido"}
          </p>

          <div className="complaint-dropzone">
            <p>
              <strong>Evidências</strong> · arraste arquivos ou{" "}
              <a className="complaint-link" onClick={() => fileRef.current?.click()}>
                escolha
              </a>
            </p>
            <input
              ref={fileRef}
              hidden
              type="file"
              multiple
              accept=".pdf,.jpg,.jpeg,.png,.avi,.mp3,.mp4,.ogg"
              onChange={(e) => {
                const res = validateAttachmentFiles(e.target.files);
                setFileError(res.error);
                setFiles(res.names);
              }}
            />
            <span>
              {files.length
                ? `${files.length} arquivo(s) selecionado(s): ${files.join(", ")}`
                : "Metadados de fotos são removidos automaticamente. Até 10 arquivos de 10 MB. PDF, JPG, JPEG, PNG, AVI, MP3, MP4 ou OGG."}
            </span>
          </div>
          {fileError && (
            <p style={{ color: "#b42318", fontSize: "13px", fontWeight: 600, margin: 0 }}>
              {fileError}
            </p>
          )}

          <div className="retaliation-box">
            <label className="retaliation-check">
              <input
                type="checkbox"
                checked={retaliation}
                onChange={(e) => setRetaliation(e.target.checked)}
              />
              <span>Sofri retaliação por ter feito uma denúncia anterior</span>
            </label>
            {retaliation && (
              <>
                <label>
                  Protocolo da denúncia original <small>(obrigatório)</small>
                  <input
                    placeholder="2026-000000"
                    value={retaliationProtocol}
                    onChange={(e) => setRetaliationProtocol(e.target.value)}
                  />
                </label>
                <p className="field-hint">
                  O novo caso nasce vinculado ao original, com prioridade alta e para a mesma
                  Comissão (RN-38).
                </p>
              </>
            )}
          </div>
          {reportError && (
            <p style={{ color: "#b42318", fontSize: "13px", fontWeight: 600, margin: 0 }}>
              {reportError}
            </p>
          )}
        </section>

        <div className="form-actions">
          <button className="button complaint-secondary" onClick={() => go("complaint-intro")}>
            Voltar
          </button>
          <button type="button" className="button red" onClick={handleSubmitComplaint}>
            Enviar denúncia
          </button>
        </div>
      </main>
    </>
  );
}

function ComplaintReceipt({ go }: { go: (p: Page) => void }) {
  const [copied, setCopied] = useState(false);
  const key = "5DTY-JGMR-VTVZ-K973";
  return (
    <>
      <section className="complaint-hero">
        <div className="form-width">
          <p className="eyebrow">Canal de denúncias · Comprovante</p>
          <h1>Denúncia recebida</h1>
        </div>
      </section>
      <main className="form-width complaint-main">
        <section className="complaint-card receipt-card">
          <label>
            Número do protocolo
            <div className="code-box complaint-code-box">2026-144858</div>
          </label>
          <label>
            Chave de acesso
            <div className="code-box complaint-code-box">{key}</div>
          </label>
          <div className="button-row">
            <button
              className="button receipt-action-btn compact"
              onClick={() => {
                navigator.clipboard?.writeText(key);
                setCopied(true);
              }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
              </svg>
              {copied ? "Chave copiada" : "Copiar chave"}
            </button>
            <button className="button receipt-action-btn compact" onClick={() => window.print()}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
              Baixar comprovante
            </button>
          </div>
          <div className="complaint-notice" style={{ marginTop: 0 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: "2px" }}>
              <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
              <line x1="12" y1="9" x2="12" y2="13" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            <span>
              <b>Esta chave aparece só agora e não pode ser recuperada.</b> Como a denúncia é
              anônima, ninguém na Empresa 1 consegue enviá-la de novo. Anote ou baixe o comprovante.
            </span>
          </div>
          <dl className="complaint-dl">
            <dt>Recebida em</dt>
            <dd>
              <b>13/11/2026 às 18:17</b>
            </dd>
            <dt>Tema</dt>
            <dd>
              <b>Licitações, contratos e parcerias</b>
            </dd>
            <dt>Prazo de apuração</dt>
            <dd>
              <b>até 12/01/2027</b>
            </dd>
          </dl>
          <p className="field-hint">
            Esta é uma demonstração: os dados não foram enviados a nenhum sistema e o protocolo e a
            chave são de exemplo.
          </p>
        </section>
        <div className="form-actions">
          <button className="button complaint-secondary" onClick={() => go("home")}>
            Voltar ao início
          </button>
          <button className="button red" onClick={() => go("complaint-tracking-waiting")}>
            Acompanhar protocolo
          </button>
        </div>
      </main>
    </>
  );
}

function ComplaintTracking({
  go,
  state,
}: {
  go: (p: Page) => void;
  state: "waiting" | "analysis" | "concluded";
}) {
  const [show, setShow] = useState(false);
  const [identityPromptMode, setIdentityPromptMode] = useState(false);
  const [identityDecision, setIdentityDecision] = useState<"accepted" | "refused" | null>(null);
  const [lostKeyInfo, setLostKeyInfo] = useState(false);
  const waiting = state === "waiting";
  const concluded = state === "concluded";
  const timelineItems = waiting
    ? [
        ["Recebida", "03/11/2026 · 10:41"],
        ["Em apuração", "03/11/2026 · 11:20"],
        ["Aguardando você", "12/11/2026 · pedido de complemento"],
        ["Concluída", "—"],
      ]
    : [
        ["Recebida", "03/11/2026 · 10:41"],
        ["Em apuração", "03/11/2026 · 11:20"],
        ["Aguardando você", "12/11/2026 · pedido de complemento"],
        ["Em apuração", "Complemento recebido em 13/11/2026 · 18:18"],
        ["Concluída", concluded ? "20/11/2026 · 16:40" : "—"],
      ];

  return (
    <>
      <section className="complaint-hero tracking-hero">
        <div className="wide">
          <p className="eyebrow">Canal de denúncias · Acompanhar protocolo</p>
          <div>
            <h1>2026-000140</h1>
            <span
              className={`status ${waiting ? "waiting" : ""} ${concluded ? "answered" : "complaint-status"}`}
            >
              {waiting ? "Aguardando você" : concluded ? "Concluída" : "●  Em apuração"}
            </span>
          </div>
          <p>Denúncia · Licitações, contratos e parcerias · Empresa 1/BA</p>
        </div>
      </section>
      <main className="wide tracking-grid">
        <aside>
          <section className="side-card complaint-side-card">
            <h2 style={{ color: "var(--red)" }}>Consultar</h2>
            <label>
              Protocolo
              <input defaultValue="2026-000140" />
            </label>
            <small>Exemplo: 2026-000123</small>
            <label>
              Chave de acesso
              <div className="follow-key-field">
                <input type={show ? "text" : "password"} placeholder="XXXX-XXXX-XXXX" />
                <button
                  type="button"
                  className="follow-key-toggle"
                  style={{ color: "var(--red)" }}
                  onClick={() => setShow(!show)}
                >
                  {show ? "Ocultar" : "Mostrar"}
                </button>
              </div>
            </label>
            <p>
              16 letras e números, como no comprovante. <b>4 de 5</b> tentativas restantes. Depois
              disso, a consulta fica bloqueada por 30 minutos.
            </p>
            <button className="button red full">Consultar</button>
            <a className="complaint-link" onClick={() => setLostKeyInfo((prev) => !prev)}>
              Perdi minha chave
            </a>
            {lostKeyInfo && (
              <p className="field-hint" style={{ marginTop: "6px" }}>
                Em denúncia anônima não há recuperação de chave (RN-31). Em denúncia identificada,
                solicite nova chave pelo e-mail cadastrado.
              </p>
            )}
          </section>
          <section className="side-card timeline complaint-timeline">
            <h2 style={{ color: "var(--red)" }}>Andamento</h2>
            {timelineItems.map(([title, sub], i) => {
              const isLast = i === timelineItems.length - 1;
              const isCurrent =
                (waiting && i === 2) || (state === "analysis" && i === 3) || (concluded && isLast);
              return (
                <div className={isCurrent ? "current" : ""} key={`${title}-${i}`}>
                  <i
                    style={
                      isLast && !concluded
                        ? { background: "#fff", borderColor: "var(--red)" }
                        : undefined
                    }
                  ></i>
                  <p>
                    <b>{title}</b>
                    <small>{sub}</small>
                  </p>
                </div>
              );
            })}
          </section>
          <button className="button complaint-secondary" onClick={() => go("home")}>
            Sair
          </button>
        </aside>
        <div className="tracking-content">
          {concluded ? (
            <>
              <section className="complaint-card answer-card">
                <h2 style={{ color: "var(--red)" }}>Resultado da apuração</h2>
                <p>
                  A Comissão de Ética concluiu a apuração do protocolo <b>2026-000140</b> e adotou
                  as medidas cabíveis conforme o Código de Ética e as normas internas da Empresa 1.
                  Agradecemos a sua contribuição para a integridade institucional.
                </p>
                <small>Comissão de Ética · 20/11/2026</small>
              </section>
              <section className="story answer-card">
                <h2>Como foi o nosso atendimento?</h2>
                <p>
                  Leva 1 minuto. Uma resposta por protocolo. Também aparece aqui para quem não tem
                  e-mail.
                </p>
                <button className="button primary" onClick={() => go("rating")}>
                  Avaliar atendimento
                </button>
              </section>
            </>
          ) : waiting ? (
            <>
              <section className="complaint-card reply-card complaint-reply-card">
                <div className="reply-title">
                  <h2 style={{ color: "var(--red)", margin: 0 }}>Aguardando você</h2>
                  <strong>Responda até 23/11/2026</strong>
                </div>
                <p className="request complaint-request">
                  <b>A Comissão de Ética pediu:</b> “Para avançar na apuração, informe as datas das
                  reuniões de cotação em que você viu essa situação e, se souber, quem mais
                  participou.”
                </p>
                <label>
                  Sua resposta
                  <textarea defaultValue="Foram duas reuniões, nos dias 18 e 25 de setembro, na sala da Unidade de Compras. Estavam presentes a coordenação e três representantes de empresas." />
                </label>
                <div className="reply-actions">
                  <a className="complaint-link">
                    <img src="/assets/complaint-paperclip.svg" alt="" />
                    Anexar arquivo
                  </a>
                  <button
                    className="button red"
                    onClick={() => go("complaint-tracking-analysis")}
                  >
                    Enviar complemento
                  </button>
                </div>
              </section>
              <section className="complaint-card story">
                <h2 style={{ color: "var(--red)" }}>Seu relato</h2>
                <p>
                  Desde agosto, as cotações para eventos da Empresa 1/BA chegam sempre com as mesmas
                  três empresas e a Alfa Eventos vence todas...
                </p>
              </section>
              <p>
                Exemplo da mesma tela depois do resultado da apuração:{" "}
                <a className="complaint-link" onClick={() => go("complaint-tracking-concluded")}>
                  ver protocolo concluído
                </a>
                .
              </p>
            </>
          ) : (
            <>
              <section className="complaint-card reply-card complaint-reply-card">
                <h2 style={{ color: "var(--red)", margin: 0 }}>Complemento enviado</h2>
                <p>
                  Obrigado! Recebemos as informações e vamos retomar a apuração. A Comissão responde
                  por aqui, com sigilo.
                </p>
                <p className="field-hint">Demonstração: nada foi enviado a nenhum sistema.</p>
              </section>
              <p>
                Exemplo da mesma tela depois do resultado da apuração:{" "}
                <a className="complaint-link" onClick={() => go("complaint-tracking-concluded")}>
                  ver protocolo concluído
                </a>
                {" · "}
                <a
                  className="complaint-link"
                  onClick={() => {
                    setIdentityPromptMode((prev) => !prev);
                    setIdentityDecision(null);
                  }}
                >
                  {identityPromptMode
                    ? "ocultar pedido de revelação (D4)"
                    : "simular pedido de revelação de identidade (D4 / RN-37)"}
                </a>
                .
              </p>
              {identityPromptMode && (
                <section className="complaint-card reply-card complaint-reply-card">
                  <div className="reply-title">
                    <h2 style={{ color: "var(--red)", margin: 0 }}>
                      A Comissão de Ética pede para conhecer sua identidade
                    </h2>
                    <strong>Responda até 12/11/2026</strong>
                  </div>
                  <p className="request complaint-request">
                    <b>Motivo informado:</b> “Ouvir você como testemunha no processo disciplinar.
                    Sua identidade ficará restrita aos 3 membros da Comissão de Ética Nacional.”
                  </p>
                  <p className="field-hint">
                    Você decide (Lei 13.608/2018, RN-37). Se não aceitar ou não responder no prazo,
                    sua identidade continua oculta para todos.
                  </p>
                  {identityDecision === "accepted" ? (
                    <p style={{ color: "#15803d", fontWeight: 600 }}>
                      Concordância registrada. Sua identidade foi liberada apenas para os 3 membros
                      da Comissão de Ética Nacional.
                    </p>
                  ) : identityDecision === "refused" ? (
                    <p style={{ color: "#8a1f30", fontWeight: 600 }}>
                      Recusa registrada. Sua identidade continua oculta e a apuração segue com o
                      relato já enviado.
                    </p>
                  ) : (
                    <div className="reply-actions" style={{ justifyContent: "flex-start" }}>
                      <button
                        type="button"
                        className="button red"
                        onClick={() => setIdentityDecision("accepted")}
                      >
                        Aceito revelar minha identidade
                      </button>
                      <button
                        type="button"
                        className="button complaint-secondary"
                        onClick={() => setIdentityDecision("refused")}
                      >
                        Não aceito
                      </button>
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}

function PrivacyPage({ go }: { go: (p: Page) => void }) {
  const [tab, setTab] = useState<"ouvidoria" | "denuncias">("ouvidoria");
  const [reqType, setReqType] = useState<"Acesso" | "Correção" | "Eliminação">("Acesso");
  const [sent, setSent] = useState(false);

  const requestOptions: Array<[typeof reqType, string]> = [
    ["Acesso", "Saber quais dados temos sobre você"],
    ["Correção", "Corrigir dado incompleto ou errado"],
    ["Eliminação", "Apagar o que não precisa ser guardado"],
  ];

  return (
    <>
      <section className={tab === "denuncias" ? "complaint-hero" : "form-hero"}>
        <div className="form-width">
          <p className="eyebrow">
            {tab === "denuncias" ? "Canal de denúncias · LGPD" : "Ouvidoria · LGPD"}
          </p>
          <h1>Privacidade e direitos do titular</h1>
          <p>
            {tab === "denuncias"
              ? "Aviso de privacidade do Canal de Denúncias · versão de 10/11/2026"
              : "Aviso de privacidade da Ouvidoria · versão de 10/11/2026"}
          </p>
        </div>
      </section>
      <main className="form-width privacy-main">
        <div className="privacy-tabs">
          <button
            type="button"
            className={tab === "ouvidoria" ? "active" : ""}
            onClick={() => setTab("ouvidoria")}
          >
            Aviso da Ouvidoria
          </button>
          <button
            type="button"
            className={tab === "denuncias" ? "active denuncias-tab" : "denuncias-tab"}
            onClick={() => setTab("denuncias")}
          >
            Aviso do Canal de Denúncias
          </button>
        </div>

        <section className="form-card privacy-info-card">
          <h2 style={tab === "denuncias" ? { color: "var(--red)" } : undefined}>
            Como tratamos seus dados
          </h2>
          {tab === "ouvidoria" ? (
            <dl className="privacy-dl">
              <dt>Controlador</dt>
              <dd>
                <b>Empresa 1 — Serviço Brasileiro de Apoio às Micro e Pequenas Empresas</b>
              </dd>
              <dt>Finalidade</dt>
              <dd>
                <b>Receber, tratar e responder sua manifestação e medir a satisfação</b>
              </dd>
              <dt>Compartilhamento</dt>
              <dd>
                <b>
                  Só com a área da Empresa 1 que precisa responder; nunca para marketing de terceiros
                </b>
              </dd>
              <dt>Contato</dt>
              <dd>
                <b>Só se você autorizar; dá para revogar a qualquer momento</b>
              </dd>
              <dt>Guarda</dt>
              <dd>
                <b>60 meses após o encerramento; depois, anonimização</b>
              </dd>
              <dt>Encarregado (DPO)</dt>
              <dd>
                <b>encarregado@empresa1.com.br</b>
              </dd>
            </dl>
          ) : (
            <dl className="privacy-dl">
              <dt>Controlador</dt>
              <dd>
                <b>Empresa 1 — Serviço Brasileiro de Apoio às Micro e Pequenas Empresas</b>
              </dd>
              <dt>Finalidade</dt>
              <dd>
                <b>Receber e apurar relatos de violação ao Código de Ética com sigilo</b>
              </dd>
              <dt>Compartilhamento</dt>
              <dd>
                <b>
                  Restrito exclusivamente à Comissão de Ética e investigadores sem conflito de
                  interesse
                </b>
              </dd>
              <dt>Rastreamento</dt>
              <dd>
                <b>Não gravamos IP, navegador, cookies de rastreio nem metadados (EXIF) de fotos</b>
              </dd>
              <dt>Guarda</dt>
              <dd>
                <b>60 meses após a conclusão da apuração; depois, anonimização</b>
              </dd>
              <dt>Encarregado (DPO)</dt>
              <dd>
                <b>encarregado@empresa1.com.br</b>
              </dd>
            </dl>
          )}
        </section>

        <section className="form-card privacy-request-card">
          {sent ? (
            <div className="rating-success" style={{ padding: "8px 0" }}>
              <h2>Pedido registrado</h2>
              <p>
                Recebemos a sua solicitação de <b>{reqType.toLowerCase()}</b> como titular dos
                dados. O nosso Encarregado (DPO) responderá pelo e-mail informado dentro do prazo
                legal da LGPD.
              </p>
              <div className="button-row" style={{ marginTop: "8px" }}>
                <button className="button primary" onClick={() => setSent(false)}>
                  Novo pedido
                </button>
                <button className="button secondary" onClick={() => go("home")}>
                  Voltar ao início
                </button>
              </div>
            </div>
          ) : (
            <>
              <h2>Fazer um pedido como titular dos dados</h2>
              <div className="privacy-type-grid">
                {requestOptions.map(([title, desc]) => (
                  <button
                    key={title}
                    type="button"
                    className={reqType === title ? "selected" : ""}
                    onClick={() => setReqType(title)}
                  >
                    <strong>{title}</strong>
                    <span>{desc}</span>
                  </button>
                ))}
              </div>
              <div className="two-cols">
                <label>
                  Nome completo <span className="req-star">*</span>
                  <input defaultValue="Carla Mendes de Souza" />
                </label>
                <label>
                  CPF <span className="req-star">*</span>
                  <input defaultValue="048.482.917-30" />
                </label>
              </div>
              <div className="two-cols">
                <label>
                  E-mail <span className="req-star">*</span>
                  <input type="email" defaultValue="carla.mendes@gmail.com" />
                </label>
                <label>
                  Protocolo relacionado <small>(opcional)</small>
                  <input defaultValue="2026-000123" />
                </label>
              </div>
              <label>
                Detalhe do pedido
                <textarea defaultValue="Quero saber quais dados pessoais meus estão guardados na manifestação 2026-000123 e por quanto tempo." />
              </label>
              {tab === "denuncias" && (
                <div className="complaint-notice" style={{ marginTop: 0 }}>
                  <img src="/assets/info.svg" alt="" />
                  <span>
                    Denúncia anônima não tem dado pessoal para consultar. Pedido sobre denúncia
                    identificada é atendido sem revelar o conteúdo da apuração.
                  </span>
                </div>
              )}
              <div className="privacy-actions">
                <button className="button secondary" onClick={() => go("home")}>
                  Voltar
                </button>
                <button className="button primary" onClick={() => setSent(true)}>
                  Enviar pedido
                </button>
              </div>
            </>
          )}
        </section>
      </main>
    </>
  );
}

export default function App() {
  const [page, setPage] = useState<Page>("login");
  const [scale, setScale] = useState(1);
  const [contrast, setContrast] = useState(false);
  const [anonymous, setAnonymous] = useState(false);
  const [anonymousComplaint, setAnonymousComplaint] = useState(true);
  const [report, setReport] = useState("");
  const [draft, setDraft] = useState<ManifestationDraft>({
    kind: "Reclamação",
    subject: "Cursos e capacitações",
    unit: "Empresa 1/GO",
    previousProtocol: "",
    name: "Carla Mendes de Souza",
    cpf: "048.482.917-30",
    email: "carla.mendes@gmail.com",
    phone: "(62) 99812-4471",
    uf: "GO",
    publicType: "Cliente",
    gender: "Prefiro não informar",
    lgpdConsent: true,
    attachments: [],
  });
  const [internalRole, setInternalRole] = useState<"operador" | "admin">("operador");
  const go = (next: Page) => {
    setPage(next);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const openInternal = (role: "operador" | "admin") => {
    setInternalRole(role);
    go("internal");
  };
  const login = page === "login" || page === "create-password";
  const isInternal = page === "internal";
  const isComplaintPage = page.startsWith("complaint-");
  return (
    <div className={contrast ? "app high-contrast" : "app"} style={{ fontSize: `${scale}em` }}>
      {!isInternal && (
        <Accessibility
          scale={scale}
          setScale={setScale}
          contrast={contrast}
          setContrast={setContrast}
          go={go}
          onOpenInternal={openInternal}
        />
      )}
      {!login && !isInternal && <Header go={go} complaint={isComplaintPage} />}
      {page === "login" && <Login go={go} onOpenInternal={openInternal} />}
      {page === "create-password" && <CreatePassword go={go} />}
      {page === "home" && <Home go={go} />}
      {page === "privacy" && <PrivacyPage go={go} />}
      {page === "internal" && <InternalSystem goPublic={go} initialRole={internalRole} />}
      {page === "type" && <TypeStep go={go} draft={draft} setDraft={setDraft} />}
      {page === "identity" && (
        <IdentityStep
          go={go}
          anonymous={anonymous}
          setAnonymous={setAnonymous}
          draft={draft}
          setDraft={setDraft}
        />
      )}
      {page === "report" && (
        <ReportStep
          go={go}
          report={report}
          setReport={setReport}
          draft={draft}
          setDraft={setDraft}
        />
      )}
      {page === "review" && (
        <ReviewStep go={go} report={report} anonymous={anonymous} draft={draft} />
      )}
      {page === "receipt" && <Receipt go={go} />}
      {page === "tracking-search" && <Tracking go={go} state="search" />}
      {page === "tracking-waiting" && <Tracking go={go} state="waiting" />}
      {page === "tracking-analysis" && <Tracking go={go} state="analysis" />}
      {page === "tracking-answered" && <Tracking go={go} state="answered" />}
      {page === "rating" && <Rating go={go} />}
      {page === "complaint-intro" && (
        <ComplaintIntro
          go={go}
          anonymousComplaint={anonymousComplaint}
          setAnonymousComplaint={setAnonymousComplaint}
        />
      )}
      {page === "complaint-report" && (
        <ComplaintReport go={go} anonymousComplaint={anonymousComplaint} />
      )}
      {page === "complaint-receipt" && <ComplaintReceipt go={go} />}
      {page === "complaint-tracking-waiting" && <ComplaintTracking go={go} state="waiting" />}
      {page === "complaint-tracking-analysis" && <ComplaintTracking go={go} state="analysis" />}
      {page === "complaint-tracking-concluded" && <ComplaintTracking go={go} state="concluded" />}
      {!isInternal && <Footer go={go} login={login} />}
    </div>
  );
}
