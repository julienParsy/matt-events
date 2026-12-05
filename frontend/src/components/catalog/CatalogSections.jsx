// @feature catalogue
// Articles regroupés en sections (titres affichés s'il y a plusieurs sections).
// renderItem(item) fournit la carte : achat côté boutique, édition côté admin.
// « Tous les produits » : une seule grille, paginée.
// Plusieurs sections (packs par sous-catégorie…) : chacune se déplie / se replie en cliquant sur son titre
// (la première ouverte au départ). Ailleurs, un nombre limité d'articles puis un bouton « Voir plus ».
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import Pagination from '../ui/Pagination';
import usePagination from '../../hooks/usePagination';
import styles from '../../styles/components/CategoryList.module.css';

const STEP_SECTION = 12; // articles affichés par section, puis à chaque « Voir plus »
const STEP_SINGLE = 24;  // une seule catégorie affichée : on en montre davantage d'un coup
const ALL_PAGE_SIZES = [10, 20, 50]; // « Tous les produits » : articles par page (5 colonnes max : 2 rangées sur grand écran)

export default function CatalogSections({ view, renderItem }) {
    const { visibleSections, showSectionTitles, priceRange, setPriceRange, viewItems, isPackView, isAllActive, search, sortByPrice } = view;
    const [openOverrides, setOpenOverrides] = useState({}); // clé de section -> ouverte / fermée par l'utilisateur
    const [shown, setShown] = useState({});                 // clé de section -> nombre d'articles affichés

    // Pagination de « Tous les produits » : retour page 1 quand la recherche, le budget ou le tri change
    const allItems = isAllActive ? (visibleSections[0]?.items ?? []) : [];
    const pagination = usePagination(allItems, {
        initialPageSize: ALL_PAGE_SIZES[0],
        resetKey: `${search.trim()}|${priceRange?.key ?? ''}|${sortByPrice ?? ''}`,
    });

    if (visibleSections.length === 0) {
        return (
            <div className={styles.emptyShop}>
                {priceRange && viewItems.length > 0 ? (
                    <>
                        <p>Aucun article dans la tranche « {priceRange.label} ».</p>
                        <button type="button" className={styles.emptyReset} onClick={() => setPriceRange(null)}>
                            Voir tous les prix
                        </button>
                    </>
                ) : (
                    <p>{isPackView ? 'Aucun pack trouvé.' : 'Aucun article trouvé.'}</p>
                )}
            </div>
        );
    }

    if (isAllActive) {
        return (
            <section className={styles.shopSection} aria-label="Tous les produits">
                <div className={styles.grid4}>
                    {pagination.pageItems.map(renderItem)}
                </div>
                <Pagination pagination={pagination} label="articles" sizes={ALL_PAGE_SIZES} />
            </section>
        );
    }

    // Pendant une recherche ou avec un budget, tout est déplié : les résultats doivent se voir.
    // Sinon seule la première section est ouverte, pour voir au moins une liste d'articles.
    const filtering = !!search?.trim() || !!priceRange;
    // Une section peut imposer son état de départ (defaultOpen), ex. packs son + catégorie Son & Vidéo
    const openByDefault = index => filtering || (visibleSections[index]?.defaultOpen ?? index === 0);
    const isOpen = (key, index) => !showSectionTitles || (openOverrides[key] ?? openByDefault(index));
    const allOpen = visibleSections.every((s, i) => isOpen(s.key, i));
    const toggle = (key, index) => setOpenOverrides(prev => ({ ...prev, [key]: !isOpen(key, index) }));
    const setAll = open => setOpenOverrides(Object.fromEntries(visibleSections.map(s => [s.key, open])));

    const step = showSectionTitles ? STEP_SECTION : STEP_SINGLE;

    return (
        <>
            {showSectionTitles && (
                <div className={styles.sectionsBar}>
                    <button type="button" className={styles.expandAll} onClick={() => setAll(!allOpen)}>
                        {allOpen ? 'Tout replier' : 'Tout déplier'}
                    </button>
                </div>
            )}

            {visibleSections.map((section, index) => {
                const open = isOpen(section.key, index);
                const count = shown[section.key] ?? step;
                const items = section.items.slice(0, count);
                const remaining = section.items.length - items.length;
                const panelId = `section-panel-${section.key}`;

                return (
                    <section
                        key={section.key}
                        className={styles.shopSection}
                        aria-labelledby={showSectionTitles ? `section-${section.key}` : undefined}
                    >
                        {showSectionTitles && (
                            <h2 className={styles.sectionHeading}>
                                <button
                                    type="button"
                                    id={`section-${section.key}`}
                                    className={styles.sectionHeader}
                                    aria-expanded={open}
                                    aria-controls={panelId}
                                    onClick={() => toggle(section.key, index)}
                                >
                                    <ChevronDown
                                        size={22}
                                        aria-hidden="true"
                                        className={`${styles.sectionChevron} ${open ? styles.sectionChevronOpen : ''}`}
                                    />
                                    <span className={styles.sectionTitle}>{section.title}</span>
                                    <span className={styles.sectionCount}>
                                        {section.items.length} article{section.items.length > 1 ? 's' : ''}
                                    </span>
                                </button>
                            </h2>
                        )}

                        {open && (
                            <div id={panelId}>
                                <div className={styles.grid4}>
                                    {items.map(renderItem)}
                                </div>

                                {section.items.length > step && (
                                    <div className={styles.moreBar}>
                                        <span className={styles.moreCount}>
                                            {items.length} sur {section.items.length}
                                        </span>
                                        {remaining > 0 ? (
                                            <button
                                                type="button"
                                                className={styles.moreBtn}
                                                onClick={() => setShown(prev => ({ ...prev, [section.key]: count + step }))}
                                            >
                                                Voir plus ({Math.min(step, remaining)})
                                            </button>
                                        ) : (
                                            <button
                                                type="button"
                                                className={styles.moreBtn}
                                                onClick={e => {
                                                    setShown(prev => ({ ...prev, [section.key]: step }));
                                                    // Revient en haut de la section qu'on vient de réduire
                                                    e.currentTarget.closest('section')?.scrollIntoView({ block: 'start', behavior: 'smooth' });
                                                }}
                                            >
                                                Voir moins
                                            </button>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </section>
                );
            })}
        </>
    );
}
