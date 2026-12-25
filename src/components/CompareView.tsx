import { useState } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  TEMPLATE_COMPARISON,
  recommendTemplate,
  type RecommendationAnswers,
  type TemplateRoute,
} from '../data/storefront';

interface CompareViewProps {
  onOpenTemplate: (route: TemplateRoute) => void;
}

export function CompareView({ onOpenTemplate }: CompareViewProps) {
  const [answers, setAnswers] = useState<RecommendationAnswers>({
    skuCount: 'few',
    priority: 'visual3d',
    tone: 'dramatic',
  });

  const rec = recommendTemplate(answers);

  return (
    <main className="bg-[#F6F5F2] text-[#18181B]">
      <section className="max-w-[1360px] mx-auto px-5 md:px-10 pt-12 md:pt-16 pb-12">
        <p className="text-xs text-[#6B6E75] mb-3">Architecture Guide</p>
        <h1 className="font-serif text-[clamp(2.25rem,3.8vw,3.4rem)] font-medium leading-[1.08] tracking-tight max-w-2xl text-balance">
          Match the storefront template to each customer.
        </h1>
        <p className="mt-4 text-[15px] leading-relaxed text-[#52545B] max-w-xl">
          One flexible commerce platform can serve very different brands. Choose
          between broad catalog speed, real-time 3D flagship inspection, or
          narrative editorial drops depending on catalog depth and buying intent.
        </p>
      </section>

      {/* Interactive Template Recommender */}
      <section className="max-w-[1360px] mx-auto px-5 md:px-10 pb-14">
        <div className="rounded-xl bg-white border border-black/8 p-6 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-8 space-y-6">
              <div>
                <h2 className="text-lg font-semibold tracking-tight">
                  Quick Template Finder
                </h2>
                <p className="text-sm text-[#5A5D64] mt-0.5">
                  Select a customer profile to highlight the best-fitting layout.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-xs font-medium text-[#6B6E75] mb-2.5">
                    01. Product Count
                  </p>
                  <div className="flex flex-col gap-2">
                    {(
                      [
                        ['many', 'Large catalog (25–500+)'],
                        ['few', 'Focused lineup (1–5)'],
                        ['capsule', 'Seasonal drop (6–18)'],
                      ] as Array<[RecommendationAnswers['skuCount'], string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, skuCount: id }))}
                        className={`text-left px-3.5 py-2.5 rounded-lg text-sm border transition-colors cursor-pointer ${
                          answers.skuCount === id
                            ? 'bg-[#18181B] text-white border-[#18181B]'
                            : 'bg-[#FAF9F6] text-[#18181B] border-black/8 hover:border-black/25'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#6B6E75] mb-2.5">
                    02. Buying Priority
                  </p>
                  <div className="flex flex-col gap-2">
                    {(
                      [
                        ['speed', 'Fast filter & checkout'],
                        ['visual3d', '3D angles & finishes'],
                        ['story', 'Lookbook & narrative'],
                      ] as Array<[RecommendationAnswers['priority'], string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, priority: id }))}
                        className={`text-left px-3.5 py-2.5 rounded-lg text-sm border transition-colors cursor-pointer ${
                          answers.priority === id
                            ? 'bg-[#18181B] text-white border-[#18181B]'
                            : 'bg-[#FAF9F6] text-[#18181B] border-black/8 hover:border-black/25'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-[#6B6E75] mb-2.5">
                    03. Brand Atmosphere
                  </p>
                  <div className="flex flex-col gap-2">
                    {(
                      [
                        ['crisp', 'Clean gallery grid'],
                        ['dramatic', 'Dark studio stage'],
                        ['warm', 'Warm editorial paper'],
                      ] as Array<[RecommendationAnswers['tone'], string]>
                    ).map(([id, label]) => (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setAnswers((a) => ({ ...a, tone: id }))}
                        className={`text-left px-3.5 py-2.5 rounded-lg text-sm border transition-colors cursor-pointer ${
                          answers.tone === id
                            ? 'bg-[#18181B] text-white border-[#18181B]'
                            : 'bg-[#FAF9F6] text-[#18181B] border-black/8 hover:border-black/25'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-4 rounded-xl bg-[#F2F1EC] p-6 flex flex-col justify-between min-h-[220px]">
              <div>
                <p className="text-xs text-[#6B6E75] mb-1.5">Recommended Fit</p>
                <h3 className="font-serif text-2xl font-medium tracking-tight text-[#18181B]">
                  {rec.title}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-[#4F5259]">
                  {rec.reason}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenTemplate(rec.route)}
                className="mt-6 inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-lg bg-[#1F4E46] text-white text-sm font-medium hover:bg-[#173D36] transition-colors cursor-pointer"
              >
                Open {rec.title}
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Side-by-Side Comparison Matrix */}
      <section className="max-w-[1360px] mx-auto px-5 md:px-10 pb-20">
        <div className="overflow-x-auto bg-white rounded-xl border border-black/8">
          <table className="w-full min-w-[720px] text-left border-collapse">
            <thead>
              <tr className="border-b border-black/10">
                <th className="py-5 px-6 text-xs font-medium text-[#6B6E75] w-[22%]">
                  Dimension
                </th>
                <th
                  className={`py-5 px-6 text-sm font-semibold w-[26%] ${
                    rec.route === 'catalog' ? 'bg-[#1F4E46]/[0.05] text-[#1F4E46]' : ''
                  }`}
                >
                  01. Multi-SKU Catalog
                </th>
                <th
                  className={`py-5 px-6 text-sm font-semibold w-[26%] ${
                    rec.route === 'showcase' ? 'bg-[#1F4E46]/[0.05] text-[#1F4E46]' : ''
                  }`}
                >
                  02. 3D Flagship Showcase
                </th>
                <th
                  className={`py-5 px-6 text-sm font-semibold w-[26%] ${
                    rec.route === 'editorial' ? 'bg-[#1F4E46]/[0.05] text-[#1F4E46]' : ''
                  }`}
                >
                  03. Editorial Boutique
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-black/8 text-sm">
              {TEMPLATE_COMPARISON.map((row) => (
                <tr key={row.criterion}>
                  <td className="py-4 px-6 font-medium text-[#18181B]">
                    {row.criterion}
                  </td>
                  <td
                    className={`py-4 px-6 text-[#4F5259] ${
                      rec.route === 'catalog' ? 'bg-[#1F4E46]/[0.03]' : ''
                    }`}
                  >
                    {row.catalog}
                  </td>
                  <td
                    className={`py-4 px-6 text-[#4F5259] ${
                      rec.route === 'showcase' ? 'bg-[#1F4E46]/[0.03]' : ''
                    }`}
                  >
                    {row.showcase}
                  </td>
                  <td
                    className={`py-4 px-6 text-[#4F5259] ${
                      rec.route === 'editorial' ? 'bg-[#1F4E46]/[0.03]' : ''
                    }`}
                  >
                    {row.editorial}
                  </td>
                </tr>
              ))}
              <tr>
                <td className="py-5 px-6 text-xs text-[#6B6E75]">Live Preview</td>
                <td className="py-5 px-6">
                  <button
                    type="button"
                    onClick={() => onOpenTemplate('catalog')}
                    className="text-xs font-semibold text-[#18181B] underline underline-offset-4 hover:text-[#1F4E46] cursor-pointer"
                  >
                    View Catalog Template
                  </button>
                </td>
                <td className="py-5 px-6">
                  <button
                    type="button"
                    onClick={() => onOpenTemplate('showcase')}
                    className="text-xs font-semibold text-[#18181B] underline underline-offset-4 hover:text-[#1F4E46] cursor-pointer"
                  >
                    View 3D Showcase
                  </button>
                </td>
                <td className="py-5 px-6">
                  <button
                    type="button"
                    onClick={() => onOpenTemplate('editorial')}
                    className="text-xs font-semibold text-[#18181B] underline underline-offset-4 hover:text-[#1F4E46] cursor-pointer"
                  >
                    View Editorial Boutique
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
