import { getAllDocs } from "@/lib/docs";
import { redirect } from "next/navigation";
import { Suspense } from "react";

async function DocsIndexContent() {
    const docs = await getAllDocs();

    if (docs.length === 0) {
        return (
            <main className="docs-main">
                <p>No markdown content is found</p>
            </main>
        );
    }

    redirect(`/docs/${docs[0].slug}`);
}

export default function DocsIndexPage() {
    return (
        <Suspense fallback={<main className="docs-main"><p>Loading documents…</p></main>}>
            <DocsIndexContent />
        </Suspense>
    );
}