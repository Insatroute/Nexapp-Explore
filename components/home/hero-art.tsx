/**
 * The welcome illustration: an SD-WAN cloud linked to a branch router, a data-centre server,
 * a status check and the open handbook below it. Drawn here (no image files) in the
 * dashboard's own colours, so it follows the light and dark themes. Decorative only.
 * The Controller's "Knowledge Base is turned off" page draws the same picture, greyed down.
 */
export function HeroArt() {
  return (
    <svg className="kc-art" viewBox="0 0 360 260" role="presentation" aria-hidden="true" focusable="false">
      {/* soft backdrop */}
      <rect className="kc-art__glow" x="10" y="-14" width="340" height="296" rx="84" transform="rotate(-8 180 135)" />
      <rect className="kc-art__glow kc-art__glow--front" x="32" y="4" width="296" height="262" rx="70" transform="rotate(6 180 134)" />
      <ellipse className="kc-art__shadow" cx="180" cy="226" rx="120" ry="10" />

      {/* links into the cloud */}
      <g className="kc-art__link">
        <path d="M94 112 C110 112 116 106 130 104" />
        <path d="M268 104 C254 104 246 104 232 104" />
        <path d="M180 42 L180 58" />
        <path d="M180 122 L180 166" />
      </g>

      {/* the SD-WAN cloud */}
      <path className="kc-art__cloud" d="M146 120 A18 18 0 1 1 150 84.46 A26 26 0 0 1 201.26 77.82 A22 22 0 1 1 210 120 Z" />
      <text className="kc-art__label" x="180" y="108" textAnchor="middle">SD-WAN</text>
      <path className="kc-art__mesh" d="M166 84 L180 78 L194 84" />
      <g className="kc-art__node">
        <circle cx="166" cy="84" r="3" />
        <circle cx="180" cy="78" r="3" />
        <circle cx="194" cy="84" r="3" />
      </g>

      {/* branch router */}
      <g className="kc-art__router" transform="translate(50 98)">
        <path className="kc-art__antenna" d="M10 2 L6 -10 M34 2 L38 -10" />
        <circle className="kc-art__fill" cx="6" cy="-11" r="2.6" />
        <circle className="kc-art__fill" cx="38" cy="-11" r="2.6" />
        <rect className="kc-art__box" width="44" height="26" rx="7" />
        <circle className="kc-art__led--ok" cx="11" cy="13" r="2.4" />
        <circle className="kc-art__fill" cx="19" cy="13" r="2.4" />
        <circle className="kc-art__fill kc-art__fill--soft" cx="27" cy="13" r="2.4" />
        <rect className="kc-art__port" x="32" y="10" width="6" height="6" rx="1.5" />
      </g>

      {/* data-centre server */}
      <g className="kc-art__server" transform="translate(268 82)">
        <rect className="kc-art__box" width="38" height="46" rx="7" />
        <rect className="kc-art__slot" x="6" y="7" width="26" height="8" rx="2" />
        <rect className="kc-art__slot" x="6" y="19" width="26" height="8" rx="2" />
        <rect className="kc-art__slot" x="6" y="31" width="26" height="8" rx="2" />
        <circle className="kc-art__fill" cx="27" cy="11" r="1.7" />
        <circle className="kc-art__fill" cx="27" cy="23" r="1.7" />
        <circle className="kc-art__fill" cx="27" cy="35" r="1.7" />
        <path className="kc-art__slotline" d="M10 11 H19 M10 23 H19 M10 35 H19" />
      </g>

      {/* status check */}
      <g className="kc-art__badge" transform="translate(162 6)">
        <circle cx="18" cy="18" r="18" />
        <path d="M10 18.5 L16 24 L26 13" />
      </g>

      {/* the open handbook */}
      <path className="kc-art__cover" d="M60 170 Q120 150 180 172 Q240 150 300 170 L300 214 Q240 196 180 218 Q120 196 60 214 Z" />
      <path className="kc-art__leaf" d="M70 166 Q122 148 176 168 L176 206 Q122 188 70 206 Z" />
      <path className="kc-art__leaf" d="M184 168 Q238 148 290 166 L290 206 Q238 188 184 206 Z" />
      <path className="kc-art__spine" d="M180 170 L180 216" />
      <path className="kc-art__line" d="M86 176 Q124 164 160 176 M86 188 Q124 176 160 188" />
      <path className="kc-art__line" d="M200 176 Q236 164 274 176 M200 188 Q236 176 274 188" />
      <circle className="kc-art__joint" cx="180" cy="166" r="4" />

      {/* sparks */}
      <path className="kc-art__spark" d="M312 140 l3 7 7 3 -7 3 -3 7 -3 -7 -7 -3 7 -3 z" />
      <path className="kc-art__spark kc-art__spark--sm" d="M44 150 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 z" />
      <circle className="kc-art__dot" cx="250" cy="40" r="4" />
      <circle className="kc-art__dot kc-art__dot--soft" cx="108" cy="46" r="3" />
    </svg>
  );
}
