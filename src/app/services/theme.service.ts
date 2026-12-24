import { Injectable, OnDestroy } from '@angular/core';
import { ThemePreference } from '../models/settings.model';
import { SettingsService } from './settings.service';

@Injectable({
  providedIn: 'root',
})
export class ThemeService implements OnDestroy {
  private mediaQuery: MediaQueryList | null = null;
  private readonly onSchemeChange = (): void => {
    this.apply(this.settings.snapshot().theme);
  };

  constructor(private readonly settings: SettingsService) {}

  initialize(): void {
    if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
      this.mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
      this.mediaQuery.addEventListener('change', this.onSchemeChange);
    }
    this.apply(this.settings.snapshot().theme);
    this.settings.settings$.subscribe((settings) => this.apply(settings.theme));
  }

  apply(theme: ThemePreference): void {
    if (typeof document === 'undefined') {
      return;
    }
    const dark = this.shouldUseDark(theme);
    document.body.classList.toggle('dark', dark);
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  }

  shouldUseDark(theme: ThemePreference): boolean {
    if (theme === 'dark') {
      return true;
    }
    if (theme === 'light') {
      return false;
    }
    return this.mediaQuery?.matches ?? false;
  }

  ngOnDestroy(): void {
    this.mediaQuery?.removeEventListener('change', this.onSchemeChange);
  }
}
