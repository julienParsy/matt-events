// @feature catalogue
// Logique commune à la boutique et à l'admin « Produits & packs » :
// onglet et budget lus dans l'adresse (?cat=…&prix=…), recherche, tri, et regroupement en sections.
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PACKS_KEY, slugify } from '../utils/categories';
import { findPriceRange, isInRange } from '../utils/priceRanges';

export default function useCatalogView({ categories, catalog, packs, sousCategories }) {
    const [searchParams, setSearchParams] = useSearchParams();
    const [selectedSousCategory, setSelectedSousCategory] = useState(null);
    const [search, setSearch] = useState('');
    const [sortByPrice, setSortByPrice] = useState(null); // 'asc' | 'desc' | null

    // --- Onglet actif : ?cat=son, ?cat=projecteurs,lyres-scanners, ?cat=packs ---
    const catParam = searchParams.get('cat') || '';
    const selectedCategory = useMemo(() => {
        if (!catParam) return null;
        if (catParam === PACKS_KEY) return PACKS_KEY;
        const slugs = catParam.split(',');
        const matched = categories.filter(c => slugs.includes(slugify(c.nom)));
        if (matched.length === 0) return null; // catégorie inconnue (ou pas encore chargée) : tout afficher
        return matched.length === 1 ? matched[0] : matched;
    }, [catParam, categories]);

    // --- Packs mis en avant dans une vue catégorie : ?cat=son-video&packs=son (slugs de sous-catégories) ---
    const packsParam = searchParams.get('packs') || '';
    const featuredSousCategories = useMemo(() => {
        if (!packsParam) return [];
        const slugs = packsParam.split(',');
        return sousCategories.filter(sc => slugs.includes(slugify(sc.nom)));
    }, [packsParam, sousCategories]);
    const clearFeaturedPacks = () => {
        const params = new URLSearchParams(searchParams);
        params.delete('packs');
        setSearchParams(params);
    };

    // Clic sur un onglet : l'adresse change (lien partageable, bouton « Retour » du navigateur)
    const setSelectedCategory = value => {
        const params = new URLSearchParams(searchParams);
        params.delete('packs');
        if (value === null) params.delete('cat');
        else if (value === PACKS_KEY) params.set('cat', PACKS_KEY);
        else params.set('cat', slugify(value.nom));
        setSearchParams(params);
        setSelectedSousCategory(null);
    };

    // --- Tranche de budget : ?prix=25-50, conservée en changeant d'onglet ---
    const priceRange = findPriceRange(searchParams.get('prix'));
    const setPriceRange = key => {
        const params = new URLSearchParams(searchParams);
        if (key) params.set('prix', key);
        else params.delete('prix');
        setSearchParams(params);
    };

    // Tout effacer d'un coup (catégorie, sous-catégorie, budget, recherche) : une seule mise à jour de l'adresse
    const resetFilters = () => {
        const params = new URLSearchParams(searchParams);
        params.delete('cat');
        params.delete('packs');
        params.delete('prix');
        setSearchParams(params);
        setSelectedSousCategory(null);
        setSearch('');
    };

    const isAllActive = selectedCategory === null;
    const isPackView = selectedCategory === PACKS_KEY;

    // --- Recherche + tri ---
    const q = search.trim().toLowerCase();
    const filterAndSort = items => {
        const filtered = items.filter(item =>
            !q ||
            item.nom.toLowerCase().includes(q) ||
            (item.modele?.toLowerCase().includes(q) ?? false) ||
            (item.description?.toLowerCase().includes(q) ?? false)
        );
        if (!sortByPrice) return filtered;
        return [...filtered].sort((a, b) =>
            sortByPrice === 'asc' ? Number(a.prix) - Number(b.prix) : Number(b.prix) - Number(a.prix)
        );
    };
    const asProducts = list => filterAndSort(list.map(prod => ({ ...prod, _type: 'produit' })));
    const asPacks = list => filterAndSort(list.map(pack => ({ ...pack, _type: 'pack' })));
    const packIn = sc => p => Number(p.sous_categorie_id) === Number(sc.id);

    // Sous-catégories proposées : seulement celles qui contiennent des packs
    const sousCategoriesWithContent = sousCategories.filter(sc => packs.some(packIn(sc)));

    // Packs regroupés par sous-catégorie (+ « Autres packs » pour ceux sans sous-catégorie)
    const packSections = () => [
        ...sousCategories.map(sc => ({ key: 'souscat-' + sc.id, title: sc.nom, items: asPacks(packs.filter(packIn(sc))) })),
        {
            key: 'souscat-autres',
            title: 'Autres packs',
            items: asPacks(packs.filter(p => !sousCategories.some(sc => packIn(sc)(p)))),
        },
    ];

    // --- Sections ---
    let sections;
    if (isPackView) {
        sections = selectedSousCategory
            ? [{ key: 'packs', title: selectedSousCategory.nom, items: asPacks(packs.filter(packIn(selectedSousCategory))) }]
            : packSections();
    } else if (isAllActive) {
        // « Tous les produits » : une seule grille (paginée), le tri par prix porte sur l'ensemble
        sections = [{
            key: 'tous',
            title: 'Tous les produits',
            items: filterAndSort([
                ...catalog.flatMap(group => group.produits).map(prod => ({ ...prod, _type: 'produit' })),
                ...packs.map(pack => ({ ...pack, _type: 'pack' })),
            ]),
        }];
    } else {
        const selectedIds = Array.isArray(selectedCategory)
            ? selectedCategory.map(c => c.id)
            : selectedCategory ? [selectedCategory.id] : [];
        const groups = selectedIds.length ? catalog.filter(g => selectedIds.includes(g.id)) : catalog;
        sections = groups.map(group => ({ key: 'cat-' + group.id, title: group.nom, items: asProducts(group.produits) }));
        // Packs liés affichés en tête (ex. packs son avant les enceintes), dépliés avec la première catégorie
        if (featuredSousCategories.length) {
            const featured = featuredSousCategories.map(sc => ({
                key: 'packs-' + sc.id,
                title: 'Packs ' + sc.nom.toLowerCase(),
                items: asPacks(packs.filter(packIn(sc))),
                defaultOpen: true,
            }));
            sections = [...featured, ...sections.map((s, i) => ({ ...s, defaultOpen: i === 0 }))];
        }
    }

    // Budget appliqué en dernier : les compteurs du filtre portent sur la vue avant ce filtre
    const viewItems = sections.flatMap(section => section.items);
    if (priceRange) {
        sections = sections.map(section => ({ ...section, items: section.items.filter(item => isInRange(item, priceRange)) }));
    }
    const visibleSections = sections.filter(section => section.items.length > 0);

    return {
        selectedCategory, setSelectedCategory,
        selectedSousCategory, setSelectedSousCategory,
        featuredSousCategories, clearFeaturedPacks,
        priceRange, setPriceRange,
        resetFilters,
        search, setSearch,
        sortByPrice, setSortByPrice,
        isAllActive, isPackView,
        sousCategoriesWithContent,
        viewItems,
        visibleSections,
        showSectionTitles: visibleSections.length > 1,
    };
}
