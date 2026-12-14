import { CAT_GRID } from './catGeometry';
import styles from './ui.module.css';

/*
 * The mascot: a sea-blue cat with a cream muzzle and a collar whose tag reads θ.
 * Drawn on a 160-wide grid; she sits on the line y = 166 (her paws), so a page can seat her on a hairline.
 * Fur colours are CSS variables (lighter in the dark theme); the cream, coral and gold stay the same.
 */
const W = CAT_GRID.width;
const FUR = 'var(--cat-fur, #12485c)';
const FUR_DARK = 'var(--cat-fur-dark, #0b3442)';
const CREAM = '#fff8ee';
const CORAL = '#f2a38f';
const BLUSH = '#ff9f8c';
const NOSE = '#e0705f';
const EYE = '#0a1a22';
const WHISKER = '#d9eaf0';

const eye = (cx, cy) => (
  <>
    <ellipse cx={cx} cy={cy} rx="6.5" ry="8" fill={EYE} />
    <circle cx={cx + 2.2} cy={cy - 3} r="2.4" fill="#fff" />
    <circle cx={cx - 2} cy={cy + 3} r="1.1" fill="#fff" />
  </>
);

const closedEye = (cx, cy, happy) => (
  <path
    d={happy ? `M${cx - 7} ${cy + 3}Q${cx} ${cy - 6} ${cx + 7} ${cy + 3}` : `M${cx - 7} ${cy}Q${cx} ${cy + 6} ${cx + 7} ${cy}`}
    stroke={EYE}
    strokeWidth="3"
    strokeLinecap="round"
    fill="none"
  />
);

function Head({ pose }) {
  const eyes =
    pose === 'sleep' ? (
      <>
        {closedEye(61, 62)}
        {closedEye(99, 62)}
      </>
    ) : pose === 'wave' ? (
      <>
        {closedEye(61, 63, true)}
        {closedEye(99, 63, true)}
      </>
    ) : (
      <>
        {eye(61, 62)}
        {eye(99, 62)}
      </>
    );
  return (
    <g transform={pose === 'think' ? 'rotate(-9 80 70)' : undefined}>
      {/* ears */}
      <path d="M42 54L37 16Q38 11 43 14L70 38Z" fill={FUR} />
      <path d="M46 47L43 24L62 39Z" fill={CORAL} />
      <path d="M118 54L123 16Q122 11 117 14L90 38Z" fill={FUR} />
      <path d="M114 47L117 24L98 39Z" fill={CORAL} />
      {/* head, forehead stripes, muzzle */}
      <ellipse cx="80" cy="68" rx="44" ry="37" fill={FUR} />
      <path d="M72 37l2 8M80 35v9M88 37l-2 8" stroke={FUR_DARK} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="50" cy="80" rx="7" ry="4.5" fill={BLUSH} opacity="0.75" />
      <ellipse cx="110" cy="80" rx="7" ry="4.5" fill={BLUSH} opacity="0.75" />
      <ellipse cx="80" cy="84" rx="19" ry="12" fill={CREAM} />
      {eyes}
      <path d="M76 78Q80 75 84 78Q82 82 80 82.5Q78 82 76 78Z" fill={NOSE} />
      {pose === 'wave' ? (
        <path d="M76 86q4 6.5 8 0z" fill="#b5483c" />
      ) : (
        <path d="M80 83q0 5-4.5 5.5M80 83q0 5 4.5 5.5" stroke={FUR_DARK} strokeWidth="1.8" strokeLinecap="round" fill="none" />
      )}
      <path d="M60 84L32 79M60 89L32 93M100 84L128 79M100 89L128 93" stroke={WHISKER} strokeWidth="1.6" strokeLinecap="round" />
    </g>
  );
}

const TAILS = {
  curled: 'M106 150C134 154 150 134 144 114C141 104 132 101 128 108',
  hanging: 'M100 152C114 164 108 186 114 206C116 212 124 212 124 205',
  wrapped: 'M44 160C58 172 112 172 128 150',
};

