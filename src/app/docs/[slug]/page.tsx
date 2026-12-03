import { DocsNav } from '@/app/components/DocsNav';
import { MarkdownRenderer } from '@/app/markdownRenderer/Markdownrender';
import { getAllDocs, getDocContentBySlug } from '@/lib/docs';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

async function DocSlugContent({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    const { slug } = await params;
    const [docs, content] = await Promise.all([
        getAllDocs(),
        getDocContentBySlug(slug),
    ]);

    if (!content) notFound();
    const doc = docs.find(item => item.slug === slug)
    return (
        <div className="docs-layout">
            <DocsNav docs={docs} />
            <main className="docs-main">
                <h1>{doc?.title}</h1>
                <hr />
                <MarkdownRenderer content={content} />
            </main>
        </div>
    );
}

export default function DocSlugPage({
    params,
}: {
    params: Promise<{ slug: string }>;
}) {
    return (
        <Suspense fallback={<main className="docs-main">Loading document…</main>}>
            <DocSlugContent params={params} />
        </Suspense>
    );
}