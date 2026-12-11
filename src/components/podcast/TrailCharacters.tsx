export type CharacterVariant = 'hero' | 'owl' | 'fox' | 'bot'

export function TrailCharacter({ variant }: { variant: CharacterVariant }) {
  if (variant === 'hero') {
    return (
      <svg className="trail-char-svg" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="heroBody" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#6366f1" />
            <stop offset="100%" stopColor="#4338ca" />
          </linearGradient>
          <linearGradient id="heroFace" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" />
            <stop offset="100%" stopColor="#fbbf24" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="108" rx="30" ry="7" fill="rgba(79,70,229,0.16)" />
        {/* Headphones band */}
        <path
          d="M27 52 C27 25, 93 25, 93 52"
          fill="none"
          stroke="#1e293b"
          strokeWidth="7"
          strokeLinecap="round"
        />
        {/* Body */}
        <rect x="34" y="64" width="52" height="40" rx="20" fill="url(#heroBody)" />
        {/* Head */}
        <circle cx="60" cy="48" r="26" fill="url(#heroFace)" />
        {/* Hair tuft */}
        <path
          d="M44 26 C52 16, 70 18, 76 28 C66 25, 54 25, 44 26 Z"
          fill="#1e293b"
        />
        {/* Earcups */}
        <rect x="20" y="42" width="12" height="22" rx="6" fill="#38bdf8" stroke="#1e293b" strokeWidth="2.5" />
        <rect x="88" y="42" width="12" height="22" rx="6" fill="#38bdf8" stroke="#1e293b" strokeWidth="2.5" />
        {/* Eyes */}
        <circle cx="50" cy="47" r="4.2" fill="#0f172a" />
        <circle cx="70" cy="47" r="4.2" fill="#0f172a" />
        <circle cx="51.4" cy="45.5" r="1.5" fill="#fff" />
        <circle cx="71.4" cy="45.5" r="1.5" fill="#fff" />
        {/* Cheeks & smile */}
        <circle cx="43" cy="54" r="3.8" fill="#fb7185" opacity="0.45" />
        <circle cx="77" cy="54" r="3.8" fill="#fb7185" opacity="0.45" />
        <path
          d="M52 55 Q60 63 68 55"
          fill="none"
          stroke="#0f172a"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {/* Waving hand & star */}
        <circle cx="93" cy="74" r="8" fill="url(#heroFace)" />
        <path
          d="M99 54 L102 60 L108 61 L103 65 L104 71 L99 68 L94 71 L95 65 L90 61 L96 60 Z"
          fill="#fbbf24"
        />
      </svg>
    )
  }

  if (variant === 'owl') {
    return (
      <svg className="trail-char-svg" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="owlGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#34d399" />
            <stop offset="100%" stopColor="#059669" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(16,185,129,0.16)" />
        <rect x="28" y="28" width="64" height="74" rx="32" fill="url(#owlGrad)" />
        {/* Ear tufts */}
        <polygon points="32,34 44,20 48,34" fill="#059669" />
        <polygon points="88,34 76,20 72,34" fill="#059669" />
        {/* Belly */}
        <ellipse cx="60" cy="78" rx="21" ry="20" fill="#d1fae5" />
        {/* Eye rings */}
        <circle cx="46" cy="50" r="13" fill="#ffffff" />
        <circle cx="74" cy="50" r="13" fill="#ffffff" />
        <circle cx="47" cy="50" r="6" fill="#0f172a" />
        <circle cx="73" cy="50" r="6" fill="#0f172a" />
        <circle cx="49" cy="48" r="2.2" fill="#fff" />
        <circle cx="75" cy="48" r="2.2" fill="#fff" />
        {/* Beak */}
        <polygon points="55,56 65,56 60,64" fill="#f59e0b" />
        {/* Wings */}
        <ellipse cx="26" cy="70" rx="8" ry="18" transform="rotate(14 26 70)" fill="#047857" />
        <ellipse cx="94" cy="70" rx="8" ry="18" transform="rotate(-14 94 70)" fill="#047857" />
        {/* Feet */}
        <rect x="44" y="98" width="10" height="7" rx="3.5" fill="#f59e0b" />
        <rect x="66" y="98" width="10" height="7" rx="3.5" fill="#f59e0b" />
      </svg>
    )
  }

  if (variant === 'fox') {
    return (
      <svg className="trail-char-svg" viewBox="0 0 120 120" aria-hidden="true">
        <defs>
          <linearGradient id="foxGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fb923c" />
            <stop offset="100%" stopColor="#ea580c" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="108" rx="30" ry="6" fill="rgba(234,88,12,0.16)" />
        {/* Tail */}
        <path d="M80 90 Q108 82 100 60 Q92 66 84 78 Z" fill="#f97316" />
        <circle cx="99" cy="63" r="5" fill="#fff7ed" />
        {/* Body */}
        <rect x="35" y="64" width="50" height="38" rx="19" fill="url(#foxGrad)" />
        <ellipse cx="60" cy="84" rx="14" ry="15" fill="#ffedd5" />
        {/* Ears */}
        <polygon points="32,44 36,16 54,34" fill="#ea580c" />
        <polygon points="88,44 84,16 66,34" fill="#ea580c" />
        <polygon points="37,38 39,23 49,33" fill="#fed7aa" />
        <polygon points="83,38 81,23 71,33" fill="#fed7aa" />
        {/* Head */}
        <ellipse cx="60" cy="48" rx="28" ry="23" fill="url(#foxGrad)" />
        <path d="M34 52 Q60 72 86 52 Q74 68 60 68 Q46 68 34 52 Z" fill="#fff7ed" />
        {/* Eyes & nose */}
        <circle cx="49" cy="46" r="4" fill="#1e293b" />
        <circle cx="71" cy="46" r="4" fill="#1e293b" />
        <circle cx="50.5" cy="44.5" r="1.4" fill="#fff" />
        <circle cx="72.5" cy="44.5" r="1.4" fill="#fff" />
        <ellipse cx="60" cy="54" rx="4.5" ry="3.2" fill="#1e293b" />
      </svg>
    )
  }

  return (
    <svg className="trail-char-svg" viewBox="0 0 120 120" aria-hidden="true">
      <defs>
        <linearGradient id="botGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
      </defs>
      <ellipse cx="60" cy="108" rx="28" ry="6" fill="rgba(14,165,233,0.16)" />
      {/* Antenna */}
      <line x1="60" y1="14" x2="60" y2="26" stroke="#0284c7" strokeWidth="4" strokeLinecap="round" />
      <circle cx="60" cy="12" r="5" fill="#fbbf24" />
      {/* Head & visor */}
      <rect x="30" y="26" width="60" height="44" rx="18" fill="url(#botGrad)" />
      <rect x="38" y="36" width="44" height="24" rx="11" fill="#0f172a" />
      <circle cx="50" cy="48" r="4.5" fill="#38bdf8" />
      <circle cx="70" cy="48" r="4.5" fill="#38bdf8" />
      <path d="M54 54 Q60 58 66 54" fill="none" stroke="#38bdf8" strokeWidth="2.5" strokeLinecap="round" />
      {/* Body */}
      <rect x="38" y="74" width="44" height="28" rx="14" fill="url(#botGrad)" />
      <circle cx="60" cy="88" r="6" fill="#bae6fd" />
    </svg>
  )
}
