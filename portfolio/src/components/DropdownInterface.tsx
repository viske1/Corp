"use client";

import { useEffect, useId, useRef, useState } from "react";
import type { ReactNode } from "react";

// Repris de rapidTrigger (src/components/DropdownInterface.tsx), adapté au
// thème du portfolio et capable de s'ouvrir vers le haut.

interface DropdownInterfaceProps {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Côté d'ouverture par rapport au déclencheur. */
  placement?: "top" | "bottom";
  /** Alignement horizontal par rapport au déclencheur. */
  align?: "left" | "right" | "center";
  /**
   * Menu ouvert à l'intérieur d'un autre : il reste hors du registre, sans
   * quoi son ouverture fermerait le menu parent qui le contient.
   */
  nested?: boolean;
  /** Largeur et autres utilitaires du panneau. */
  className?: string;
  /**
   * Apparence du panneau (fond, bordure, arrondi, ombre, espacements), qui
   * remplace celle par défaut. L'animation d'entrée et de sortie reste la même.
   */
  skin?: string;
}

/** Apparence par défaut du panneau. */
export const DEFAULT_SKIN = `rounded-[32px] p-3 gap-2 flex flex-col
  backdrop-blur-[10px] backdrop-saturate-150
  border-[1px] border-neutrallight-300 dark:border-borderdark-900
  bg-neutrallight-100/85 dark:bg-inputdark-900/85
  shadow-[0_8px_24px_-6px_rgba(0,0,0,0.15)] dark:shadow-[0_8px_24px_-6px_rgba(0,0,0,0.6)]`;

/** Durée de la fermeture, à garder en phase avec dropdownWipeOut (globals.css). */
const DURATION = 220;

/*
 * Un seul menu ouvert à la fois : celui qui s'ouvre demande aux autres de se
 * fermer. Le registre est partagé par toutes les instances du composant.
 */
let openMenu: string | null = null;
const closers = new Map<string, () => void>();

const ALIGN_CLASSES = {
  left: "left-0",
  right: "right-0",
  center: "left-1/2 -translate-x-1/2",
};

/**
 * Menu déroulant : positionné au-dessus ou en dessous de son déclencheur,
 * animé en fade + scale + blur depuis le bord du déclencheur. Le contenu est
 * libre (slot). Le parent doit porter `relative`.
 */
export function DropdownInterface({
  open,
  onClose,
  children,
  placement = "bottom",
  align = "left",
  nested = false,
  className = "w-64",
  skin = DEFAULT_SKIN,
}: DropdownInterfaceProps) {
  const id = useId();
  const [mounted, setMounted] = useState(open);
  const [visible, setVisible] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);

  // Deux frames avant de basculer : à la première, le noeud vient d'être
  // inséré et n'a pas d'état de départ à animer.
  useEffect(() => {
    if (!open) {
      let timer = 0;
      const frame = requestAnimationFrame(() => {
        setVisible(false);
        timer = window.setTimeout(() => setMounted(false), DURATION);
      });
      return () => {
        cancelAnimationFrame(frame);
        clearTimeout(timer);
      };
    }

    let inner = 0;
    const outer = requestAnimationFrame(() => {
      setMounted(true);
      inner = requestAnimationFrame(() => setVisible(true));
    });

    return () => {
      cancelAnimationFrame(outer);
      cancelAnimationFrame(inner);
    };
  }, [open]);

  useEffect(() => {
    if (nested) return;

    closers.set(id, onClose);
    return () => {
      closers.delete(id);
      if (openMenu === id) openMenu = null;
    };
  }, [id, onClose, nested]);

  useEffect(() => {
    if (nested) return;

    if (!open) {
      if (openMenu === id) openMenu = null;
      return;
    }

    if (openMenu !== null && openMenu !== id) closers.get(openMenu)?.();
    openMenu = id;
  }, [open, id, nested]);

  // Échap ferme, ainsi qu'un clic en dehors du panneau et de son déclencheur.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (panelRef.current?.contains(target)) return;
      // Le déclencheur gère lui-même la bascule : l'ignorer évite
      // une fermeture suivie d'une réouverture immédiate.
      if ((target as HTMLElement).closest?.("[data-dropdown-trigger]")) return;
      onClose();
    };

    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("pointerdown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open, onClose]);

  if (!mounted) return null;

  const isTop = placement === "top";

  return (
    // Le padding transparent fait le pont entre le déclencheur et le panneau,
    // pour qu'un menu ouvert au survol ne se ferme pas en chemin.
    <div
      className={`absolute z-50 ${ALIGN_CLASSES[align]} ${
        isTop ? "bottom-full pb-2" : "top-full pt-2"
      }`}
    >
      <div
        ref={panelRef}
        role="menu"
        data-visible={visible}
        // opening : monté, pas encore visible (masqué, sans animation) ;
        // open : balayage d'apparition ; closing : balayage inverse.
        data-state={visible ? "open" : open ? "opening" : "closing"}
        data-placement={placement}
        className={`dropdown-interface ${className} ${skin} ${
          isTop ? "origin-bottom" : "origin-top"
        }
          transition-[opacity,scale,filter] duration-[120ms,200ms,200ms] ease-[cubic-bezier(0.4,0,0.2,1)] motion-reduce:transition-none
          ${visible ? "opacity-100 scale-100 blur-none" : "opacity-0 scale-95 blur-[6px]"}`}
      >
        {children}
      </div>
    </div>
  );
}