/**
 * Props: `pose` = 'sit' | 'wave' | 'sleep' | 'think'; `width` in px; `perched` hangs the tail down over the edge
 * she sits on (use it with `seatOnLine`, which places her paws on the parent's bottom border).
 */
export function Cat({ pose = 'sit', width = 140, perched = false, className = '', style }) {
  const height = perched ? CAT_GRID.perchedHeight : CAT_GRID.height;
  const tail = perched ? TAILS.hanging : pose === 'sleep' ? null : TAILS.curled;
  return (
    <svg
      className={`${styles.cat} ${className}`}
      width={width}
      height={(width * height) / W}
      viewBox={`0 0 ${W} ${height}`}
      aria-hidden="true"
      style={style}
    >
      {tail && <path d={tail} stroke={FUR_DARK} strokeWidth="11" strokeLinecap="round" fill="none" />}
      {/* body, belly, collar with the θ tag */}
      <ellipse cx="80" cy="124" rx="38" ry="36" fill={FUR} />
      <ellipse cx="80" cy="133" rx="23" ry="22" fill={CREAM} />
      <path d="M46 102Q80 120 114 102" stroke="#3cc4c9" strokeWidth="7" strokeLinecap="round" fill="none" />
      <circle cx="80" cy="118" r="7.5" fill="#f2c46d" />
      <text x="80" y="121.5" textAnchor="middle" fontSize="10" fontWeight="800" fill="#7a5212" fontFamily="Onest, sans-serif">
        θ
      </text>
      {/* front paws */}
      <ellipse cx="65" cy="158" rx="11" ry="7" fill={CREAM} />
      {pose !== 'wave' && <ellipse cx="95" cy="158" rx="11" ry="7" fill={CREAM} />}
      <path d="M61 156v4M69 156v4" stroke="#e3d6c3" strokeWidth="1.5" strokeLinecap="round" />
      {pose === 'sleep' && <path d={TAILS.wrapped} stroke={FUR_DARK} strokeWidth="11" strokeLinecap="round" fill="none" />}
      {pose === 'think' && (
        <>
          <text x="132" y="36" fontSize="30" fontWeight="900" fill="var(--accent)" fontFamily="Onest, sans-serif">
            ?
          </text>
        </>
      )}
      <Head pose={pose} />
      {pose === 'think' && (
        <>
          <path d="M58 132C50 120 54 108 64 104" stroke={FUR} strokeWidth="13" strokeLinecap="round" fill="none" />
          <circle cx="66" cy="103" r="8.5" fill={CREAM} />
          <path d="M62 98.5h0M66 97.5h0M70 98.5h0" stroke="#e3d6c3" strokeWidth="2" strokeLinecap="round" />
        </>
      )}
      {pose === 'wave' && (
        <>
          <path d="M106 120C124 112 134 94 135 76" stroke={FUR} strokeWidth="13" strokeLinecap="round" fill="none" />
          <circle cx="135" cy="70" r="9.5" fill={CREAM} />
          <path d="M131 64v5M135 62.5v5M139 64v5" stroke="#e3d6c3" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M149 58q4 7 0 14M156 53q6 12 0 24" stroke="var(--accent)" strokeWidth="2.5" strokeLinecap="round" fill="none" />
        </>
      )}
      {pose === 'sleep' && (
        <>
          <text x="124" y="34" fontSize="17" fontWeight="800" fill="var(--accent)" fontFamily="Onest, sans-serif">
            z
          </text>
          <text x="137" y="20" fontSize="12" fontWeight="800" fill="var(--accent)" opacity="0.7" fontFamily="Onest, sans-serif">
            z
          </text>
        </>
      )}
    </svg>
  );
}

/** A small speech bubble, its tail toward the cat. */
export function CatBubble({ children, tail = 'left', className = '' }) {
  return (
    <span className={`${styles.bubble} ${tail === 'left' ? styles.bubbleLeft : styles.bubbleRight} ${className}`}>
      {children}
    </span>
  );
}
