import {
  createGameplayEventTracker,
  CrazyGamesEnvironment,
} from './crazyGamesPolicy';

type CrazyGamesAdType = 'midgame' | 'rewarded';

interface CrazyGamesAdError {
  code?: string;
  message?: string;
  reason?: string;
}

interface CrazyGamesAdCallbacks {
  adStarted: () => void;
  adFinished: () => void;
  adError: (error: unknown, errorData?: CrazyGamesAdError) => void;
}

interface CrazyGamesSDKv3 {
  init: () => Promise<void>;
  environment?: 'crazygames' | 'local' | 'disabled';
  game: {
    loadingStart: () => void;
    loadingStop: () => void;
    gameplayStart: () => void;
    gameplayStop: () => void;
  };
  ad: {
    requestAd: (adType: CrazyGamesAdType, callbacks: CrazyGamesAdCallbacks) => void;
  };
  data: {
    getItem: (key: string) => string | null;
    setItem: (key: string, value: string) => void;
    removeItem: (key: string) => void;
    clear: () => void;
  };
}

declare global {
  interface Window {
    CrazyGames?: {
      SDK?: CrazyGamesSDKv3;
    };
  }
}

export interface AdRequestResult {
  completed: boolean;
  reason?: string;
}

const SDK_WAIT_TIMEOUT_MS = 2200;
const INIT_TIMEOUT_MS = 4000;
const AD_START_TIMEOUT_MS = 8000;

/**
 * Thin, strictly typed wrapper around the official CrazyGames HTML5 SDK v3.
 * Uses only documented v3 APIs and degrades safely during local development,
 * offline sessions, or when the SDK script is blocked.
 */
class CrazyGamesService {
  private sdk: CrazyGamesSDKv3 | null = null;
  private initialized = false;
  private initPromise: Promise<CrazyGamesEnvironment> | null = null;
  private environment: CrazyGamesEnvironment = 'unavailable';
  private loadingStarted = false;
  private loadingStopped = false;
  private adInFlight = false;
  private readonly gameplayTracker = createGameplayEventTracker();

  public getEnvironment(): CrazyGamesEnvironment {
    return this.environment;
  }

  public isReady(): boolean {
    return this.initialized;
  }

  public isAdInFlight(): boolean {
    return this.adInFlight;
  }

  public canRequestAds(): boolean {
    return (
      this.initialized &&
      this.sdk !== null &&
      typeof this.sdk.ad?.requestAd === 'function' &&
      (this.environment === 'crazygames' || this.environment === 'local')
    );
  }

  public async init(): Promise<CrazyGamesEnvironment> {
    if (this.initialized) return this.environment;
    if (this.initPromise) return this.initPromise;

    this.initPromise = (async () => {
      if (typeof window === 'undefined') {
        this.environment = 'unavailable';
        return this.environment;
      }

      const candidate = await this.waitForSdk(SDK_WAIT_TIMEOUT_MS);
      if (!candidate || typeof candidate.init !== 'function') {
        this.environment = 'unavailable';
        this.sdk = null;
        return this.environment;
      }

      try {
        await Promise.race([
          candidate.init(),
          new Promise<never>((_, reject) =>
            window.setTimeout(() => reject(new Error('cg_init_timeout')), INIT_TIMEOUT_MS)
          ),
        ]);
        this.sdk = candidate;
        const rawEnv = candidate.environment;
        this.environment =
          rawEnv === 'crazygames' || rawEnv === 'local' || rawEnv === 'disabled'
            ? rawEnv
            : 'unavailable';
        this.initialized = true;
      } catch {
        this.sdk = null;
        this.environment = 'unavailable';
      }

      return this.environment;
    })();

    return this.initPromise;
  }

