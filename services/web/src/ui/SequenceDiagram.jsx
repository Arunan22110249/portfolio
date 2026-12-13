import { useId } from 'react';

const WIDTH = 900;
const LEFT = 100;
const RIGHT = 100;
const HEAD_Y = 12;
const HEAD_H = 40;
const FIRST_ROW_Y = 84;
const ROW_H = 44;

export default function SequenceDiagram({ participants, messages, label }) {
  const markerId = `seq-arrow-${useId().replace(/:/g, '')}`;
  const step = (WIDTH - LEFT - RIGHT) / Math.max(participants.length - 1, 1);
  const xOf = Object.fromEntries(participants.map((p, i) => [p.id, LEFT + i * step]));
  const height = FIRST_ROW_Y + messages.length * ROW_H + 20;
  const boxWidth = Math.min(160, step - 14);

  return (
    <svg className="diagram-svg" viewBox={`0 0 ${WIDTH} ${height}`} role="img" aria-label={label}>
      <defs>
        <marker id={markerId} viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0,0 L10,5 L0,10 z" className="arrow-head" />
        </marker>
      </defs>

      {participants.map((p) => (
        <line
          key={`life-${p.id}`}
          x1={xOf[p.id]}
          x2={xOf[p.id]}
          y1={HEAD_Y + HEAD_H}
          y2={height - 8}
          className="lifeline"
        />
      ))}

      {participants.map((p) => (
        <g key={`head-${p.id}`}>
          <rect x={xOf[p.id] - boxWidth / 2} y={HEAD_Y} width={boxWidth} height={HEAD_H} rx="8" className="participant" />
          <text x={xOf[p.id]} y={HEAD_Y + HEAD_H / 2 + 5} textAnchor="middle" className="participant-label">
            {p.label}
          </text>
        </g>
      ))}

      {messages.map((message, index) => {
        const y = FIRST_ROW_Y + index * ROW_H;
        const x1 = xOf[message.from];
        const x2 = xOf[message.to];
        return (
          <g key={`msg-${index}`} className="message">
            <line
              x1={x1}
              y1={y}
              x2={x2}
              y2={y}
              className={message.reply ? 'msg-line reply' : 'msg-line'}
              markerEnd={`url(#${markerId})`}
            />
            <text x={(x1 + x2) / 2} y={y - 8} textAnchor="middle" className="edge-label">
              {`${index + 1}. ${message.label}`}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
