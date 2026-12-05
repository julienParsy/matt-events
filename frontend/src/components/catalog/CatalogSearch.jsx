// @feature catalogue
// Champ de recherche et select de tri du catalogue (boutique et admin).
import { Search, X } from 'lucide-react';
import styles from '../../styles/components/CategoryList.module.css';

export function CatalogSearch({ search, setSearch }) {
    return (
        <div className={styles.searchField}>
            <Search className={styles.searchIcon} aria-hidden="true" />
            <input
                className={styles.searchInput}
                type="search"
                placeholder="Rechercher un article…"
                aria-label="Rechercher un produit ou un pack"
                value={search}
                onChange={e => setSearch(e.target.value)}
            />
            {search && (
                <button
                    type="button"
                    className={styles.searchClear}
                    aria-label="Effacer la recherche"
                    onClick={() => setSearch('')}
                >
                    <X size={16} aria-hidden="true" />
                </button>
            )}
        </div>
    );
}

export function SortSelect({ sortByPrice, setSortByPrice, className = '' }) {
    return (
        <select
            className={`${styles.sortSelect} ${className}`}
            aria-label="Trier par prix"
            value={sortByPrice || ''}
            onChange={e => setSortByPrice(e.target.value || null)}
        >
            <option value="">Trier par prix</option>
            <option value="asc">Prix croissant</option>
            <option value="desc">Prix décroissant</option>
        </select>
    );
}
