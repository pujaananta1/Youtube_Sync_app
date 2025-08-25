declare global {
  interface Window {
    YT: any;
    onYouTubeIframeAPIReady: () => void;
  }
}

let isAPILoaded = false;
let apiLoadPromise: Promise<void> | null = null;

export function loadYouTubeAPI(): Promise<void> {
  if (isAPILoaded) {
    return Promise.resolve();
  }

  if (apiLoadPromise) {
    return apiLoadPromise;
  }

  apiLoadPromise = new Promise((resolve) => {
    // Check if API is already loaded
    if (window.YT && window.YT.Player) {
      isAPILoaded = true;
      resolve();
      return;
    }

    // Set up the callback
    window.onYouTubeIframeAPIReady = () => {
      isAPILoaded = true;
      resolve();
    };

    // Load the API script
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const firstScriptTag = document.getElementsByTagName('script')[0];
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag);
  });

  return apiLoadPromise;
}

export interface PlayerEvents {
  onReady?: (event: any) => void;
  onStateChange?: (event: any) => void;
  onError?: (event: any) => void;
}

export function createPlayer(
  container: HTMLElement,
  videoId: string,
  events: PlayerEvents = {}
): any {
  if (!window.YT || !window.YT.Player) {
    throw new Error('YouTube API not loaded');
  }

  // Clear container
  container.innerHTML = '';

  const player = new window.YT.Player(container, {
    height: '100%',
    width: '100%',
    videoId: videoId,
    playerVars: {
      autoplay: 0,
      controls: 0,
      disablekb: 1,
      fs: 0,
      iv_load_policy: 3,
      modestbranding: 1,
      rel: 0,
      showinfo: 0,
    },
    events: {
      onReady: events.onReady,
      onStateChange: events.onStateChange,
      onError: events.onError,
    },
  });

  return player;
}

export function destroyPlayer(player: any): void {
  if (player && typeof player.destroy === 'function') {
    player.destroy();
  }
}

export function extractVideoId(url: string): string | null {
  const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?))\??v?=?([^#&?]*).*/;
  const match = url.match(regExp);
  return (match && match[7].length === 11) ? match[7] : null;
}
