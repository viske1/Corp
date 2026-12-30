"use client";

import dynamic from "next/dynamic";

// The map library needs the browser: the demo is only loaded client side.
const BiiimMapDemo = dynamic(() => import("./BiiimMapDemo").then((m) => m.BiiimMapDemo), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#242a36] text-[13px] font-medium text-neutraldark-600">
      Chargement de la carte…
    </div>
  ),
});

// Full-width block of the biiim page holding the live map demo.
export function BiiimMapSection() {
  return (
    <section className="px-4 sm:px-6 py-16 sm:py-[112px]">
      <div className="max-w-[1104px] mx-auto mb-10 sm:mb-14">
        <h2 className="reveal text-[28px] sm:text-[32px] leading-[1.15] font-semibold tracking-[-0.8px] text-neutrallight-900 dark:text-neutraldark-900">
          La carte en direct, à essayer
        </h2>
        <p className="reveal mt-6 max-w-[720px] font-sans font-medium text-[15px] leading-[1.6] tracking-[-0.2px] text-neutrallight-700 dark:text-neutraldark-600">
          {"Une reconstitution de la vue carte de biiim avec des données fictives : affichez ou masquez les tournées, ouvrez leurs panneaux depuis les pastilles du bas, filtrez par tag, conducteur ou péage, et survolez les marqueurs pour le détail des étapes."}
        </p>
      </div>
      <div className="reveal relative mx-auto h-[min(820px,calc(100vh-96px))] min-h-[560px] max-w-[1440px] overflow-hidden rounded-[28px] sm:rounded-[40px] border border-neutrallight-300 dark:border-borderdark-900 shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)]">
        <BiiimMapDemo />
      </div>
    </section>
  );
}
