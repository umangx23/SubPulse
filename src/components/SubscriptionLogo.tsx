import React, { useEffect, useMemo, useState } from 'react';
import { Subscription } from '../types/subpulse';

const BRAND_DOMAINS: Record<string, string> = {
  netflix: 'netflix.com',
  spotify: 'spotify.com',
  icloud: 'icloud.com',
  apple: 'apple.com',
  youtube: 'youtube.com',
  chatgpt: 'openai.com',
  openai: 'openai.com',
  claude: 'claude.ai',
  figma: 'figma.com',
  linear: 'linear.app',
  canva: 'canva.com',
  google: 'one.google.com',
  amazon: 'amazon.in',
  prime: 'primevideo.com',
  jiohotstar: 'hotstar.com',
  hotstar: 'hotstar.com',
  notion: 'notion.so',
  '1password': '1password.com',
  backblaze: 'backblaze.com',
  aws: 'aws.amazon.com',
  equinox: 'equinox.com',
};

export function resolveBrandDomain(sub: Subscription): string | null {
  try {
    if (sub.manageUrl && sub.manageUrl.startsWith('http') && sub.manageUrl !== 'https://') {
      const host = new URL(sub.manageUrl).hostname.replace(/^www\./, '');
      if (host) return host;
    }
  } catch {
    // ignore invalid URL
  }
  const lower = sub.name.toLowerCase();
  for (const [key, domain] of Object.entries(BRAND_DOMAINS)) {
    if (lower.includes(key)) return domain;
  }
  return null;
}

export function monogramGradient(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = (hash * 31 + name.charCodeAt(i)) % 360;
  }
  const h1 = hash;
  const h2 = (hash + 42) % 360;
  return `linear-gradient(135deg, hsla(${h1}, 70%, 55%, 0.24), hsla(${h2}, 70%, 45%, 0.14))`;
}

interface SubscriptionLogoProps {
  subscription: Subscription;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', { box: string; img: string }> = {
  sm: {
    box: 'w-8 h-8 rounded-[var(--radius-sm)] text-xs',
    img: 'w-5 h-5',
  },
  md: {
    box: 'w-9 h-9 rounded-[var(--radius-md)] text-xs',
    img: 'w-5 h-5',
  },
  lg: {
    box: 'w-11 h-11 rounded-[var(--radius-md)] text-sm',
    img: 'w-6 h-6',
  },
};

export const SubscriptionLogo: React.FC<SubscriptionLogoProps> = ({
  subscription,
  size = 'lg',
  className = '',
}) => {
  const [logoFailed, setLogoFailed] = useState(false);
  const domain = useMemo(() => resolveBrandDomain(subscription), [subscription]);

  useEffect(() => {
    setLogoFailed(false);
  }, [domain]);

  const logoSrc =
    domain && !logoFailed ? `https://www.google.com/s2/favicons?domain=${domain}&sz=64` : null;
  const dims = SIZE_CLASSES[size];

  return (
    <div
      className={`${dims.box} border border-[var(--border)] flex items-center justify-center shrink-0 overflow-hidden font-semibold text-[var(--text)] ${className}`}
      style={{ background: monogramGradient(subscription.name) }}
    >
      {logoSrc ? (
        <img
          src={logoSrc}
          alt=""
          className={`${dims.img} rounded-[4px] object-contain`}
          loading="lazy"
          onLoad={(e) => {
            if (e.currentTarget.naturalWidth < 24) {
              setLogoFailed(true);
            }
          }}
          onError={() => setLogoFailed(true)}
        />
      ) : (
        <span>{subscription.initials}</span>
      )}
    </div>
  );
};
