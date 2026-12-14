import React, { useState } from 'react';
import { ActiveTab } from '../types/uld';

interface TopBarProps {
  activeTab: ActiveTab;
  onSelectTab: (tab: ActiveTab) => void;
  onOpenAddUld: () => void;
}

const NAV_ITEMS: { id: ActiveTab; label: string }[] = [
  { id: 'flotte', label: 'Flotte ULD' },
  { id: 'mouvements', label: 'Mouvements' },
  { id: 'stats', label: 'Stats & Recherche' },
  { id: 'audit', label: "Journal d'audit" },
];

export const TopBar: React.FC<TopBarProps> = ({
  activeTab,
  onSelectTab,
  onOpenAddUld,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-light-surface-container-lowest border-b border-light-outline-variant">
      <div className="max-w-[1440px] mx-auto px-page-margin h-16 flex items-center justify-between gap-gutter-lg">
        <div className="flex items-center gap-gutter-xl">
          <button
            type="button"
            onClick={() => {
              onSelectTab('stats');
              setMobileMenuOpen(false);
            }}
            className="flex items-center gap-gutter-sm text-light-on-surface cursor-pointer whitespace-nowrap shrink-0"
          >
            <span className="inline-flex items-center justify-center w-9 h-9 rounded bg-light-primary text-light-on-primary">
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                luggage
              </span>
            </span>
            <span className="font-headline text-headline-md text-light-on-surface">
              AeroULD
            </span>
          </button>

          <nav aria-label="Navigation principale" className="hidden md:flex items-center gap-gutter-xs">
            {NAV_ITEMS.map((item) => {
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTab(item.id)}
                  aria-current={isActive ? 'page' : undefined}
                  className={`px-gutter-md py-gutter-sm rounded transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-light-surface-container-low text-light-primary'
                      : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                  }`}
                >
                  <span className="font-label text-label-lg">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-gutter-md shrink-0">
          <div className="hidden sm:flex items-center gap-gutter-xs px-gutter-md py-gutter-xs rounded-full bg-light-surface-container-low text-light-on-surface-variant whitespace-nowrap shrink-0">
            <span className="material-symbols-outlined text-[16px] text-light-primary" aria-hidden="true">
              badge
            </span>
            <span className="font-label text-label-sm">Superviseur · CDG</span>
          </div>

          <button
            type="button"
            onClick={onOpenAddUld}
            className="inline-flex items-center justify-center gap-gutter-sm px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-light-primary-container transition-colors duration-100 ease-out whitespace-nowrap shrink-0 cursor-pointer"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span className="font-label text-label-lg">Ajouter un ULD</span>
          </button>

          <button
            type="button"
            aria-label="Ouvrir le menu de navigation"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="md:hidden inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant text-light-on-surface hover:bg-light-surface-container-low cursor-pointer"
          >
            <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
              {mobileMenuOpen ? 'close' : 'menu'}
            </span>
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          aria-label="Navigation mobile"
          className="md:hidden border-t border-light-outline-variant bg-light-surface-container-lowest px-page-margin py-gutter-sm flex flex-col gap-gutter-xs"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectTab(item.id);
                  setMobileMenuOpen(false);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`w-full text-left px-gutter-md py-gutter-sm rounded transition-colors duration-100 ease-out cursor-pointer ${
                  isActive
                    ? 'bg-light-surface-container-low text-light-primary'
                    : 'text-light-on-surface-variant hover:bg-light-surface-container-low hover:text-light-on-surface'
                }`}
              >
                <span className="font-label text-label-lg">{item.label}</span>
              </button>
            );
          })}
        </nav>
      )}
    </header>
  );
};
