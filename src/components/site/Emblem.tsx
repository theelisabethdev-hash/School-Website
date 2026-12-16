const CENTRE = 800;
const RINGS = [270, 360, 455, 555, 660, 770, 885, 1005, 1130];

export default function Emblem({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 1600 800" className={`overflow-visible ${className}`} fill="none" aria-hidden="true">
      <g className="animate-sunrise origin-bottom">
        {RINGS.map((radius, i) => (
          <circle
            key={radius}
            cx={CENTRE}
            cy={CENTRE}
            r={radius}
            pathLength={360}
            strokeDasharray="3.2 2.8"
            strokeWidth={62 + i * 5}
            className="stroke-ray"
            opacity={0.5 - i * 0.045}
          />
        ))}
        <circle cx={CENTRE} cy={CENTRE} r={190} className="fill-amber" />
      </g>
    </svg>
  );
}
