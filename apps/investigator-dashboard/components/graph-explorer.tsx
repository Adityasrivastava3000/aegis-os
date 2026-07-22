"use client";

import { useEffect, useRef } from "react";
import cytoscape from "cytoscape";

interface GraphNode {
  id: string;
  label: string;
  type: string;
  risk?: number;
}

interface GraphEdge {
  source: string;
  target: string;
  label: string;
}

interface GraphExplorerProps {
  graphData?: {
    nodes: GraphNode[];
    edges: GraphEdge[];
  };
  onSelectNode: (id: string | null) => void;
}

export default function GraphExplorer({ graphData, onSelectNode }: GraphExplorerProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  useEffect(() => {
    if (!containerRef.current || !graphData) return;

    // Convert data to cytoscape element format
    const cyNodes = graphData.nodes.map((node) => ({
      data: {
        id: node.id,
        label: node.label,
        type: node.type,
        risk: node.risk || 0,
      },
    }));

    const cyEdges = graphData.edges.map((edge, i) => ({
      data: {
        id: `e-${i}`,
        source: edge.source,
        target: edge.target,
        label: edge.label,
      },
    }));

    // Initialize Cytoscape
    const cy = cytoscape({
      container: containerRef.current,
      elements: [...cyNodes, ...cyEdges],
      style: [
        {
          selector: "node",
          style: {
            "background-color": (ele: cytoscape.NodeSingular) => {
              const risk = ele.data("risk");
              if (risk >= 0.8) return "hsl(0, 100%, 50%)"; // Critical Red
              if (risk >= 0.5) return "hsl(35, 100%, 50%)"; // Warning Amber
              if (ele.data("type") === "Citizen") return "hsl(210, 100%, 50%)"; // Citizen Blue
              return "hsl(180, 100%, 45%)"; // Safe Greenish Cyan
            },
            label: "data(label)",
            "color": "#fff",
            "font-size": "9px",
            "text-valign": "center",
            "text-halign": "center",
            width: "36px",
            height: "36px",
            "border-width": "2px",
            "border-color": "rgba(255,255,255,0.2)",
          },
        },
        {
          selector: "edge",
          style: {
            width: 2,
            "line-color": "rgba(255, 255, 255, 0.15)",
            "target-arrow-color": "rgba(255, 255, 255, 0.15)",
            "target-arrow-shape": "triangle",
            "curve-style": "bezier",
            label: "data(label)",
            "font-size": "7px",
            "color": "#9ca3af",
            "text-background-opacity": 0.7,
            "text-background-color": "hsl(224, 71%, 4%)",
            "text-background-padding": "2px",
          },
        },
        {
          selector: "node:selected",
          style: {
            "border-color": "hsl(210, 100%, 50%)",
            "border-width": "4px",
          },
        },
      ],
      layout: {
        name: "grid", // Grid layout is stable and fast for demo runs
        padding: 30,
      },
    });

    cyRef.current = cy;

    // Listen to node selection events
    cy.on("select", "node", (event) => {
      const node = event.target;
      onSelectNode(node.id());
    });

    cy.on("unselect", "node", () => {
      onSelectNode(null);
    });

    return () => {
      if (cyRef.current) {
        cyRef.current.destroy();
      }
    };
  }, [graphData, onSelectNode]);

  return (
    <div className="w-full h-full min-h-[300px] relative bg-black/20">
      <div ref={containerRef} className="absolute inset-0" />
    </div>
  );
}
