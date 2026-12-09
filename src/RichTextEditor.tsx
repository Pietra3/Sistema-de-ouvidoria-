import { useEffect, useRef, useState } from "react";

type RichTextEditorProps = {
  value: string;
  onChange: (html: string) => void;
  ariaLabel?: string;
  minHeight?: number;
  resetKey?: string;
};

const EDITOR_VARIABLES = [
  { label: "Nome", token: "{{nome}}" },
  { label: "Protocolo", token: "{{protocolo}}" },
  { label: "Prazo", token: "{{prazo}}" },
  { label: "Link", token: "{{link}}" },
];

export function RichTextEditor({
  value,
  onChange,
  ariaLabel = "Editor de texto rico",
  minHeight = 140,
  resetKey,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement | null>(null);
  const [linkOpen, setLinkOpen] = useState(false);
  const [linkUrl, setLinkUrl] = useState("https://");
  const [varMenuOpen, setVarMenuOpen] = useState(false);

  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [resetKey]);

  const exec = (cmd: string, arg?: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(cmd, false, arg);
    onChange(editorRef.current.innerHTML);
  };

  const insertVariable = (token: string) => {
    setVarMenuOpen(false);
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand("insertText", false, token);
    onChange(editorRef.current.innerHTML);
  };

  const applyLink = () => {
    const trimmed = linkUrl.trim();
    if (!trimmed) return;
    exec("createLink", trimmed);
    setLinkOpen(false);
    setLinkUrl("https://");
  };

  return (
    <div className="r1-rich-wrap">
      <div className="r1-rich-toolbar" role="toolbar" aria-label="Formatação do texto">
        <button type="button" title="Negrito" aria-label="Negrito" onClick={() => exec("bold")}>
          <span className="material-symbols-outlined">format_bold</span>
        </button>
        <button type="button" title="Itálico" aria-label="Itálico" onClick={() => exec("italic")}>
          <span className="material-symbols-outlined">format_italic</span>
        </button>
        <button type="button" title="Sublinhado" aria-label="Sublinhado" onClick={() => exec("underline")}>
          <span className="material-symbols-outlined">format_underlined</span>
        </button>

        <span className="r1-rich-sep" aria-hidden="true" />

        <button
          type="button"
          title="Lista com marcadores"
          aria-label="Lista com marcadores"
          onClick={() => exec("insertUnorderedList")}
        >
          <span className="material-symbols-outlined">format_list_bulleted</span>
        </button>
        <button
          type="button"
          title="Lista numerada"
          aria-label="Lista numerada"
          onClick={() => exec("insertOrderedList")}
        >
          <span className="material-symbols-outlined">format_list_numbered</span>
        </button>

        <span className="r1-rich-sep" aria-hidden="true" />

        <button
          type="button"
          title="Alinhar à esquerda"
          aria-label="Alinhar à esquerda"
          onClick={() => exec("justifyLeft")}
        >
          <span className="material-symbols-outlined">format_align_left</span>
        </button>
        <button
          type="button"
          title="Centralizar"
          aria-label="Centralizar"
          onClick={() => exec("justifyCenter")}
        >
          <span className="material-symbols-outlined">format_align_center</span>
        </button>
        <button
          type="button"
          title="Alinhar à direita"
          aria-label="Alinhar à direita"
          onClick={() => exec("justifyRight")}
        >
          <span className="material-symbols-outlined">format_align_right</span>
        </button>

        <span className="r1-rich-sep" aria-hidden="true" />

        <button
          type="button"
          title="Inserir link"
          aria-label="Inserir link"
          onClick={() => {
            setVarMenuOpen(false);
            setLinkOpen((v) => !v);
          }}
        >
          <span className="material-symbols-outlined">link</span>
        </button>

        <div className="rte-var-wrap">
          <button
            type="button"
            className="rte-var-btn"
            onClick={() => {
              setLinkOpen(false);
              setVarMenuOpen((v) => !v);
            }}
          >
            <span>Inserir variável</span>
            <span className="material-symbols-outlined" style={{ fontSize: "16px" }}>
              expand_more
            </span>
          </button>
          {varMenuOpen && (
            <div className="rte-var-menu" role="menu">
              {EDITOR_VARIABLES.map((v) => (
                <button
                  key={v.token}
                  type="button"
                  role="menuitem"
                  onClick={() => insertVariable(v.token)}
                >
                  <span>{v.label}</span>
                  <code>{v.token}</code>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {linkOpen && (
        <div className="rte-link-bar">
          <input
            type="url"
            value={linkUrl}
            placeholder="https://..."
            aria-label="URL do link"
            onChange={(e) => setLinkUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                applyLink();
              }
            }}
          />
          <button type="button" className="button primary compact" onClick={applyLink}>
            Aplicar
          </button>
          <button
            type="button"
            className="button secondary compact"
            onClick={() => setLinkOpen(false)}
          >
            Cancelar
          </button>
        </div>
      )}

      <div
        ref={editorRef}
        className="r1-rich-editor"
        style={{ minHeight: `${minHeight}px` }}
        contentEditable
        role="textbox"
        aria-multiline="true"
        aria-label={ariaLabel}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
      />
    </div>
  );
}
