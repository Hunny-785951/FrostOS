import { useEffect, useState } from 'react';
import {
  type SimpleIcon,
  si1password,
  siAirbnb,
  siApple,
  siArc,
  siAsana,
  siBehance,
  siBitbucket,
  siBitwarden,
  siBrave,
  siCloudflare,
  siCodeforces,
  siConfluence,
  siCoursera,
  siDevdotto,
  siDiscord,
  siDocker,
  siDribbble,
  siDropbox,
  siFigma,
  siFirebase,
  siFirefox,
  siGeeksforgeeks,
  siGhost,
  siGithub,
  siGitlab,
  siGmail,
  siGoogle,
  siGooglechrome,
  siGoogledocs,
  siGoogledrive,
  siGooglemaps,
  siHackerrank,
  siHashnode,
  siInstagram,
  siJira,
  siKubernetes,
  siLeetcode,
  siLinear,
  siMdnwebdocs,
  siMedium,
  siNetflix,
  siNextdotjs,
  siNodedotjs,
  siNotion,
  siNpm,
  siObsidian,
  siPatreon,
  siPaytm,
  siPinterest,
  siPnpm,
  siProtonmail,
  siPython,
  siRaycast,
  siReact,
  siReddit,
  siRust,
  siShopify,
  siSnapchat,
  siSoundcloud,
  siSpotify,
  siStackoverflow,
  siSteam,
  siStripe,
  siSubstack,
  siSupabase,
  siSwiggy,
  siTailwindcss,
  siTelegram,
  siTiktok,
  siTrello,
  siTwitch,
  siTypescript,
  siUdemy,
  siVercel,
  siVimeo,
  siVite,
  siWhatsapp,
  siWikipedia,
  siWxt,
  siX,
  siYarn,
  siYoutube,
  siZomato,
  siZoom,
} from 'simple-icons';

function getHostname(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '').toLowerCase();
  } catch {
    return '';
  }
}

const MULTI_PART_TLDS = new Set([
  'co.uk',
  'org.uk',
  'co.in',
  'com.au',
  'co.jp',
  'com.br',
]);

function extractBrandSlug(host: string): string {
  if (!host) return '';
  const parts = host.split('.').filter(Boolean);
  if (parts.length <= 1) return parts[0] ?? '';

  const lastTwo = parts.slice(-2).join('.');
  if (MULTI_PART_TLDS.has(lastTwo) && parts.length >= 3) {
    return (parts[parts.length - 3] ?? '').replace(/[^a-z0-9]/g, '');
  }
  return (parts[parts.length - 2] ?? '').replace(/[^a-z0-9]/g, '');
}

