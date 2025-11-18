'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import clsx from 'clsx';

const navItems = [
  { href: '/', label: 'Home', icon: '🏠' },
  { href: '/pipeline', label: 'Pipeline', icon: '📊' },
  { href: '/accounts', label: 'Accounts', icon: '🏢' },
  { href: '/contacts', label: 'Contacts', icon: '👥' },
  { href: '/sequences', label: 'Sequences', icon: '🔄' },
  { href: '/inbox', label: 'Inbox', icon: '📬' },
];

export function Navigation() {
  const pathname = usePathname();

  return (
    <nav className="w-64 bg-white border-r border-gray-200 p-4">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-primary-600">CRM Studio</h1>
      </div>

      <ul className="space-y-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={clsx(
                  'flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors',
                  isActive
                    ? 'bg-primary-50 text-primary-700 font-medium'
                    : 'text-gray-700 hover:bg-gray-100'
                )}
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