  private waitForSdk(timeoutMs: number): Promise<CrazyGamesSDKv3 | null> {
    if (typeof window === 'undefined') return Promise.resolve(null);
    if (window.CrazyGames?.SDK) return Promise.resolve(window.CrazyGames.SDK);

    return new Promise((resolve) => {
      const start = Date.now();
      const timer = window.setInterval(() => {
        if (window.CrazyGames?.SDK) {
          window.clearInterval(timer);
          resolve(window.CrazyGames.SDK);
          return;
        }
        if (Date.now() - start >= timeoutMs) {
          window.clearInterval(timer);
          resolve(null);
        }
      }, 60);
    });
  }

  public loadingStart(): void {
    if (this.loadingStarted) return;
    this.loadingStarted = true;
    try {
      this.sdk?.game?.loadingStart?.();
    } catch {
      // Ignore unavailable SDK lifecycle errors
    }
  }

  public loadingStop(): void {
    if (this.loadingStopped) return;
    this.loadingStopped = true;
    try {
      this.sdk?.game?.loadingStop?.();
    } catch {
      // Ignore unavailable SDK lifecycle errors
    }
  }

  public setGameplayActive(active: boolean): void {
    if (!this.initialized || !this.sdk?.game) return;
    const transition = this.gameplayTracker.setActive(active);
    if (!transition) return;
    try {
      if (transition === 'start') {
        this.sdk.game.gameplayStart();
      } else {
        this.sdk.game.gameplayStop();
      }
    } catch {
      // Keep local play unaffected if SDK lifecycle fails
    }
  }

  public readDataItem(key: string): string | null {
    if (!this.initialized || !this.sdk?.data?.getItem) return null;
    try {
      return this.sdk.data.getItem(key);
    } catch {
      // Throws dataModuleDisabled if Progress Save is disabled in portal
      return null;
    }
  }

  public writeDataItem(key: string, value: string): boolean {
    if (!this.initialized || !this.sdk?.data?.setItem) return false;
    try {
      this.sdk.data.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  }

  public removeDataItem(key: string): void {
    if (!this.initialized || !this.sdk?.data?.removeItem) return;
    try {
      this.sdk.data.removeItem(key);
    } catch {
      // Ignore unavailable data module
    }
  }

  public requestAd(
    adType: CrazyGamesAdType,
    hooks?: {
      onStart?: () => void;
    }
  ): Promise<AdRequestResult> {
    if (!this.canRequestAds() || !this.sdk || this.adInFlight) {
      return Promise.resolve({ completed: false, reason: 'unavailable' });
    }

    this.adInFlight = true;
    return new Promise((resolve) => {
      let settled = false;
      let started = false;
      let preStartTimer: number | null = null;

      const finish = (result: AdRequestResult) => {
        if (settled) return;
        settled = true;
        if (preStartTimer !== null && typeof window !== 'undefined') {
          window.clearTimeout(preStartTimer);
          preStartTimer = null;
        }
        this.adInFlight = false;
        resolve(result);
      };

      if (typeof window !== 'undefined') {
        preStartTimer = window.setTimeout(() => {
          if (!started) {
            finish({ completed: false, reason: 'timeout' });
          }
        }, AD_START_TIMEOUT_MS);
      }

      const callbacks: CrazyGamesAdCallbacks = {
        adStarted: () => {
          started = true;
          if (preStartTimer !== null && typeof window !== 'undefined') {
            window.clearTimeout(preStartTimer);
            preStartTimer = null;
          }
          hooks?.onStart?.();
        },
        adFinished: () => {
          finish({ completed: true });
        },
        adError: (error: unknown, errorData?: CrazyGamesAdError) => {
          const reason =
            errorData?.reason ??
            (typeof error === 'object' && error !== null && 'code' in error
              ? String((error as { code?: unknown }).code)
              : undefined) ??
            'unfilled';
          finish({ completed: false, reason });
        },
      };

      try {
        this.sdk!.ad.requestAd(adType, callbacks);
      } catch {
        finish({ completed: false, reason: 'exception' });
      }
    });
  }
}

export const crazyGames = new CrazyGamesService();
