// @feature catalogue — Boutique
import React, { useEffect, useState } from 'react';
import ProductCard from '../components/catalog/ProductCard';
import PackCard from '../components/catalog/PackCard';
import CatalogBrowser from '../components/catalog/CatalogBrowser';
import { CatalogSearch } from '../components/catalog/CatalogSearch';
import useCatalogView from '../hooks/useCatalogView';
import { Seo } from '../components/layout/Seo';
import { PACKS_KEY } from '../utils/categories';
import styles from '../styles/components/CategoryList.module.css';
import { fetchGroupedCatalog, fetchCategories } from '../services/api';
import axiosInstance from '../services/axiosInstance';

export default function ShopPage({ cart, setCart }) {
    const [catalog, setCatalog] = useState([]);
    const [packs, setPacks] = useState([]);
    const [categories, setCategories] = useState([]);
    const [sousCategories, setSousCategories] = useState([]);
    const [loading, setLoading] = useState(true);

    // Onglet, budget (dans l'adresse), recherche, tri et sections : logique partagée avec l'admin
    const view = useCatalogView({ categories, catalog, packs, sousCategories });

    // --- Chargement initial ---
    useEffect(() => {
        fetchAll();
    }, []);

    const fetchAll = async () => {
        try {
            const [catData, catalogData, packsRes, sousCatRes] = await Promise.all([
                fetchCategories(),
                fetchGroupedCatalog(),
                axiosInstance.get('/packs'),
                axiosInstance.get('/sous-categories')
            ]);
            setCategories(catData);
            setCatalog(catalogData);
            setPacks(packsRes.data);
            setSousCategories(sousCatRes.data);
        } catch (err) {
            console.error('Erreur chargement shop', err);
        } finally {
            setLoading(false);
        }
    };

    // --- Ajout au panier ---
    const handleAddProduct = produit => {
        setCart(prev => {
            const existing = prev.find(item => item.id === produit.id && item.type !== 'pack');
            if (existing) {
                return prev.map(item =>
                    item.id === produit.id && item.type !== 'pack'
                        ? { ...item, quantite: item.quantite + 1 }
                        : item
                );
            }
            return [...prev, { ...produit, quantite: 1, type: 'produit' }];
        });
    };

    const handleAddPack = pack => {
        setCart(prev => {
            const existing = prev.find(item => item.id === pack.id && item.type === 'pack');
            if (existing) {
                return prev.map(item =>
                    item.id === pack.id && item.type === 'pack'
                        ? { ...item, quantite: item.quantite + 1 }
                        : item
                );
            }
            return [...prev, { ...pack, quantite: 1, type: 'pack' }];
        });
    };

    // Titre de la page selon la ou les catégories affichées (référencement et onglet du navigateur)
    const selected = view.selectedCategory;
    let seo = null;
    if (selected === PACKS_KEY) {
        seo = {
            title: "Packs son et lumière clé en main – Matt'events",
            description: "Packs prêts à l'emploi pour vos soirées, mariages et événements : sonorisation, lumière, vidéo.",
        };
    } else if (selected) {
        const noms = [].concat(selected).map(c => c.nom).join(', ');
        seo = {
            title: `${noms} : location – Matt'events`,
            description: `Location ${noms.toLowerCase()} pour vos événements, près de Lille. Composez votre demande en ligne.`,
        };
    }

    const productCount = catalog.reduce((n, group) => n + group.produits.length, 0);

    // --- Rendu ---
    return (
        <div className={styles.shopPage}>
            {seo && <Seo title={seo.title} description={seo.description} />}

            <header className={styles.shopHeader}>
                <div className={styles.shopHeaderText}>
                    <p className={styles.shopEyebrow}>Location son & lumière</p>
                    <h1 className={styles.shopTitle}>Boutique</h1>
                    {productCount > 0 && (
                        <p className={styles.shopSubtitle}>
                            {productCount} produits et {packs.length} packs à louer pour vos événements
                        </p>
                    )}
                </div>
                <div className={styles.shopHeaderSearch}>
                    <CatalogSearch search={view.search} setSearch={view.setSearch} />
                </div>
            </header>

            <CatalogBrowser
                categories={categories}
                catalog={catalog}
                packs={packs}
                view={view}
                loading={loading}
                renderItem={item =>
                    item._type === 'pack' ? (
                        <PackCard key={'pack-' + item.id} pack={item} onAddPack={handleAddPack} cart={cart} />
                    ) : (
                        <ProductCard key={'prod-' + item.id} produit={item} cart={cart} onAdd={handleAddProduct} />
                    )
                }
            />
        </div>
    );
}
