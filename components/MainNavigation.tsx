'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import type { Navigation } from '@/payload-types';

type MenuItem = NonNullable<Navigation['headerMenu']>[number];
type MenuSection = NonNullable<MenuItem['dropdownSections']>[number];

export default function MainNavigation({ items }: { items: MenuItem[] }) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => () => {
    if (closeTimer.current) clearTimeout(closeTimer.current);
  }, []);

  function keepMenuOpen(label: string) {
    if (closeTimer.current) {
      clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpenMenu(label);
  }

  function scheduleMenuClose() {
    if (closeTimer.current) clearTimeout(closeTimer.current);
    closeTimer.current = setTimeout(() => setOpenMenu(null), 180);
  }

  return (
    <nav className={`main${mobileOpen ? ' mobile-open' : ''}`} aria-label="Main">
      <button
        className="mobile-nav-toggle"
        type="button"
        aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
        aria-expanded={mobileOpen}
        aria-controls="main-navigation-list"
        onClick={() => {
          setMobileOpen(!mobileOpen);
          setOpenMenu(null);
        }}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          {mobileOpen
            ? <path d="m6 6 12 12M18 6 6 18" />
            : <path d="M3 6h18M3 12h18M3 18h18" />}
        </svg>
      </button>
      <ul className="main-menu" id="main-navigation-list">
        {items.map((item, index) => {
          const submenuId = `submenu-${index}`;
          const isOpen = openMenu === item.label;
          const isAppealsMenu = item.label.toLowerCase().includes('appeal');
          const menuHeading = item.dropdownHeading?.trim() || (isAppealsMenu ? 'Appeals' : item.label);
          const featuredHeading = item.dropdownItemsHeading?.trim()
            || (isAppealsMenu ? 'Featured Appeals' : `Featured ${item.label}`);
          const sections: MenuSection[] = (item.dropdownSections || [])
            .filter((section) => section.links?.length);
          const hasSubmenu = Boolean(item.dropdownItems?.length || sections.length);
          const description = item.dropdownDescription?.trim() || (isAppealsMenu
            ? 'Aghosh UK appeals bring hope and change. Your donations provide education, healthcare, disaster relief, and community support. Together, we uplift lives and build a brighter future.'
            : `Explore our ${item.label.toLowerCase()} programmes and find a way to make a lasting difference.`);

          return (
            <li
              className={`nav-item${hasSubmenu ? ' has-submenu' : ''}${isOpen ? ' open' : ''}`}
              key={item.label}
              onMouseEnter={hasSubmenu ? () => keepMenuOpen(item.label) : undefined}
              onMouseLeave={hasSubmenu ? scheduleMenuClose : undefined}
              onFocus={() => {
                if (hasSubmenu) keepMenuOpen(item.label);
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget as Node | null)) scheduleMenuClose();
              }}
            >
              <div className="nav-link-row">
                <Link
                  href={item.url}
                  onClick={() => {
                    setMobileOpen(false);
                    setOpenMenu(null);
                  }}
                >
                  {item.label}
                </Link>
                {hasSubmenu && (
                  <button
                    className="nav-toggle"
                    type="button"
                    aria-label={`${isOpen ? 'Close' : 'Open'} ${item.label} submenu`}
                    aria-expanded={isOpen}
                    aria-controls={submenuId}
                    onClick={() => setOpenMenu(isOpen ? null : item.label)}
                  >
                    <span className="nav-caret" aria-hidden="true">⌄</span>
                  </button>
                )}
              </div>
              {hasSubmenu && (
                <div className="nav-submenu mega-menu" id={submenuId}>
                  <div className="mega-menu-inner">
                    <div className="mega-intro">
                      <h2>{menuHeading}</h2>
                      <p>{description}</p>
                    </div>
                    {item.dropdownItems && item.dropdownItems.length > 0 && (
                      <div className="mega-featured">
                        <h3>{featuredHeading}</h3>
                        <ul>
                          {item.dropdownItems.map((child) => (
                            <li key={child.label}>
                              <Link
                                href={child.url}
                                onClick={() => {
                                  setMobileOpen(false);
                                  setOpenMenu(null);
                                }}
                              >
                                {child.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {sections.map((section, sectionIndex) => (
                      <div className="mega-featured" key={section.id || `${section.heading}-${sectionIndex}`}>
                        <h3>{section.heading}</h3>
                        <ul>
                          {(section.links || []).map((child, childIndex) => (
                            <li key={child.id || `${child.label}-${childIndex}`}>
                              <Link
                                href={child.url}
                                onClick={() => {
                                  setMobileOpen(false);
                                  setOpenMenu(null);
                                }}
                              >
                                {child.label}
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
