import { useState } from "react";

export function TablePagination({
  totalItems = 24,
  pageSize = 8,
  page: controlledPage,
  onPageChange,
}: {
  totalItems?: number;
  pageSize?: number;
  page?: number;
  onPageChange?: (nextPage: number) => void;
}) {
  const [internalPage, setInternalPage] = useState(1);
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const current = Math.min(controlledPage ?? internalPage, totalPages);

  const setPage = (next: number) => {
    const clamped = Math.max(1, Math.min(totalPages, next));
    if (onPageChange) {
      onPageChange(clamped);
    } else {
      setInternalPage(clamped);
    }
  };

  const start = totalItems === 0 ? 0 : (current - 1) * pageSize + 1;
  const end = Math.min(totalItems, current * pageSize);

  return (
    <div className="int-pagination" role="navigation" aria-label="Paginação da tabela">
      <span className="int-pagination-info">
        Mostrando {start}–{end} de {totalItems} registros
      </span>
      <div className="int-pagination-controls">
        <button
          type="button"
          className="int-page-btn"
          disabled={current <= 1}
          onClick={() => setPage(current - 1)}
        >
          <span className="material-symbols-outlined">chevron_left</span>
          Anterior
        </button>
        {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((n) => (
          <button
            key={n}
            type="button"
            className={`int-page-num ${current === n ? "active" : ""}`}
            onClick={() => setPage(n)}
          >
            {n}
          </button>
        ))}
        <button
          type="button"
          className="int-page-btn"
          disabled={current >= totalPages}
          onClick={() => setPage(current + 1)}
        >
          Próxima
          <span className="material-symbols-outlined">chevron_right</span>
        </button>
      </div>
    </div>
  );
}