const SITE_ICON_RULES: Array<{
  match: (host: string, label: string) => boolean;
  icon: SimpleIcon;
}> = [
  { match: (h) => h.includes('wxt.dev'), icon: siWxt },
  { match: (h) => h.includes('github.com'), icon: siGithub },
  { match: (h, l) => h.includes('developer.mozilla.org') || l.includes('mdn'), icon: siMdnwebdocs },
  { match: (h) => h.includes('developer.chrome.com'), icon: siGooglechrome },
  { match: (h) => h.includes('youtube.com') || h.includes('youtu.be'), icon: siYoutube },
  { match: (h) => h.includes('figma.com'), icon: siFigma },
  { match: (h) => h.includes('pinterest.'), icon: siPinterest },
  { match: (h) => h.includes('mail.google.com') || h.includes('gmail'), icon: siGmail },
  { match: (h) => h.includes('drive.google.com'), icon: siGoogledrive },
  { match: (h) => h.includes('docs.google.com'), icon: siGoogledocs },
  { match: (h) => h.includes('maps.google.com'), icon: siGooglemaps },
  { match: (h) => h.includes('google.com'), icon: siGoogle },
  { match: (h) => h.includes('notion.'), icon: siNotion },
  { match: (h) => h === 'x.com' || h.includes('twitter.com'), icon: siX },
  { match: (h) => h.includes('discord.'), icon: siDiscord },
  { match: (h) => h.includes('spotify.com'), icon: siSpotify },
  { match: (h) => h.includes('reddit.com'), icon: siReddit },
  { match: (h) => h.includes('stackoverflow.com'), icon: siStackoverflow },
  { match: (h) => h.includes('vercel.com') || h.includes('vercel.app'), icon: siVercel },
  { match: (h) => h.includes('netflix.com'), icon: siNetflix },
  { match: (h) => h.includes('twitch.tv'), icon: siTwitch },
  { match: (h) => h.includes('instagram.com'), icon: siInstagram },
  { match: (h) => h.includes('wikipedia.org'), icon: siWikipedia },
  { match: (h) => h.includes('whatsapp.com'), icon: siWhatsapp },
  { match: (h) => h.includes('zoom.us'), icon: siZoom },
  { match: (h) => h.includes('dribbble.com'), icon: siDribbble },
  { match: (h) => h.includes('gitlab.com'), icon: siGitlab },
  { match: (h) => h.includes('trello.com'), icon: siTrello },
  { match: (h) => h.includes('linear.app'), icon: siLinear },
  { match: (h) => h.includes('medium.com'), icon: siMedium },
  { match: (h) => h.includes('dropbox.com'), icon: siDropbox },
  { match: (h) => h.includes('apple.com'), icon: siApple },
  { match: (h) => h.includes('airbnb.'), icon: siAirbnb },
  { match: (h) => h.includes('shopify.com'), icon: siShopify },
  { match: (h) => h.includes('stripe.com'), icon: siStripe },
  { match: (h) => h.includes('tailwindcss.com'), icon: siTailwindcss },
  { match: (h) => h.includes('react.dev') || h.includes('reactjs.org'), icon: siReact },
  { match: (h) => h.includes('typescriptlang.org'), icon: siTypescript },
  { match: (h) => h.includes('nextjs.org'), icon: siNextdotjs },
  { match: (h) => h.includes('vite.dev') || h.includes('vitejs.dev'), icon: siVite },
  { match: (h) => h.includes('leetcode.com'), icon: siLeetcode },
  { match: (h) => h === 'dev.to', icon: siDevdotto },
  { match: (h) => h.includes('coursera.org'), icon: siCoursera },
  { match: (h) => h.includes('udemy.com'), icon: siUdemy },
  { match: (h) => h.includes('tiktok.com'), icon: siTiktok },
  { match: (h) => h.includes('snapchat.com'), icon: siSnapchat },
  { match: (h) => h === 't.me' || h.includes('telegram.org'), icon: siTelegram },
  { match: (h) => h.includes('cloudflare.com'), icon: siCloudflare },
  { match: (h) => h.includes('supabase.com'), icon: siSupabase },
  { match: (h) => h.includes('firebase.google.com'), icon: siFirebase },
  { match: (h) => h.includes('steampowered.com') || h.includes('steamcommunity.com'), icon: siSteam },
  { match: (h) => h.includes('asana.com'), icon: siAsana },
  { match: (h) => h.includes('atlassian.') && h.includes('jira'), icon: siJira },
  { match: (h) => h.includes('atlassian.') && h.includes('confluence'), icon: siConfluence },
  { match: (h) => h.includes('bitbucket.org'), icon: siBitbucket },
  { match: (h) => h.includes('paytm.com'), icon: siPaytm },
  { match: (h) => h.includes('swiggy.com'), icon: siSwiggy },
  { match: (h) => h.includes('zomato.com'), icon: siZomato },
  { match: (h) => h.includes('hackerrank.com'), icon: siHackerrank },
  { match: (h) => h.includes('codeforces.com'), icon: siCodeforces },
  { match: (h) => h.includes('geeksforgeeks.org'), icon: siGeeksforgeeks },
  { match: (h) => h.includes('soundcloud.com'), icon: siSoundcloud },
  { match: (h) => h.includes('vimeo.com'), icon: siVimeo },
  { match: (h) => h.includes('behance.net'), icon: siBehance },
  { match: (h) => h.includes('patreon.com'), icon: siPatreon },
  { match: (h) => h.includes('substack.com'), icon: siSubstack },
  { match: (h) => h.includes('ghost.org'), icon: siGhost },
  { match: (h) => h.includes('hashnode.'), icon: siHashnode },
  { match: (h) => h.includes('obsidian.md'), icon: siObsidian },
  { match: (h) => h.includes('raycast.com'), icon: siRaycast },
  { match: (h) => h.includes('arc.net'), icon: siArc },
  { match: (h) => h.includes('brave.com'), icon: siBrave },
  { match: (h) => h.includes('firefox.com') || h.includes('mozilla.org'), icon: siFirefox },
  { match: (h) => h.includes('proton.me') || h.includes('protonmail.com'), icon: siProtonmail },
  { match: (h) => h.includes('bitwarden.com'), icon: siBitwarden },
  { match: (h) => h.includes('1password.com'), icon: si1password },
  { match: (h) => h.includes('docker.com'), icon: siDocker },
  { match: (h) => h.includes('kubernetes.io'), icon: siKubernetes },
  { match: (h) => h.includes('npmjs.com'), icon: siNpm },
  { match: (h) => h.includes('yarnpkg.com'), icon: siYarn },
  { match: (h) => h.includes('pnpm.io'), icon: siPnpm },
  { match: (h) => h.includes('rust-lang.org'), icon: siRust },
  { match: (h) => h.includes('python.org'), icon: siPython },
  { match: (h) => h.includes('nodejs.org'), icon: siNodedotjs },
];

