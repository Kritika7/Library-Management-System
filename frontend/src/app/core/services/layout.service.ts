import { Injectable, signal } from '@angular/core';

const STORAGE_KEY = 'library.sidebarCollapsed';

@Injectable({ providedIn: 'root' })
export class LayoutService {
  readonly sidebarCollapsed = signal(this.readCollapsedPreference());
  readonly mobileSidebarOpen = signal(false);

  toggleSidebar(): void {
    this.sidebarCollapsed.update((collapsed) => {
      const next = !collapsed;
      this.persistCollapsedPreference(next);
      return next;
    });
  }

  expandSidebar(): void {
    this.sidebarCollapsed.set(false);
    this.persistCollapsedPreference(false);
  }

  collapseSidebar(): void {
    this.sidebarCollapsed.set(true);
    this.persistCollapsedPreference(true);
  }

  openMobileSidebar(): void {
    this.mobileSidebarOpen.set(true);
  }

  closeMobileSidebar(): void {
    this.mobileSidebarOpen.set(false);
  }

  toggleMobileSidebar(): void {
    this.mobileSidebarOpen.update((open) => !open);
  }

  private readCollapsedPreference(): boolean {
    if (typeof localStorage === 'undefined') {
      return false;
    }
    return localStorage.getItem(STORAGE_KEY) === 'true';
  }

  private persistCollapsedPreference(collapsed: boolean): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.setItem(STORAGE_KEY, String(collapsed));
  }
}
