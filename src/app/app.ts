/**
 * App Component - Componente Raiz da Aplicação
 *
 * Conceitos aplicados:
 * - OnPush Change Detection: Performance otimizada
 * - RxJS Observables: Programação reativa
 * - Layout Management: Gerenciamento de layout
 * - Theme Management: Sistema de temas
 * - Error Boundary: Tratamento de erros globais
 */

import { Component, OnInit, OnDestroy, ChangeDetectionStrategy, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet, RouterLink, RouterLinkActive, Router, NavigationEnd, ActivatedRoute } from '@angular/router';
import { Observable, Subject } from 'rxjs';
import { takeUntil, filter, map } from 'rxjs/operators';

// Services
import { AuthService } from './core/services/auth.service';
import { NotificationService } from './core/services/notification.service';

/**
 * App Component - Componente raiz da aplicação
 *
 * Responsabilidades:
 * - Layout principal da aplicação
 * - Gerenciamento de autenticação global
 * - Sistema de notificações
 * - Tema da aplicação
 * - Error boundary
 */
@Component({
  selector: 'app-root',
  imports: [
    CommonModule,
    RouterOutlet,
    RouterLink,
    RouterLinkActive
  ],
  templateUrl: './app.html',
  styleUrl: './app.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class App implements OnInit, OnDestroy {

  // Dependency Injection
  private readonly authService = inject(AuthService);
  private readonly notificationService = inject(NotificationService);
  private readonly router = inject(Router);

  // Signals
  protected readonly title = signal('Task Manager - Gerenciador de Tarefas Avançado');

  // Destroy subject para cleanup
  private readonly destroy$ = new Subject<void>();

  // Observables para o template
  readonly isAuthenticated$ = this.authService.isAuthenticated$;
  readonly currentUser$ = this.authService.currentUser$;
  readonly isLoading$ = this.authService.isLoading$;

  // UI State
  readonly sidebarOpen$ = new Observable<boolean>();
  readonly breadcrumbs$ = this.createBreadcrumbs();

  /**
   * Lifecycle Hooks
   */
  ngOnInit(): void {
    this.initializeApp();
    this.setupRouterEvents();
    this.setupErrorHandling();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Public Methods - Chamados pelo template
   */

  toggleSidebar(): void {
    console.log('Toggle sidebar');
  }

  closeSidebar(): void {
    console.log('Close sidebar');
  }

  logout(): void {
    this.authService.logout().subscribe({
      next: () => {
        this.router.navigate(['/auth/login']);
      },
      error: (error) => {
        console.error('Logout error:', error);
        this.notificationService.error('Erro ao fazer logout');
      }
    });
  }

  skipToMainContent(event: Event): void {
    if (typeof document === 'undefined') {
      return;
    }
    event.preventDefault();
    const mainContent = document.getElementById('main-content');
    if (mainContent) {
      mainContent.focus();
      mainContent.scrollIntoView();
    }
  }

  /**
   * Private Methods
   */

  private initializeApp(): void {
    console.log('🚀 Task Manager App initialized');
    this.setupInitialTheme();
    this.setupServiceWorker();
  }

  private setupRouterEvents(): void {
    this.router.events
      .pipe(
        filter(event => event instanceof NavigationEnd),
        takeUntil(this.destroy$)
      )
      .subscribe((event: NavigationEnd) => {
        this.trackPageView(event.url);
        if (typeof window !== 'undefined') {
          window.scrollTo(0, 0);
        }
        this.updatePageTitle(event.url);
      });
  }

  private setupErrorHandling(): void {
    if (typeof window === 'undefined') {
      return;
    }

    window.addEventListener('error', (event) => {
      console.error('Global error:', event.error);
      this.notificationService.error('Ocorreu um erro inesperado');
    });

    window.addEventListener('unhandledrejection', (event) => {
      console.error('Unhandled promise rejection:', event.reason);
      this.notificationService.error('Erro de conexão');
    });
  }

  private setupInitialTheme(): void {
    // Only run in browser
    if (typeof window === 'undefined') {
      return;
    }

    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const savedTheme = localStorage.getItem('theme');

    const theme = savedTheme || (prefersDark ? 'dark' : 'light');
    document.documentElement.setAttribute('data-theme', theme);

    window.matchMedia('(prefers-color-scheme: dark)')
      .addEventListener('change', (e) => {
        if (!localStorage.getItem('theme')) {
          const newTheme = e.matches ? 'dark' : 'light';
          document.documentElement.setAttribute('data-theme', newTheme);
        }
      });
  }

  private setupServiceWorker(): void {
    if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
      return;
    }

    navigator.serviceWorker.register('/sw.js')
      .then(registration => {
        console.log('SW registered:', registration);
      })
      .catch(error => {
        console.log('SW registration failed:', error);
      });
  }

  private createBreadcrumbs(): Observable<Breadcrumb[]> {
    return this.router.events.pipe(
      filter(event => event instanceof NavigationEnd),
      map(() => {
        const breadcrumbs: Breadcrumb[] = [];
        let route: ActivatedRoute | null = this.router.routerState.root;

        while (route) {
          if (route.snapshot.data['breadcrumb']) {
            breadcrumbs.push({
              label: route.snapshot.data['breadcrumb'],
              url: route.snapshot.url.join('/')
            });
          }
          route = route.firstChild;
        }

        return breadcrumbs;
      })
    );
  }

  private trackPageView(url: string): void {
    if (typeof gtag !== 'undefined') {
      gtag('config', 'GA_MEASUREMENT_ID', {
        page_path: url
      });
    }
  }

  private updatePageTitle(url: string): void {
    if (typeof document === 'undefined') {
      return;
    }

    const route = this.router.routerState.root;
    let title = 'Task Manager';

    if (route.firstChild && route.firstChild.snapshot.data['title']) {
      title = `${route.firstChild.snapshot.data['title']} - Task Manager`;
    }

    document.title = title;
  }
}

/**
 * Interface para breadcrumbs
 */
interface Breadcrumb {
  label: string;
  url: string;
}

/**
 * Declaração global para gtag (Google Analytics)
 */
declare let gtag: Function;
