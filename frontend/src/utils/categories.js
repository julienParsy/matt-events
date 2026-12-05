// @feature catalogue, categories
// Identifiants lisibles pour les onglets de la boutique (adresse /shop?cat=...)

export const PACKS_KEY = 'packs';

/** "Lyres & Scanners" → "lyres-scanners", "Machines à fumée" → "machines-a-fumee" */
export function slugify(name) {
    return String(name || '')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

/**
 * Lien vers un ou plusieurs onglets : shopLink('son-video'), shopLink(['projecteurs', 'lyres-scanners']).
 * packs (facultatif) : sous-catégories de packs affichées en tête, ex. shopLink('son-video', 'son')
 */
export function shopLink(slugs, packs) {
    const list = [].concat(slugs || []).filter(Boolean);
    if (!list.length) return '/shop';
    const packList = [].concat(packs || []).filter(Boolean);
    return `/shop?cat=${list.join(',')}` + (packList.length ? `&packs=${packList.join(',')}` : '');
}
