// @feature layout
import { useCallback, useSyncExternalStore } from 'react';

/**
 * Palette de couleurs du site, portée par l'attribut data-palette de <html>
 * (les couleurs sont dans styles/_variables.css). Le script de index.html la pose avant le premier affichage.
 * Usage : const { palette, setPalette } = usePalette();
 */
export const PALETTES = [
    { key: 'neon', label: 'Néon', colors: ['#646cff', '#308546'] },
    { key: 'rouge', label: 'Rouge', colors: ['#f43f5e', '#be123c'] },
    { key: 'ocean', label: 'Océan', colors: ['#3b82f6', '#0e7490'] },
    { key: 'sunset', label: 'Sunset', colors: ['#f97316', '#db2777'] },
    { key: 'emeraude', label: 'Émeraude', colors: ['#10b981', '#0f766e'] },
];
export const DEFAULT_PALETTE = 'neon';

const STORAGE_KEY = 'palette';
const root = document.documentElement;

function subscribe(callback) {
    const observer = new MutationObserver(callback);
    observer.observe(root, { attributes: true, attributeFilter: ['data-palette'] });
    return () => observer.disconnect();
}

const getSnapshot = () => {
    const p = root.dataset.palette;
    return PALETTES.some(x => x.key === p) ? p : DEFAULT_PALETTE;
};

export default function usePalette() {
    const palette = useSyncExternalStore(subscribe, getSnapshot);

    const setPalette = useCallback(next => {
        root.dataset.palette = next;
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            /* stockage indisponible : le choix vaut pour la session */
        }
    }, []);

    return { palette, setPalette };
}
