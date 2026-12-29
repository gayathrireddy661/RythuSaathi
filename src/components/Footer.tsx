import React from 'react';
import { Link } from 'react-router-dom';
import { ExternalLink, ShieldAlert, Sprout } from 'lucide-react';
import { useApp } from '../context/AppContext';

export const Footer: React.FC = () => {
  const { t } = useApp();

  return (
    <footer className="mt-16 border-t border-brand-100 bg-brand-950 text-brand-100">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
                <Sprout className="h-6 w-6" />
              </div>
              <div>
                <p className="text-lg font-extrabold text-white">{t('brand')}</p>
                <p className="text-xs text-brand-300">{t('brand_sub')}</p>
              </div>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-brand-200/90">
              {t('tagline')} {t('hero_desc')}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-300">{t('quick_links')}</h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link to="/schemes" className="hover:text-white">{t('nav_schemes')}</Link></li>
              <li><Link to="/eligibility" className="hover:text-white">{t('nav_eligibility')}</Link></li>
              <li><Link to="/documents" className="hover:text-white">{t('nav_documents')}</Link></li>
              <li><Link to="/guide" className="hover:text-white">{t('nav_guide')}</Link></li>
              <li><Link to="/assistant" className="hover:text-white">{t('nav_assistant')}</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-brand-300">
              {t('official_portals')}
            </h3>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a href="https://pmkisan.gov.in/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">
                  PM-KISAN Portal <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a href="https://pmfby.gov.in/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">
                  PMFBY Crop Insurance <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a href="https://www.myscheme.gov.in/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">
                  myScheme India <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <a href="https://locator.csccloud.in/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 hover:text-white">
                  {t('find_csc')} <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 rounded-xl border border-brand-800 bg-brand-900/60 p-4 text-xs leading-relaxed text-brand-200">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-harvest-500" />
            <div>
              <strong className="text-white">{t('disclaimer_label')}:</strong> {t('disclaimer_full')}
            </div>
          </div>
        </div>

        <p className="mt-6 text-center text-xs text-brand-400">
          © {new Date().getFullYear()} {t('brand')} • {t('footer_copy')}
        </p>
      </div>
    </footer>
  );
};
