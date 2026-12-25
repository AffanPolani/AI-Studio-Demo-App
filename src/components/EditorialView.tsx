import { ArrowRight } from 'lucide-react';
import {
  HERO_IMAGES,
  PRODUCTS,
  type FinishId,
  type Model3DId,
  type ProductItem,
} from '../data/storefront';
import { ProductPlate } from './ProductPlate';

interface EditorialViewProps {
  onSelectProduct: (product: ProductItem) => void;
  onQuickAdd: (product: ProductItem, finishId: FinishId) => void;
  onOpen3D: (modelId: Model3DId) => void;
  onOpenCompare: () => void;
}

export function EditorialView({
  onSelectProduct,
  onQuickAdd,
  onOpen3D,
  onOpenCompare,
}: EditorialViewProps) {
  const vessel = PRODUCTS.find((p) => p.id === 'monolith-stoneware-vessel')!;
  const lamp = PRODUCTS.find((p) => p.id === 'halo-desk-lamp')!;
  const tray = PRODUCTS.find((p) => p.id === 'datum-valet-tray')!;

  return (
    <main className="bg-[#FAF9F6] text-[#1C1917]">
      {/* Full-Width Lookbook Hero with Measured Scrim */}
      <section className="relative w-full h-[540px] md:h-[620px] overflow-hidden bg-[#1C1917]">
        <img
          src={HERO_IMAGES.editorialHero}
          alt="Curated stoneware pitcher, solid brass candleholder, and linen monograph on dark oak"
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover object-center"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/42 to-black/15"
        />

        <div className="absolute inset-x-0 bottom-0 max-w-[1360px] mx-auto px-5 md:px-10 pb-12 md:pb-16 text-[#F5F4F0]">
          <p className="text-xs tracking-wide text-[#E2DDD3] mb-3">
            Template 03 · Editorial Boutique Lookbook
          </p>
          <h1 className="font-serif text-[clamp(2.4rem,4.4vw,3.9rem)] font-normal leading-[1.06] tracking-tight max-w-2xl text-balance">
            Quiet objects arranged by light, material, and story.
          </h1>
          <p className="mt-4 text-[15px] leading-relaxed text-[#DDD8CE] max-w-lg">
            Crafted for seasonal capsule labels and design studios releasing
            six to eighteen pieces at a time. Replaces dense grid aisles with
            generous pacing and narrative chapters.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-5">
            <a
              href="#chapter-one"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F5F4F0] text-[#1C1917] text-sm font-medium hover:bg-white transition-colors whitespace-nowrap"
            >
              Read Capsule 04
              <ArrowRight className="w-4 h-4" />
            </a>
            <button
              type="button"
              onClick={onOpenCompare}
              className="py-2 text-sm font-medium text-[#F5F4F0] underline underline-offset-4 decoration-white/40 hover:decoration-white transition-colors whitespace-nowrap cursor-pointer"
            >
              Compare Templates
            </button>
          </div>
        </div>
      </section>

      {/* Chapter 1: Asymmetric Story Diptych */}
      <section
        id="chapter-one"
        className="max-w-[1360px] mx-auto px-5 md:px-10 py-16 md:py-24"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-7">
            <button
              type="button"
              onClick={() => onSelectProduct(vessel)}
              className="block w-full overflow-hidden rounded-xl bg-[#ECEAE4] group cursor-pointer"
            >
              <ProductPlate product={vessel} aspectClass="aspect-[4/3]" />
            </button>
          </div>

          <div className="lg:col-span-5">
            <p className="text-xs text-[#6E675E] mb-3 font-mono">
              01. Earth & Kiln · {vessel.sku}
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-normal tracking-tight leading-tight text-balance">
              {vessel.name}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#524C44]">
              {vessel.story}
            </p>
            <div className="mt-6 pt-5 border-t border-black/10 flex items-center justify-between gap-4">
              <span className="text-xl font-medium tabular-nums">
                ${vessel.price.toLocaleString()}
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectProduct(vessel)}
                  className="text-sm font-medium text-[#4A3728] underline underline-offset-4 decoration-[#4A3728]/35 hover:decoration-[#4A3728] cursor-pointer"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => onQuickAdd(vessel, vessel.finishes[0])}
                  className="px-4 py-2 rounded-lg bg-[#4A3728] text-[#FAF9F6] text-xs font-medium hover:bg-[#3A2B1F] transition-colors cursor-pointer"
                >
                  Add to Bag
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Chapter 2: Reversed Diptych */}
      <section className="max-w-[1360px] mx-auto px-5 md:px-10 py-14 md:py-20 border-t border-black/8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
          <div className="lg:col-span-5 order-2 lg:order-1">
            <p className="text-xs text-[#6E675E] mb-3 font-mono">
              02. Diffused Light · {lamp.sku}
            </p>
            <h2 className="font-serif text-3xl md:text-4xl font-normal tracking-tight leading-tight text-balance">
              {lamp.name}
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-[#524C44]">
              {lamp.story}
            </p>
            <div className="mt-6 pt-5 border-t border-black/10 flex items-center justify-between gap-4">
              <span className="text-xl font-medium tabular-nums">
                ${lamp.price.toLocaleString()}
              </span>
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => onSelectProduct(lamp)}
                  className="text-sm font-medium text-[#4A3728] underline underline-offset-4 decoration-[#4A3728]/35 hover:decoration-[#4A3728] cursor-pointer"
                >
                  Details
                </button>
                <button
                  type="button"
                  onClick={() => onQuickAdd(lamp, lamp.finishes[0])}
                  className="px-4 py-2 rounded-lg bg-[#4A3728] text-[#FAF9F6] text-xs font-medium hover:bg-[#3A2B1F] transition-colors cursor-pointer"
                >
                  Add to Bag
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 order-1 lg:order-2">
            <button
              type="button"
              onClick={() => onSelectProduct(lamp)}
              className="block w-full overflow-hidden rounded-xl bg-[#ECEAE4] group cursor-pointer"
            >
              <ProductPlate product={lamp} aspectClass="aspect-[4/3]" />
            </button>
          </div>
        </div>
      </section>

      {/* Capsule Edition Index List (Clean editorial table — no card boxes) */}
      <section className="max-w-[1360px] mx-auto px-5 md:px-10 py-16 md:py-20 border-t border-black/8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs text-[#6E675E] mb-1.5">Complete Drop</p>
            <h2 className="font-serif text-2xl md:text-3xl font-normal tracking-tight">
              Capsule 04 Index
            </h2>
          </div>
          <p className="text-sm text-[#6E675E]">
            Also pairing with the {tray.name} for desk studies.
          </p>
        </div>

        <div className="divide-y divide-black/10 border-t border-b border-black/10">
          {PRODUCTS.map((item, idx) => (
            <div
              key={item.id}
              className="py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-black/[0.02] px-2 -mx-2 rounded-lg transition-colors"
            >
              <div className="flex items-baseline gap-5">
                <span className="text-xs font-mono text-[#7C756C] tabular-nums w-6">
                  0{idx + 1}
                </span>
                <div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item)}
                    className="font-serif text-xl text-[#1C1917] hover:text-[#4A3728] transition-colors cursor-pointer text-left"
                  >
                    {item.name}
                  </button>
                  <p className="text-xs text-[#6E675E] mt-0.5">
                    {item.category}
                    <span aria-hidden="true"> · </span>
                    <span className="font-mono">{item.sku}</span>
                    {item.has3D && (
                      <>
                        <span aria-hidden="true"> · </span>
                        <button
                          type="button"
                          onClick={() => onOpen3D(item.has3D!)}
                          className="text-[#4A3728] font-medium hover:underline underline-offset-2 cursor-pointer"
                        >
                          Open 3D preview
                        </button>
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-6 pl-11 sm:pl-0 shrink-0">
                <span className="text-sm font-mono tabular-nums text-[#1C1917]">
                  ${item.price.toLocaleString()}
                </span>
                <button
                  type="button"
                  onClick={() => onQuickAdd(item, item.finishes[0])}
                  className="text-xs font-semibold text-[#4A3728] hover:underline underline-offset-4 whitespace-nowrap cursor-pointer"
                >
                  Add to Bag
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
