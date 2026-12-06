interface SpeakerAvatarProps {
  name: string;
  /** Rendered width & height in px. */
  size?: number;
}

const SKINS = ['#f0bf94', '#d99b6c', '#b07a4a', '#8a5a30'];
const SHIRTS = ['#2f6f4f', '#3b6ea5', '#d9822b', '#b5533c', '#4a7a8c', '#7a5b9e'];
const HAIRS = ['#23150f', '#0f0f0f', '#3a2417'];

function hashName(name: string): number {
  let h = 0;
  for (let i = 0; i < name.length; i++) {
    h = (h * 31 + name.charCodeAt(i)) >>> 0;
  }
  return h;
}

// Cartoon face for a conversation speaker, derived from their name so each
// person always gets the same character.
export function SpeakerAvatar({ name, size = 40 }: SpeakerAvatarProps) {
  const h = hashName(name);
  const skin = SKINS[h % SKINS.length];
  const shirt = SHIRTS[(h >> 2) % SHIRTS.length];
  const hair = HAIRS[(h >> 4) % HAIRS.length];
  const hairStyle = (h >> 6) % 3;
  const earring = (h >> 8) % 2 === 1;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className="rounded-full shadow-sm ring-2 ring-white"
      role="img"
      aria-label={name}
    >
      <circle cx="24" cy="24" r="24" fill="#f4f1e8" />
      {/* shoulders */}
      <path d="M8 48c0-9 7.2-13 16-13s16 4 16 13z" fill={shirt} />
      {/* collar */}
      <path d="M20 35h8l-4 5z" fill="#ffffff" opacity="0.85" />
      {/* ears */}
      <circle cx="13" cy="23" r="3.4" fill={skin} />
      <circle cx="35" cy="23" r="3.4" fill={skin} />
      {earring && <circle cx="35" cy="26" r="1.2" fill="#e8b23a" />}
      {/* head */}
      <circle cx="24" cy="20" r="10.5" fill={skin} />
      {/* hair variants */}
      {hairStyle === 0 && <path d="M13.5 19c0-7 4.5-11 10.5-11s10.5 4 10.5 11c-2-3-5-4.5-10.5-4.5S15.5 16 13.5 19z" fill={hair} />}
      {hairStyle === 1 && (
        <>
          <circle cx="24" cy="11" r="6.5" fill={hair} />
          <circle cx="18" cy="14" r="4" fill={hair} />
          <circle cx="30" cy="14" r="4" fill={hair} />
          <path d="M14 19c0-6 4.5-9.5 10-9.5S34 13 34 19c-2.5-3.5-5.5-5-10-5s-7.5 1.5-10 5z" fill={hair} />
        </>
      )}
      {hairStyle === 2 && <path d="M13 21c-1-8 4-12.5 11-12.5S36 13 35 21c-1.5-4-4-6-11-6s-9.5 2-11 6z" fill={hair} />}
      {/* eyes */}
      <circle cx="19.5" cy="20" r="1.5" fill="#23150f" />
      <circle cx="28.5" cy="20" r="1.5" fill="#23150f" />
      {/* smile */}
      <path d="M20 25c1.2 1.6 2.6 2.4 4 2.4s2.8-.8 4-2.4" stroke="#7c3f22" strokeWidth="1.4" strokeLinecap="round" fill="none" />
    </svg>
  );
}
