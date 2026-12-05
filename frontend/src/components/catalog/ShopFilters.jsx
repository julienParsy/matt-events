// @feature catalogue
// Bandeau latéral de filtres de la boutique (comme sur les sites marchands) :
// catégories et budget en listes avec le nombre d'articles.
// Ordinateur : colonne fixe à gauche des produits. Mobile : tiroir ouvert par le bouton « Filtres ».
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { PACKS_KEY } from '../../utils/categories';
import { PRICE_RANGES, isInRange } from '../../utils/priceRanges';
import styles from '../../styles/components/ShopFilters.module.css';

function FilterItem({ active, count, onClick, disabled, sub, children }) {
    return (
        <li>
            <button
                type="button"
                className={`${styles.item} ${sub ? styles.itemSub : ''} ${active ? styles.itemActive : ''}`}
                aria-pressed={active}
                disabled={disabled}
                onClick={onClick}
            >
                <span className={styles.itemLabel}>{children}</span>
                {count !== undefined && <span className={styles.itemCount}>{count}</span>}
            </button>
        </li>
    );
}

export default function ShopFilters({ categories, catalog, packs, view, open, onClose, resultCount, hasActiveFilters, onReset }) {
    const {
        selectedCategory, setSelectedCategory,
        selectedSousCategory, setSelectedSousCategory,
        priceRange, setPriceRange,
        isAllActive, isPackView, sousCategoriesWithContent, viewItems,
    } = view;
    const panelRef = useRef(null);

    // Tiroir mobile : Échap pour fermer, page bloquée derrière, focus dans le tiroir
    useEffect(() => {
        if (!open) return undefined;
        const onKey = e => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        panelRef.current?.focus();
        return () => {
            document.removeEventListener('keydown', onKey);
            document.body.style.overflow = previousOverflow;
        };
    }, [open, onClose]);

    const selectedIds = Array.isArray(selectedCategory)
        ? selectedCategory.map(c => c.id)
        : selectedCategory && selectedCategory !== PACKS_KEY ? [selectedCategory.id] : [];
    const productCount = id => catalog.find(g => g.id === id)?.produits.length ?? 0;
    const totalProducts = catalog.reduce((sum, g) => sum + g.produits.length, 0);
    const packsIn = sc => packs.filter(p => Number(p.sous_categorie_id) === Number(sc.id)).length;

    return (
        <>
            {open && <div className={styles.backdrop} onClick={onClose} aria-hidden="true" />}

            <aside
                ref={panelRef}
                id="shop-filters"
                className={`${styles.sidebar} ${open ? styles.sidebarOpen : ''}`}
                aria-label="Filtres"
                tabIndex={-1}
            >
                <div className={styles.drawerHeader}>
                    <h2 className={styles.drawerTitle}>Filtres</h2>
                    <button type="button" className={styles.close} onClick={onClose} aria-label="Fermer les filtres">
                        <X size={20} aria-hidden="true" />
                    </button>
                </div>

                <div className={styles.body}>
                    <section className={styles.group} aria-labelledby="filters-categories">
                        <h3 id="filters-categories" className={styles.groupTitle}>Catégories</h3>
                        <ul className={styles.list}>
                            <FilterItem active={isAllActive} count={totalProducts + packs.length} onClick={() => setSelectedCategory(null)}>
                                Tous les produits
                            </FilterItem>
                            {categories.map(cat => (
                                <FilterItem
                                    key={cat.id}
                                    active={selectedIds.includes(cat.id)}
                                    count={productCount(cat.id)}
                                    onClick={() => setSelectedCategory(cat)}
                                >
                                    {cat.nom}
                                </FilterItem>
                            ))}
                            <FilterItem active={isPackView && !selectedSousCategory} count={packs.length} onClick={() => setSelectedCategory(PACKS_KEY)}>
                                Packs
                            </FilterItem>
                            {/* Sous-catégories de packs, sous « Packs » quand il est choisi */}
                            {isPackView && sousCategoriesWithContent.map(sc => (
                                <FilterItem
                                    key={'sc-' + sc.id}
                                    sub
                                    active={selectedSousCategory?.id === sc.id}
                                    count={packsIn(sc)}
                                    onClick={() => setSelectedSousCategory(selectedSousCategory?.id === sc.id ? null : sc)}
                                >
                                    {sc.nom}
                                </FilterItem>
                            ))}
                        </ul>
                    </section>

                    <section className={styles.group} aria-labelledby="filters-budget">
                        <h3 id="filters-budget" className={styles.groupTitle}>Budget</h3>
                        <ul className={styles.list}>
                            <FilterItem active={!priceRange} onClick={() => setPriceRange(null)}>
                                Tous les prix
                            </FilterItem>
                            {PRICE_RANGES.map(range => {
                                const count = viewItems.filter(item => isInRange(item, range)).length;
                                const active = priceRange?.key === range.key;
                                return (
                                    <FilterItem
                                        key={range.key}
                                        active={active}
                                        count={count}
                                        // Une tranche vide reste cliquable si elle est déjà choisie (pour pouvoir la retirer)
                                        disabled={count === 0 && !active}
                                        onClick={() => setPriceRange(active ? null : range.key)}
                                    >
                                        {range.label}
                                    </FilterItem>
                                );
                            })}
                        </ul>
                    </section>

                    {hasActiveFilters && (
                        <button type="button" className={styles.reset} onClick={onReset}>
                            Effacer tous les filtres
                        </button>
                    )}
                </div>

                {/* Mobile : on referme le tiroir pour voir le résultat */}
                <div className={styles.drawerFooter}>
                    <button type="button" className={styles.apply} onClick={onClose}>
                        Voir {resultCount} article{resultCount > 1 ? 's' : ''}
                    </button>
                </div>
            </aside>
        </>
    );
}
