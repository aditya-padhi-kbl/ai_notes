// src/components/DocsNav.tsx
'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { DocMeta } from '@/lib/docs';

export function DocsNav({ docs }: { docs: DocMeta[] }) {
    const pathname = usePathname();

    return (
        <nav className="docs-sidebar" aria-label="Documentation files">
            <div className="docs-sidebar-title">Documents</div>
            <ul className="docs-nav-list">
                {docs.map((doc) => {
                    const href = `/docs/${doc.slug}`;
                    const isActive = pathname === href;

                    return (
                        <li key={doc.slug}>
                            <Link
                                title={doc.title}
                                href={href}
                                className={`docs-nav-link ${isActive ? 'is-active' : ''}`}
                            >
                                {doc.title}
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}