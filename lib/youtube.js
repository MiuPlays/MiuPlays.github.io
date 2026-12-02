// Miu Plays on YouTube (https://www.youtube.com/@MiuPlayGames)
// Everything here runs on the server at build time (the site is a static export), so there are no
// CORS problems, no API key, and every rebuild picks up new playlists and videos automatically.
export const CHANNEL_ID = 'UCXPeQjZx1zGO14yMqHL4M8g';
export const CHANNEL_URL = 'https://www.youtube.com/@MiuPlayGames';

// Used only if the channel's playlists page can't be read during a build.
const FALLBACK_PLAYLIST_IDS = [
  'PLStuOVrmWQvczcaXz-N_Z6GdHM_pj_D6g', // Indie Games Worldwide
  'PLStuOVrmWQvd3eoou38j2Hldb2z9ye6Ju', // Sri Lankan Games
  'PLVritOqJlkvo', // Mobile Games
  'PLStuOVrmWQvfznxDX_BqPz9sj4pIuMi5k', // Repuls.io
];

const fetchText = async (url, init = {}) => {
  const res = await fetch(url, { signal: AbortSignal.timeout(10000), ...init });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.text();
};

const decode = (s) =>
  s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");

/** Playlist ids listed on the channel's Playlists tab, in the order YouTube shows them. */
async function discoverPlaylistIds() {
  try {
    const html = await fetchText(`https://www.youtube.com/channel/${CHANNEL_ID}/playlists`, {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en' },
    });
    const json = html.match(/var ytInitialData = (\{[\s\S]*?\});<\/script>/)?.[1];
    if (!json) return [];
    const ids = [];
    (function walk(o) {
      if (!o || typeof o !== 'object') return;
      if (o.lockupViewModel?.contentType === 'LOCKUP_CONTENT_TYPE_PLAYLIST') ids.push(o.lockupViewModel.contentId);
      if (o.gridPlaylistRenderer?.playlistId) ids.push(o.gridPlaylistRenderer.playlistId);
      for (const k in o) walk(o[k]);
    })(JSON.parse(json));
    return [...new Set(ids)];
  } catch {
    return [];
  }
}

async function readPlaylist(id) {
  try {
    const xml = await fetchText(`https://www.youtube.com/feeds/videos.xml?playlist_id=${id}`);
    const title = decode(xml.match(/<title>(.*?)<\/title>/)?.[1] ?? 'Playlist');
    const videos = [...xml.matchAll(/<entry>([\s\S]*?)<\/entry>/g)]
      .map(([, e]) => {
        const videoId = e.match(/<yt:videoId>(.*?)<\/yt:videoId>/)?.[1];
        const vTitle = e.match(/<title>(.*?)<\/title>/)?.[1];
        if (!videoId || !vTitle) return null;
        return {
          id: `yt-${videoId}`,
          title: decode(vTitle),
          releaseDate: (e.match(/<published>(.*?)<\/published>/)?.[1] ?? '').slice(0, 10),
          // 16:9; the card falls back to mqdefault if hq720 doesn't exist for a video
          thumbnail: `https://i.ytimg.com/vi/${videoId}/hq720.jpg`,
          videoUrl: `https://youtu.be/${videoId}`,
          tags: [],
          platform: [],
        };
      })
      .filter(Boolean);
    return { id, title, url: `https://www.youtube.com/playlist?list=${id}`, videos };
  } catch {
    return null;
  }
}

/** All playlists on the channel with their newest videos (the feed returns up to 15 per playlist). */
export async function getPlaylists() {
  const found = await discoverPlaylistIds();
  const ids = found.length ? found : FALLBACK_PLAYLIST_IDS;
  const lists = await Promise.all(ids.map(readPlaylist));
  return lists.filter((l) => l && l.videos.length > 0);
}

const toNumber = (text) => {
  const m = text?.match(/([\d.,]+)\s*([KMB])?/i);
  if (!m) return null;
  const mult = { K: 1e3, M: 1e6, B: 1e9 }[m[2]?.toUpperCase()] ?? 1;
  return Math.round(parseFloat(m[1].replace(/,/g, '')) * mult);
};

/** Subscribers / views / video count from the channel's About page (build time). */
export async function getChannelStats() {
  const fallback = { subscribers: 28, views: 3473, videos: 64 }; // last known, used if YouTube can't be read
  try {
    const html = await fetchText(`https://www.youtube.com/channel/${CHANNEL_ID}/about`, {
      headers: { 'User-Agent': 'Mozilla/5.0', 'Accept-Language': 'en' },
    });
    const pick = (key) => toNumber(html.match(new RegExp(`"${key}":"([^"]+)"`))?.[1]);
    return {
      subscribers: pick('subscriberCountText') ?? fallback.subscribers,
      views: pick('viewCountText') ?? fallback.views,
      videos: pick('videoCountText') ?? fallback.videos,
    };
  } catch {
    return fallback;
  }
}
