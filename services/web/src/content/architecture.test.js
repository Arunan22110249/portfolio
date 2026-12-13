import { describe, expect, it } from 'vitest';
import { ARCHITECTURE, NODE_HEIGHT, NODE_WIDTH } from './architecture.js';

describe.each(ARCHITECTURE.map((item) => [item.project, item]))('%s architecture data', (_, item) => {
  const nodeIds = new Set(item.flow.nodes.map((node) => node.id));

  it('has edges that reference existing nodes', () => {
    for (const edge of item.flow.edges) {
      expect(nodeIds.has(edge.from), `missing node ${edge.from}`).toBe(true);
      expect(nodeIds.has(edge.to), `missing node ${edge.to}`).toBe(true);
    }
  });

  it('keeps every node inside the diagram bounds', () => {
    for (const node of item.flow.nodes) {
      expect(node.x - NODE_WIDTH / 2).toBeGreaterThanOrEqual(0);
      expect(node.x + NODE_WIDTH / 2).toBeLessThanOrEqual(item.flow.width);
      expect(node.y - NODE_HEIGHT / 2).toBeGreaterThanOrEqual(0);
      expect(node.y + NODE_HEIGHT / 2).toBeLessThanOrEqual(item.flow.height);
    }
  });

  it('uses only declared participants in sequence messages', () => {
    for (const sequence of item.sequences) {
      const ids = new Set(sequence.participants.map((p) => p.id));
      for (const message of sequence.messages) {
        expect(ids.has(message.from), `${sequence.title}: missing ${message.from}`).toBe(true);
        expect(ids.has(message.to), `${sequence.title}: missing ${message.to}`).toBe(true);
      }
    }
  });

  it('links sources only to the owner repository', () => {
    for (const source of item.sources) {
      expect(source.url).toMatch(/^https:\/\/github\.com\/Arunan22110249\//);
    }
  });
});
