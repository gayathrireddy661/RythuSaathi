import React from 'react';
import { ExternalLink, Scale, X } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const CompareBar: React.FC = () => {
  const { compareSlugs, schemes, clearCompare, localizeScheme, localizeCategory, localizeDoc, t } = useApp();
  const [open, setOpen] = React.useState(false);

  if (compareSlugs.length === 0) return null;

  const selected = schemes.filter((s) => compareSlugs.includes(s.slug));

  return (
    <>
      <div className="fixed bottom-4 left-1/2 z-40 flex w-[94%] max-w-2xl -translate-x-1/2 items-center justify-between gap-3 rounded-2xl border border-brand-700 bg-brand-900 px-4 py-3 text-white shadow-xl">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Scale className="h-5 w-5 text-brand-300" />
          <span>
            {selected.length} {t('selected_compare')}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setOpen(true)}
            className="rounded-xl bg-brand-500 px-4 py-2 text-sm font-bold text-white transition hover:bg-brand-400"
          >
            {t('compare')}
          </button>
          <button
            onClick={clearCompare}
            className="rounded-xl bg-brand-800 p-2 text-brand-200 hover:text-white"
            aria-label="Clear comparison"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-5xl overflow-auto rounded-2xl bg-white p-6 shadow-2xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-xl font-extrabold text-brand-950">{t('comparison_title')}</h2>
              <button
                onClick={() => setOpen(false)}
                className="rounded-xl border border-stone-200 p-2 text-stone-600 hover:bg-stone-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-stone-200 bg-cream-50">
                    <th className="p-3 font-bold text-stone-700">Attribute</th>
                    {selected.map((s) => (
                      <th key={s.slug} className="p-3 font-extrabold text-brand-900">
                        {s.short_name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  <tr>
                    <td className="p-3 font-semibold text-stone-600">{t('nav_schemes')}</td>
                    {selected.map((s) => (
                      <td key={s.slug} className="p-3">{localizeCategory(s.category)}</td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-stone-600">Summary</td>
                    {selected.map((s) => (
                      <td key={s.slug} className="p-3 text-stone-700">
                        {localizeScheme(s, 'simple_summary')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-stone-600">{t('key_benefits')}</td>
                    {selected.map((s) => (
                      <td key={s.slug} className="p-3 text-stone-700">
                        {localizeScheme(s, 'benefits')}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-stone-600">{t('nav_documents')}</td>
                    {selected.map((s) => (
                      <td key={s.slug} className="p-3">
                        <ul className="list-disc pl-4 text-xs text-stone-700">
                          {s.required_documents.map((d) => (
                            <li key={d.doc_key}>{localizeDoc(d).name}</li>
                          ))}
                        </ul>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-3 font-semibold text-stone-600">{t('official_website')}</td>
                    {selected.map((s) => (
                      <td key={s.slug} className="p-3">
                        <a
                          href={s.official_url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-brand-700 hover:underline"
                        >
                          Open <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
