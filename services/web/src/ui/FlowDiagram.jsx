import { useId } from 'react';
import { NODE_HEIGHT, NODE_WIDTH } from '../content/architecture.js';

// Distance from a node centre to its box edge along (dx, dy).
function boundaryPoint(cx, cy, dx, dy) {
  const hw = NODE_WIDTH / 2;
  const hh = NODE_HEIGHT / 2;
  const tx = dx ? hw / Math.abs(dx) : Infinity;
  const ty = dy ? hh / Math.abs(dy) : Infinity;
  const t = Math.min(tx, ty);
  return { x: cx + dx * t, y: cy + dy * t };
}

// Edge endpoints on the node boundaries. `offset` shifts a line sideways so that
// parallel edges between the same two nodes do not overlap.
function edgeGeometry(from, to, offset = 0) {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const nx = (-dy / len) * offset;
  const ny = (dx / len) * offset;
  const start = boundaryPoint(from.x, from.y, dx, dy);
  const end = boundaryPoint(to.x, to.y, -dx, -dy);
  return { x1: start.x + nx, y1: start.y + ny, x2: end.x + nx, y2: end.y + ny };
}

export default function FlowDiagram({ flow, label }) {
  const markerId = `arrow-${useId().replace(/:/g, '')}`;
  const byId = Object.fromEntries(flow.nodes.map((node) => [node.id, node]));

  return (
    <svg className="diagram-svg" viewBox={`0 0 ${flow.width} ${flow.height}`} role="img" aria-label={label}>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head" />
        </marker>
      </defs>

      {flow.edges.map((edge, index) => {
        const geo = edgeGeometry(byId[edge.from], byId[edge.to], edge.offset);
        const labelX = (geo.x1 + geo.x2) / 2 + (edge.labelDx ?? 0);
        const labelY = (geo.y1 + geo.y2) / 2 + (edge.labelDy ?? 0) - 6;
        return (
          <g key={`${edge.from}-${edge.to}-${index}`} className="edge">
            <line
              x1={geo.x1}
              y1={geo.y1}
              x2={geo.x2}
              y2={geo.y2}
              className="edge-line"
              markerEnd={`url(#${markerId})`}
            />
            <text x={labelX} y={labelY} textAnchor={edge.anchor ?? 'middle'} className="edge-label">
              {edge.label}
            </text>
          </g>
        );
      })}

      {flow.nodes.map((node) => (
        <g key={node.id} className={`node node-${node.kind}`}>
          <rect x={node.x - NODE_WIDTH / 2} y={node.y - NODE_HEIGHT / 2} width={NODE_WIDTH} height={NODE_HEIGHT} rx="10" />
          <text x={node.x} y={node.y - 4} textAnchor="middle" className="node-label">
            {node.label}
          </text>
          <text x={node.x} y={node.y + 15} textAnchor="middle" className="node-sub">
            {node.sub}
          </text>
        </g>
      ))}
    </svg>
  );
}
