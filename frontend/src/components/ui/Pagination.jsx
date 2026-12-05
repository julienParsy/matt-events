// Barre de pagination : « 21–40 sur 143 », ‹ 1 … 4 5 6 … 8 ›, et nombre de lignes par page.
// Reçoit l'objet renvoyé par usePagination. Masquée quand la liste tient sur la plus petite page.
import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { PAGE_SIZES } from '../../hooks/usePagination';
import styles from '../../styles/components/Pagination.module.css';

// Toujours la première et la dernière page, la page courante et ses voisines ; « … » pour le reste.
// Un seul numéro caché est affiché plutôt que remplacé par « … ».
function pageList(current, totalPages) {
    const keep = p =>
        p === 1 || p === totalPages || Math.abs(p - current) <= 1 ||
        (current <= 3 && p <= 4) || (current >= totalPages - 2 && p >= totalPages - 3);
    const out = [];
    let prev = 0;
    for (let p = 1; p <= totalPages; p++) {
        if (!keep(p)) continue;
        if (p - prev === 2) out.push(prev + 1);
        else if (p - prev > 2) out.push(`gap-${p}`);
        out.push(p);
        prev = p;
    }
    return out;
}

export default function Pagination({ pagination, label = 'lignes', sizes = PAGE_SIZES, onPageChange }) {
    const { page, setPage, pageSize, setPageSize, totalPages, total, from, to } = pagination;
    const navRef = useRef(null);

    if (total <= sizes[0]) return null;

    const goTo = p => {
        if (p < 1 || p > totalPages || p === page) return;
        setPage(p);
        onPageChange?.(p);
        // Remonte en haut de la liste pour lire la nouvelle page depuis le début
        navRef.current?.closest('section')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
    };

    return (
        <nav ref={navRef} className={styles.pagination} aria-label="Pagination">
            <p className={styles.range} aria-live="polite">
                <strong>{from === to ? from : `${from}–${to}`}</strong> sur {total}
            </p>

            {totalPages > 1 && (
                <ul className={styles.pages}>
                    <li>
                        <button type="button" className={styles.arrow} onClick={() => goTo(page - 1)}
                            disabled={page === 1} aria-label="Page précédente">
                            <ChevronLeft size={18} aria-hidden="true" />
                        </button>
                    </li>
                    {pageList(page, totalPages).map(p =>
                        typeof p === 'string' ? (
                            <li key={p} className={styles.gap} aria-hidden="true">…</li>
                        ) : (
                            <li key={p}>
                                <button type="button"
                                    className={`${styles.page} ${p === page ? styles.pageActive : ''}`}
                                    onClick={() => goTo(p)}
                                    aria-label={`Page ${p}`}
                                    aria-current={p === page ? 'page' : undefined}>
                                    {p}
                                </button>
                            </li>
                        )
                    )}
                    <li>
                        <button type="button" className={styles.arrow} onClick={() => goTo(page + 1)}
                            disabled={page === totalPages} aria-label="Page suivante">
                            <ChevronRight size={18} aria-hidden="true" />
                        </button>
                    </li>
                </ul>
            )}

            <label className={styles.size}>
                <select value={pageSize} onChange={e => { setPageSize(Number(e.target.value)); onPageChange?.(1); }}>
                    {sizes.map(n => <option key={n} value={n}>{n}</option>)}
                </select>
                {label} par page
            </label>
        </nav>
    );
}