function findBundledSimpleIcon(url: string, label: string): SimpleIcon | null {
  const host = getHostname(url);
  const lowerLabel = label.toLowerCase();
  return SITE_ICON_RULES.find((rule) => rule.match(host, lowerLabel))?.icon ?? null;
}

interface SiteIconTileProps {
  label: string;
  url: string;
  mode?: 'themed' | 'favicon';
  themeHex?: string;
}

/**
 * Renders:
 * - For `mode="favicon"` (AI Agents): real site favicons with monogram fallback.
 * - For `mode="themed"` (Bookmarks / Launchpad):
 *   1. Bundled Simple Icons vector SVG matched to the active theme
 *   2. Dynamic Simple Icons SVG via cdn.simpleicons.org for any other brand
 *   3. Real website favicon fallback when no Simple Icon exists
 *   4. Themed monogram letter fallback if offline
 */
export function SiteIconTile({
  label,
  url,
  mode = 'themed',
  themeHex = 'f8fafc',
}: SiteIconTileProps) {
  const [fallbackTier, setFallbackTier] = useState<'cdn' | 'favicon' | 'monogram'>(
    mode === 'favicon' ? 'favicon' : 'cdn',
  );

  useEffect(() => {
    setFallbackTier(mode === 'favicon' ? 'favicon' : 'cdn');
  }, [url, mode]);

  const host = getHostname(url);
  const cleanHex = themeHex.replace('#', '') || 'f8fafc';

  if (mode === 'themed') {
    const bundled = findBundledSimpleIcon(url, label);
    if (bundled) {
      return (
        <span className="themed-site-icon">
          <svg
            viewBox="0 0 24 24"
            fill="currentColor"
            role="img"
            aria-label={bundled.title}
          >
            <path d={bundled.path} />
          </svg>
        </span>
      );
    }

    const brandSlug = extractBrandSlug(host);
    if (fallbackTier === 'cdn' && brandSlug) {
      return (
        <img
          src={`https://cdn.simpleicons.org/${encodeURIComponent(brandSlug)}/${encodeURIComponent(cleanHex)}`}
          alt={label}
          className="launchpad-favicon"
          onError={() => setFallbackTier('favicon')}
        />
      );
    }
  }

  if (fallbackTier === 'favicon' && host) {
    return (
      <img
        src={`https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`}
        alt={label}
        className="launchpad-favicon"
        onError={() => setFallbackTier('monogram')}
      />
    );
  }

  return (
    <span className="launchpad-monogram">
      {label.slice(0, 1).toUpperCase()}
    </span>
  );
}
