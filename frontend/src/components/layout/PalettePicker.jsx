// @feature layout — Choix de la palette de couleurs (bouton de la navbar + petit menu de pastilles)
import { useEffect, useRef, useState } from 'react';
import { Palette, Check } from 'lucide-react';
import usePalette, { PALETTES } from '../../hooks/usePalette';
import styles from '../../styles/components/PalettePicker.module.css';

export default function PalettePicker({ buttonClassName = '' }) {
    const { palette, setPalette } = usePalette();
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);
    const buttonRef = useRef(null);

    // Fermeture : clic à côté ou Échap (le focus revient sur le bouton)
    useEffect(() => {
        if (!open) return undefined;
        const onDown = e => { if (!wrapRef.current?.contains(e.target)) setOpen(false); };
        const onKey = e => {
            if (e.key === 'Escape') {
                setOpen(false);
                buttonRef.current?.focus();
            }
        };
        document.addEventListener('mousedown', onDown);
        document.addEventListener('keydown', onKey);
        // Focus sur la palette en cours, pour choisir au clavier
        wrapRef.current?.querySelector('[aria-checked="true"]')?.focus();
        return () => {
            document.removeEventListener('mousedown', onDown);
            document.removeEventListener('keydown', onKey);
        };
    }, [open]);

    // Flèches haut / bas pour passer d'une palette à l'autre
    const onListKey = e => {
        if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        const items = [...wrapRef.current.querySelectorAll('[role="menuitemradio"]')];
        const i = items.indexOf(document.activeElement);
        const next = items[(i + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length];
        next?.focus();
    };

    return (
        <div className={styles.wrap} ref={wrapRef}>
            <button
                ref={buttonRef}
                type="button"
                className={buttonClassName}
                onClick={() => setOpen(o => !o)}
                aria-haspopup="menu"
                aria-expanded={open}
                aria-label="Choisir les couleurs du site"
                title="Couleurs"
            >
                <Palette size={22} strokeWidth={1.8} aria-hidden="true" />
            </button>

            {open && (
                <div className={styles.menu} role="menu" aria-label="Couleurs du site" onKeyDown={onListKey}>
                    <p className={styles.title}>Couleurs</p>
                    {PALETTES.map(p => {
                        const active = p.key === palette;
                        return (
                            <button
                                key={p.key}
                                type="button"
                                role="menuitemradio"
                                aria-checked={active}
                                className={`${styles.item} ${active ? styles.itemActive : ''}`}
                                onClick={() => setPalette(p.key)}
                            >
                                <span
                                    className={styles.swatch}
                                    style={{ background: `linear-gradient(135deg, ${p.colors[0]} 50%, ${p.colors[1]} 50%)` }}
                                    aria-hidden="true"
                                />
                                <span className={styles.label}>{p.label}</span>
                                {active && <Check size={16} className={styles.check} aria-hidden="true" />}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
