interface Props {
  page: number;
  totalPages: number;
  total: number;
  onChange: (page: number) => void;
}

export default function Pagination({ page, totalPages, total, onChange }: Props) {
  const start = Math.max(1, Math.min(page - 2, totalPages - 4));
  const end = Math.min(totalPages, start + 4);
  const pages = Array.from({ length: end - start + 1 }, (_, i) => start + i);

  return (
    <footer className="pager">
      <button disabled={page <= 1} onClick={() => onChange(page - 1)} aria-label="Өмнөх">
        ‹
      </button>
      {pages.map((p) => (
        <button key={p} className={p === page ? "cur" : ""} onClick={() => onChange(p)}>
          {p}
        </button>
      ))}
      <button disabled={page >= totalPages} onClick={() => onChange(page + 1)} aria-label="Дараах">
        ›
      </button>
      <em>Нийт {total} даалгавар</em>
    </footer>
  );
}
