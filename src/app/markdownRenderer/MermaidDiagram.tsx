'use client';

import { useEffect, useId, useState } from 'react';
import mermaid from 'mermaid';
import styles from './MermaidDiagram.module.css';

let initialized = false;

export function MermaidDiagram({ chart }: { chart: string }) {
    const uid = useId().replace(/:/g, '');
    const [svg, setSvg] = useState('');
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        async function renderDiagram() {
            try {
                if (!initialized) {
                    mermaid.initialize({
                        startOnLoad: false,
                        theme: 'default',
                    });
                    initialized = true;
                }

                const { svg: renderedSvg } = await mermaid.render(`mermaid-${uid}`, chart.trim());
                if (!cancelled) {
                    setSvg(renderedSvg);
                    setError(null);
                }
            } catch (err) {
                if (!cancelled) {
                    setError(err instanceof Error ? err.message : 'Failed to render Mermaid diagram');
                }
            }
        }

        renderDiagram();
        return () => {
            cancelled = true;
        };
    }, [chart, uid]);

    if (error) {
        return <pre className={styles.error}>{error}</pre>;
    }

    return (
        <div
            className={styles.wrapper}
            dangerouslySetInnerHTML={{ __html: svg }}
        />
    );
}