// @feature catalogue
// Catalogue avec bandeau de filtres à gauche (boutique et admin « Produits & packs ») :
// filtres latéraux (tiroir sur mobile), barre de résultats (nombre, tri, filtres actifs), puis les sections.
// renderItem(item) fournit la carte : achat côté boutique, édition côté admin.
import { useCallback, useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import ShopFilters from './ShopFilters';
import CatalogSections from './CatalogSections';
import { CatalogSearch, SortSelect } from './CatalogSearch';
import { PACKS_KEY } from '../../utils/categories';
import styles from '../../styles/components/CategoryList.module.css';

export default function CatalogBrowser({ categories, catalog, packs, view, renderItem, withSearch = false, loading = false }) {
    const [filtersOpen, setFiltersOpen] = useState(false);
    const closeFilters = useCallback(() => setFiltersOpen(false), []);
    const { selectedCategory: selected } = view;

    // Pendant le chargement : pas de « 0 article / Aucun article trouvé » trompeur
    if (loading) return <p className="page-loading" role="status">Chargement du catalogue…</p>;

    // Filtres actifs : une pastille retirable par filtre
    const chips = [];
    if (selected === PACKS_KEY) {
        chips.push({ key: 'cat', label: 'Packs', onRemove: () => view.setSelectedCategory(null) });
        if (view.selectedSousCategory) {
            chips.push({ key: 'sc', label: view.selectedSousCategory.nom, onRemove: () => view.setSelectedSousCategory(null) });
        }
    } else if (selected) {
        chips.push({ key: 'cat', label: [].concat(selected).map(c => c.nom).join(', '), onRemove: () => view.setSelectedCategory(null) });
        if (view.featuredSousCategories.length) {
            chips.push({
                key: 'packs',
                label: 'Packs ' + view.featuredSousCategories.map(sc => sc.nom.toLowerCase()).join(', '),
                onRemove: view.clearFeaturedPacks,
            });
        }
    }
    if (view.priceRange) {
        chips.push({ key: 'prix', label: view.priceRange.label, onRemove: () => view.setPriceRange(null) });
    }
    if (view.search.trim()) {
        chips.push({ key: 'q', label: `« ${view.search.trim()} »`, onRemove: () => view.setSearch('') });
    }
    const resultCount = view.visibleSections.reduce((sum, s) => sum + s.items.length, 0);
    const filterCount = chips.filter(c => c.key !== 'q').length;

    return (
        <div className={styles.shopLayout}>
            <ShopFilters
                categories={categories}
                catalog={catalog}
                packs={packs}
                view={view}
                open={filtersOpen}
                onClose={closeFilters}
                resultCount={resultCount}
                hasActiveFilters={chips.length > 0}
                onReset={view.resetFilters}
            />

            <div className={styles.shopContent}>
                <div className={styles.resultsBar}>
                    <button
                        type="button"
                        className={styles.filtersBtn}
                        onClick={() => setFiltersOpen(true)}
                        aria-expanded={filtersOpen}
                        aria-controls="shop-filters"
                    >
                        <SlidersHorizontal size={18} aria-hidden="true" />
                        Filtres
                        {filterCount > 0 && <span className={styles.filtersBadge}>{filterCount}</span>}
                    </button>

                    {withSearch && (
                        <div className={styles.resultsSearch}>
                            <CatalogSearch search={view.search} setSearch={view.setSearch} />
                        </div>
                    )}

                    <p className={styles.resultCount} aria-live="polite">
                        <strong>{resultCount}</strong> article{resultCount > 1 ? 's' : ''}
                    </p>

                    <SortSelect sortByPrice={view.sortByPrice} setSortByPrice={view.setSortByPrice} className={styles.resultsSort} />

                    {chips.length > 0 && (
                        <ul className={styles.chips} aria-label="Filtres actifs">
                            {chips.map(chip => (
                                <li key={chip.key}>
                                    <button type="button" className={styles.chip} onClick={chip.onRemove}
                                        aria-label={`Retirer le filtre ${chip.label}`}>
                                        {chip.label} <X size={14} aria-hidden="true" />
                                    </button>
                                </li>
                            ))}
                            {chips.length > 1 && (
                                <li>
                                    <button type="button" className={styles.chipsReset} onClick={view.resetFilters}>
                                        Tout effacer
                                    </button>
                                </li>
                            )}
                        </ul>
                    )}
                </div>

                <CatalogSections view={view} renderItem={renderItem} />
            </div>
        </div>
    );
}
