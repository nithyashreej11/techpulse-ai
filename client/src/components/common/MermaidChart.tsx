import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

mermaid.initialize({
  startOnLoad: false,
  theme: 'dark',
  securityLevel: 'loose',
  themeVariables: {
    darkMode: true,
    background: '#0d1117',
    primaryColor: '#6366f1',
    primaryTextColor: '#f8fafc',
    lineColor: '#38bdf8',
    secondaryColor: '#1e1b4b',
    tertiaryColor: '#1e293b'
  }
});

interface MermaidChartProps {
  chart: string;
}

export const MermaidChart: React.FC<MermaidChartProps> = ({ chart }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let isMounted = true;
    if (containerRef.current && chart) {
      const renderChart = async () => {
        try {
          const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
          const { svg } = await mermaid.render(id, chart);
          if (isMounted && containerRef.current) {
            containerRef.current.innerHTML = svg;
          }
        } catch (err) {
          console.warn('[Mermaid] Render failed for diagram:', err);
          if (isMounted && containerRef.current) {
            containerRef.current.innerHTML = `<pre class="text-xs text-rose-400 p-2 overflow-x-auto">${chart}</pre>`;
          }
        }
      };
      renderChart();
    }
    return () => {
      isMounted = false;
    };
  }, [chart]);

  return (
    <div
      ref={containerRef}
      className="p-4 my-4 bg-slate-900/90 rounded-xl border border-slate-800 flex justify-center items-center overflow-x-auto"
    />
  );
};
