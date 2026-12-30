import React, { useState } from 'react';
import type { PilotsCrewMember } from '../data/members';

interface MemberPortraitProps {
  member: PilotsCrewMember;
  variant?: 'portrait' | 'avatar';
  className?: string;
  alt?: string;
  priority?: boolean;
}

export const MemberPortrait: React.FC<MemberPortraitProps> = ({
  member,
  variant = 'portrait',
  className = '',
  alt,
  priority = false,
}) => {
  const [failed, setFailed] = useState(false);
  const [usePortrait, setUsePortrait] = useState(false);
  const src = variant === 'avatar' && !usePortrait ? member.avatarUrl : member.portraitUrl;

  if (failed) {
    return (
      <div
        className={`flex items-center justify-center bg-gradient-to-br from-[#16284d] to-[#0b162c] font-display font-bold text-[#ff8a3d] select-none ${className}`}
        aria-label={alt ?? member.nameZh}
      >
        <span className="tabular-nums text-base">#{member.number}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt ?? `${member.nameZh} #${member.number}`}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      onError={() => (variant === 'avatar' && !usePortrait ? setUsePortrait(true) : setFailed(true))}
      className={`object-cover ${className}`}
      style={
        variant === 'portrait' && member.portraitPosition
          ? { objectPosition: member.portraitPosition }
          : { objectPosition: 'center 20%' }
      }
    />
  );
};
