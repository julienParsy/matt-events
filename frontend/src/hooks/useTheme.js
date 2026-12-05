// @feature layout
import { useCallback, useSyncExternalStore } from 'react';

/**
 * Thème clair / sombre, porté par l'attribut data-theme de <html>.
 * - Le script de index.html le pose avant le premier affichage (pas de flash).
 * - Sombre par défaut (même si le système est en clair) ; le choix du visiteur est mémorisé.
 * Usage : const { theme, toggleTheme } = useTheme();
 */
const STORAGE_KEY = 'theme';
const root = document.documentElement;

function applyTheme(theme) {
    root.dataset.theme = theme;
}

function subscribe(callback) {
    const observer = new MutationObserver(callback);
    observer.observe(root, { attributes: true, attributeFilter: ['data-theme'] });
    return () => observer.disconnect();
}

const getSnapshot = () => (root.dataset.theme === 'light' ? 'light' : 'dark');

export default function useTheme() {
    const theme = useSyncExternalStore(subscribe, getSnapshot);

    const setTheme = useCallback(next => {
        applyTheme(next);
        try {
            localStorage.setItem(STORAGE_KEY, next);
        } catch {
            /* stockage indisponible : le choix vaut pour la session */
        }
    }, []);

    const toggleTheme = useCallback(() => {
        setTheme(getSnapshot() === 'dark' ? 'light' : 'dark');
    }, [setTheme]);

    return { theme, setTheme, toggleTheme };
}
