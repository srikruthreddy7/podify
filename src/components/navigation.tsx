'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion } from 'framer-motion';
import { HomeIcon, SearchIcon, SettingsIcon } from './icons';

const navItems = [
  { name: 'Library', href: '/library', Icon: HomeIcon },
  { name: 'Discover', href: '/discover', Icon: SearchIcon },
  { name: 'Settings', href: '/settings', Icon: SettingsIcon },
];

export function Navigation() {
  const pathname = usePathname();
  const isEpisodePage = pathname?.startsWith('/episode/');

  return (
    <>
      {/* Desktop Sidebar */}
      <nav className="hidden md:flex fixed left-0 top-0 bottom-0 w-64 bg-background-secondary border-r border-surface flex-col p-6 z-40">
        {/* Logo */}
        <Link href="/library" className="mb-8">
          <h1 className="text-2xl font-display font-bold gradient-text">
            Podcast Assist
          </h1>
        </Link>

        {/* Navigation Items */}
        <div className="space-y-2">
          {navItems.map(({ name, href, Icon }) => {
            const isActive = pathname === href;

            return (
              <Link
                key={href}
                href={href}
                className={`
                  flex items-center gap-4 px-4 py-3 rounded-lg transition-all
                  ${
                    isActive
                      ? 'bg-gradient-primary text-white'
                      : 'text-text-secondary hover:text-text-primary hover:bg-surface'
                  }
                `}
              >
                <Icon className="w-6 h-6" solid={isActive} />
                <span className="font-medium">{name}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile Bottom Navigation */}
      {!isEpisodePage && (
        <nav
          className="md:hidden fixed bottom-0 left-0 right-0 bg-background-secondary border-t border-surface z-50"
          style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
        >
        <div className="flex justify-around items-center h-16 px-2">
          {navItems.map(({ name, href, Icon }) => {
            const isActive = pathname === href;

            return (
              <Link
                key={href}
                href={href}
                className="flex flex-col items-center justify-center flex-1 h-full relative"
              >
                {isActive && (
                  <motion.div
                    layoutId="activeTab"
                    className="absolute inset-x-2 top-0 h-1 bg-gradient-primary rounded-full"
                    transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                  />
                )}
                <Icon
                  className={`w-6 h-6 ${
                    isActive ? 'text-primary' : 'text-text-secondary'
                  }`}
                  solid={isActive}
                />
                <span
                  className={`text-xs mt-1 ${
                    isActive ? 'text-primary font-medium' : 'text-text-secondary'
                  }`}
                >
                  {name}
                </span>
              </Link>
            );
          })}
        </div>
      </nav>
      )}
    </>
  );
}
