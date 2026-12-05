// Découpe une liste en pages (tableaux admin).
// resetKey : quand il change (filtre, recherche…), on revient à la page 1.
// La page est ramenée dans les bornes si la liste raccourcit (après une suppression par exemple).
import { useState } from 'react';

export const PAGE_SIZES = [10, 20, 50];

export default function usePagination(items, { initialPageSize = 20, resetKey } = {}) {
    const [page, setPage] = useState(1);
    const [pageSize, setPageSizeState] = useState(initialPageSize);
    const [prevResetKey, setPrevResetKey] = useState(resetKey);

    if (prevResetKey !== resetKey) {
        setPrevResetKey(resetKey);
        setPage(1);
    }

    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / pageSize));
    const current = Math.min(page, totalPages);
    const start = (current - 1) * pageSize;

    const setPageSize = size => {
        setPageSizeState(size);
        setPage(1);
    };

    return {
        page: current,
        setPage,
        pageSize,
        setPageSize,
        totalPages,
        total,
        from: total ? start + 1 : 0,
        to: Math.min(start + pageSize, total),
        pageItems: items.slice(start, start + pageSize),
    };
}
