/**
 * The hero "referral ecosystem" visual — a central AIIT hub with four
 * satellites (Student, Creator, Enrolment, Reward), each carrying a small
 * line-icon in the site's established glyph style (24x24, 1.5 stroke,
 * currentColor — see RoadmapIcons.tsx) rather than a plain dot, so the
 * diagram reads as a labelled value-loop instead of four anonymous nodes.
 * Lines draw themselves in and nodes appear with a stagger once `active`
 * (driven by the hero scrolling into view).
 *
 * Two geometries are rendered — a radial "X" for desktop/tablet and a
 * genuine top-to-bottom flow for mobile (not a shrunk copy of the same
 * diagram) — and CSS swaps which is visible at the 640px breakpoint, so
 * there's no layout-detection JS and both share the same `active` state.
 */

/** 24x24-viewBox glyphs, matching RoadmapIcons.tsx's stroke language exactly. */
const NODE_ICON_PATHS: Record<string, string> = {
  student: 'M12 4 2 9l10 5 10-5z#M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5',
  creator: 'M3 10v4h3l6 4V6l-6 4z#M16 9a4 4 0 0 1 0 6M19.2 7.2a7.2 7.2 0 0 1 0 9.6',
  enrolment: 'M6 3h8l4 4v14H6z#M14 3v4h4M9 12h6M9 16h6',
  reward: 'M12 3 4 6v5c0 5 3.4 8 8 10 4.6-2 8-5 8-10V6z#m9 11 2 2 4-4',
};

function NodeIcon({ name }: { name: string }) {
  return (
    <>
      {NODE_ICON_PATHS[name].split('#').map((d, i) => (
        <path key={i} d={d} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
      ))}
    </>
  );
}

const RADIAL_NODES = [
  { key: 'student', label: 'Student', x: 120, y: 90 },
  { key: 'creator', label: 'Creator', x: 400, y: 90 },
  { key: 'enrolment', label: 'Enrolment', x: 120, y: 300 },
  { key: 'reward', label: 'Reward', x: 400, y: 300 },
] as const;

const RADIAL_CENTER = { x: 260, y: 195 };

/** Two inputs converge on AIIT, which flows down through enrolment to reward. */
const FLOW_NODES = [
  { key: 'student', label: 'Student', x: 70, y: 60 },
  { key: 'creator', label: 'Creator', x: 170, y: 60 },
  { key: 'enrolment', label: 'Enrolment', x: 120, y: 360 },
  { key: 'reward', label: 'Reward', x: 120, y: 500 },
] as const;

const FLOW_CENTER = { x: 120, y: 210 };
/** Which flow node each line/segment originates from — student & creator both feed
 * the center; enrolment continues on from the center; reward continues from enrolment. */
const FLOW_LINES = [
  { key: 'student', x1: FLOW_NODES[0].x, y1: FLOW_NODES[0].y, x2: FLOW_CENTER.x, y2: FLOW_CENTER.y },
  { key: 'creator', x1: FLOW_NODES[1].x, y1: FLOW_NODES[1].y, x2: FLOW_CENTER.x, y2: FLOW_CENTER.y },
  { key: 'enrolment', x1: FLOW_CENTER.x, y1: FLOW_CENTER.y, x2: FLOW_NODES[2].x, y2: FLOW_NODES[2].y },
  { key: 'reward', x1: FLOW_NODES[2].x, y1: FLOW_NODES[2].y, x2: FLOW_NODES[3].x, y2: FLOW_NODES[3].y },
] as const;

export function AffiliateNetwork({ active }: { active: boolean }) {
  return (
    <>
      <svg
        viewBox="0 0 520 390"
        className="affiliate-network affiliate-network--radial"
        aria-hidden="true"
        data-active={active ? '' : undefined}
      >
        {RADIAL_NODES.map((n, i) => (
          <line
            key={`line-${n.key}`}
            x1={RADIAL_CENTER.x}
            y1={RADIAL_CENTER.y}
            x2={n.x}
            y2={n.y}
            className="affiliate-network__line"
            style={{ transitionDelay: `${i * 120}ms` }}
          />
        ))}
        {RADIAL_NODES.map((n, i) => (
          <line
            key={`flow-${n.key}`}
            x1={RADIAL_CENTER.x}
            y1={RADIAL_CENTER.y}
            x2={n.x}
            y2={n.y}
            className="affiliate-network__flow"
            style={{ animationDelay: `${i * 0.45}s` }}
          />
        ))}

        <g className="affiliate-network__center">
          <circle cx={RADIAL_CENTER.x} cy={RADIAL_CENTER.y} r="48" className="affiliate-network__center-pulse" />
          <circle cx={RADIAL_CENTER.x} cy={RADIAL_CENTER.y} r="40" />
          <text x={RADIAL_CENTER.x} y={RADIAL_CENTER.y + 6} textAnchor="middle">
            AIIT
          </text>
        </g>

        {RADIAL_NODES.map((n, i) => (
          <g
            key={n.key}
            className="affiliate-network__node"
            style={{ transitionDelay: `${180 + i * 130}ms` }}
          >
            <circle cx={n.x} cy={n.y} r="22" className="affiliate-network__ring" />
            <circle cx={n.x} cy={n.y} r="16" className="affiliate-network__node-bg" />
            <g transform={`translate(${n.x}, ${n.y}) scale(0.64) translate(-12, -12)`} className="affiliate-network__node-icon">
              <NodeIcon name={n.key} />
            </g>
            <text x={n.x} y={n.y + (n.y < RADIAL_CENTER.y ? -34 : 46)} textAnchor="middle">
              {n.label.toUpperCase()}
            </text>
          </g>
        ))}
      </svg>

      <svg
        viewBox="0 0 240 570"
        className="affiliate-network affiliate-network--flow"
        aria-hidden="true"
        data-active={active ? '' : undefined}
      >
        {FLOW_LINES.map((l, i) => (
          <line
            key={`line-${l.key}`}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            className="affiliate-network__line"
            style={{ transitionDelay: `${i * 120}ms` }}
          />
        ))}
        {FLOW_LINES.map((l, i) => (
          <line
            key={`flowline-${l.key}`}
            x1={l.x1}
            y1={l.y1}
            x2={l.x2}
            y2={l.y2}
            className="affiliate-network__flow"
            style={{ animationDelay: `${i * 0.45}s` }}
          />
        ))}

        <g className="affiliate-network__center">
          <circle cx={FLOW_CENTER.x} cy={FLOW_CENTER.y} r="48" className="affiliate-network__center-pulse" />
          <circle cx={FLOW_CENTER.x} cy={FLOW_CENTER.y} r="40" />
          <text x={FLOW_CENTER.x} y={FLOW_CENTER.y + 6} textAnchor="middle">
            AIIT
          </text>
        </g>

        {FLOW_NODES.map((n, i) => (
          <g
            key={n.key}
            className="affiliate-network__node"
            style={{ transitionDelay: `${180 + i * 130}ms` }}
          >
            <circle cx={n.x} cy={n.y} r="22" className="affiliate-network__ring" />
            <circle cx={n.x} cy={n.y} r="16" className="affiliate-network__node-bg" />
            <g transform={`translate(${n.x}, ${n.y}) scale(0.64) translate(-12, -12)`} className="affiliate-network__node-icon">
              <NodeIcon name={n.key} />
            </g>
            <text x={n.x} y={n.y + (n.y < FLOW_CENTER.y ? -34 : 46)} textAnchor="middle">
              {n.label.toUpperCase()}
            </text>
          </g>
        ))}
      </svg>
    </>
  );
}
