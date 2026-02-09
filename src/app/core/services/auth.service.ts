/**
 * Auth Service - Singleton Pattern + Observer Pattern + Strategy Pattern
 *
 * Conceitos aplicados:
 * - Singleton Pattern (providedIn: 'root')
 * - Observer Pattern com RxJS BehaviorSubject
 * - Strategy Pattern para diferentes métodos de autenticação
 * - JWT Token Management
 * - Local Storage Strategy
 * - Error Handling
 */

import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable, throwError, of, timer } from 'rxjs';
import { map, catchError, tap, switchMap, filter, take } from 'rxjs/operators';
import {
  AuthCredentials,
  AuthToken,
  AuthUser,
  User,
  UserRole,
  Permission,
  createUserId,
  createEmail
} from '../models';
import { NotificationService } from './notification.service';

/**
 * Interface para configuração de autenticação
 */
interface AuthConfig {
  readonly tokenKey: string;
  readonly refreshTokenKey: string;
  readonly userKey: string;
  readonly redirectUrlKey: string;
  readonly tokenRefreshThreshold: number; // minutos antes da expiração
}

/**
 * Service de Autenticação implementando múltiplos patterns
 */
@Injectable({
  providedIn: 'root' // Singleton Pattern
})
export class AuthService {

  // Dependency Injection
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  private readonly notificationService = inject(NotificationService);
  private readonly platformId = inject(PLATFORM_ID);
  private readonly isBrowser = isPlatformBrowser(this.platformId);

  // Configuração do serviço
  private readonly config: AuthConfig = {
    tokenKey: 'auth_token',
    refreshTokenKey: 'refresh_token',
    userKey: 'current_user',
    redirectUrlKey: 'redirect_url',
    tokenRefreshThreshold: 5 // 5 minutos
  };

  // BehaviorSubjects para estado reativo - Observer Pattern
  private readonly currentUserSubject = new BehaviorSubject<AuthUser | null>(null);
  private readonly isAuthenticatedSubject = new BehaviorSubject<boolean>(false);
  private readonly isLoadingSubject = new BehaviorSubject<boolean>(false);

  // Timer para refresh automático do token
  private tokenRefreshTimer?: ReturnType<typeof setTimeout>;

  // URLs da API
  private readonly apiUrls = {
    login: '/api/auth/login',
    logout: '/api/auth/logout',
    refresh: '/api/auth/refresh',
    profile: '/api/auth/profile'
  };

  constructor() {
    // Inicializa o serviço verificando se há um usuário logado
    this.initializeAuth();
  }

  // Observables públicos - Observer Pattern
  get currentUser$(): Observable<AuthUser | null> {
    return this.currentUserSubject.asObservable();
  }

  get isAuthenticated$(): Observable<boolean> {
    return this.isAuthenticatedSubject.asObservable();
  }

  get isLoading$(): Observable<boolean> {
    return this.isLoadingSubject.asObservable();
  }

  // Getters síncronos para acesso direto ao estado
  get currentUser(): AuthUser | null {
    return this.currentUserSubject.value;
  }

  get isAuthenticated(): boolean {
    return this.isAuthenticatedSubject.value;
  }

  /**
   * Login com credenciais
   * Strategy Pattern: Diferentes estratégias de autenticação
   */
  login(credentials: AuthCredentials): Observable<AuthUser> {
    this.setLoading(true);

    // Em produção, faria chamada HTTP real
    // return this.http.post<{ token: AuthToken; user: AuthUser }>(this.apiUrls.login, credentials)

    // Mock implementation para demonstração
    return this.mockLogin(credentials).pipe(
      tap(({ token, user }) => {
        this.handleSuccessfulAuth(token, user);
        this.notificationService.success(`Bem-vindo, ${user.firstName}!`);
      }),
      map(({ user }) => user),
      catchError(error => {
        this.handleAuthError(error);
        return throwError(() => error);
      }),
      finalize(() => this.setLoading(false))
    );
  }

  /**
   * Logout do usuário
   */
  logout(): Observable<void> {
    this.setLoading(true);

    // Em produção, faria chamada para invalidar o token no servidor
    // return this.http.post<void>(this.apiUrls.logout, {})

    return of(void 0).pipe(
      tap(() => {
        this.handleLogout();
        this.notificationService.info('Você foi desconectado com sucesso');
      }),
      finalize(() => this.setLoading(false))
    );
  }

  /**
   * Refresh do token JWT
   * Strategy Pattern: Estratégia de renovação automática
   */
  refreshToken(): Observable<AuthToken> {
    const refreshToken = this.getStoredRefreshToken();

    if (!refreshToken) {
      return throwError(() => new Error('No refresh token available'));
    }

    // Em produção:
    // return this.http.post<AuthToken>(this.apiUrls.refresh, { refreshToken })

    // Mock implementation
    return this.mockRefreshToken(refreshToken).pipe(
      tap(token => {
        this.storeToken(token);
        this.scheduleTokenRefresh(token);
      }),
      catchError(error => {
        this.handleTokenRefreshError(error);
        return throwError(() => error);
      })
    );
  }

  /**
   * Verifica se o usuário tem uma role específica
   * Strategy Pattern: Verificação baseada em roles
   */
  hasRole(role: UserRole | string): boolean {
    const user = this.currentUser;
    if (!user) return false;

    return user.role === role;
  }

  /**
   * Verifica se o usuário tem uma permissão específica
   * Strategy Pattern: Verificação baseada em permissões
   */
  hasPermission(permission: Permission | string): boolean {
    const user = this.currentUser;
    if (!user) return false;

    // Admin tem todas as permissões
    if (user.role === UserRole.ADMIN) return true;

    return user.permissions.includes(permission as string);
  }

  /**
   * Verifica se o usuário é proprietário de um recurso
   */
  isResourceOwner(resourceId: string): boolean {
    const user = this.currentUser;
    if (!user) return false;

    // Implementação específica dependeria do domínio
    // Por exemplo, verificar se o usuário criou o recurso
    return true; // Mock implementation
  }

  /**
   * Define URL de redirecionamento após login
   */
  setRedirectUrl(url: string): void {
    if (this.isBrowser) {
      localStorage.setItem(this.config.redirectUrlKey, url);
    }
  }

  /**
   * Obtém e limpa URL de redirecionamento
   */
  getAndClearRedirectUrl(): string | null {
    if (!this.isBrowser) {
      return null;
    }
    const url = localStorage.getItem(this.config.redirectUrlKey);
    if (url) {
      localStorage.removeItem(this.config.redirectUrlKey);
    }
    return url;
  }

  /**
   * Atualiza perfil do usuário
   */
  updateProfile(updates: Partial<AuthUser>): Observable<AuthUser> {
    this.setLoading(true);

    // Em produção:
    // return this.http.patch<AuthUser>(this.apiUrls.profile, updates)

    // Mock implementation
    return of({ ...this.currentUser!, ...updates }).pipe(
      tap(updatedUser => {
        this.setCurrentUser(updatedUser);
        this.storeUser(updatedUser);
        this.notificationService.success('Perfil atualizado com sucesso');
      }),
      finalize(() => this.setLoading(false))
    );
  }

  // Métodos privados

  /**
   * Inicializa o serviço de autenticação
   */
  private initializeAuth(): void {
    // Only run in browser environment
    if (!this.isBrowser) {
      return;
    }

    const storedToken = this.getStoredToken();
    const storedUser = this.getStoredUser();

    if (storedToken && storedUser && !this.isTokenExpired(storedToken)) {
      this.setCurrentUser(storedUser);
      this.setAuthenticated(true);
      this.scheduleTokenRefresh(storedToken);
    } else {
      this.clearStoredAuth();
    }
  }

  /**
   * Manipula autenticação bem-sucedida
   */
  private handleSuccessfulAuth(token: AuthToken, user: AuthUser): void {
    this.storeToken(token);
    this.storeUser(user);
    this.setCurrentUser(user);
    this.setAuthenticated(true);
    this.scheduleTokenRefresh(token);

    // Redireciona para URL salva ou dashboard
    const redirectUrl = this.getAndClearRedirectUrl() || '/dashboard';
    this.router.navigate([redirectUrl]);
  }

  /**
   * Manipula logout
   */
  private handleLogout(): void {
    this.clearStoredAuth();
    this.setCurrentUser(null);
    this.setAuthenticated(false);
    this.clearTokenRefreshTimer();
    this.router.navigate(['/auth/login']);
  }

  /**
   * Manipula erros de autenticação
   */
  private handleAuthError(error: any): void {
    let message = 'Erro na autenticação';

    if (error.status === 401) {
      message = 'Credenciais inválidas';
    } else if (error.status === 403) {
      message = 'Acesso negado';
    } else if (error.status >= 500) {
      message = 'Erro interno do servidor';
    }

    this.notificationService.error(message);
  }

  /**
   * Manipula erros de refresh token
   */
  private handleTokenRefreshError(error: any): void {
    console.error('Token refresh failed:', error);
    this.handleLogout();
  }

  /**
   * Agenda refresh automático do token
   */
  private scheduleTokenRefresh(token: AuthToken): void {
    this.clearTokenRefreshTimer();

    const expirationTime = this.getTokenExpirationTime(token);
    const refreshTime = expirationTime - (this.config.tokenRefreshThreshold * 60 * 1000);
    const timeUntilRefresh = refreshTime - Date.now();

    if (timeUntilRefresh > 0) {
      this.tokenRefreshTimer = setTimeout(() => {
        this.refreshToken().subscribe({
          error: (error) => console.error('Auto refresh failed:', error)
        });
      }, timeUntilRefresh);
    }
  }

  /**
   * Limpa timer de refresh
   */
  private clearTokenRefreshTimer(): void {
    if (this.tokenRefreshTimer) {
      clearTimeout(this.tokenRefreshTimer);
      this.tokenRefreshTimer = undefined;
    }
  }

  /**
   * Verifica se o token está expirado
   */
  private isTokenExpired(token: AuthToken): boolean {
    const expirationTime = this.getTokenExpirationTime(token);
    return Date.now() >= expirationTime;
  }

  /**
   * Obtém tempo de expiração do token
   */
  private getTokenExpirationTime(token: AuthToken): number {
    // Em produção, decodificaria o JWT para obter a expiração
    // Por agora, usa o expiresIn do token
    return Date.now() + (token.expiresIn * 1000);
  }

  // Storage methods - Strategy Pattern para persistência

  private storeToken(token: AuthToken): void {
    if (this.isBrowser) {
      localStorage.setItem(this.config.tokenKey, JSON.stringify(token));
    }
  }

  private getStoredToken(): AuthToken | null {
    if (!this.isBrowser) {
      return null;
    }
    const stored = localStorage.getItem(this.config.tokenKey);
    return stored ? JSON.parse(stored) : null;
  }

  private getStoredRefreshToken(): string | null {
    if (!this.isBrowser) {
      return null;
    }
    const token = this.getStoredToken();
    return token?.refreshToken || null;
  }

  private storeUser(user: AuthUser): void {
    if (this.isBrowser) {
      localStorage.setItem(this.config.userKey, JSON.stringify(user));
    }
  }

  private getStoredUser(): AuthUser | null {
    if (!this.isBrowser) {
      return null;
    }
    const stored = localStorage.getItem(this.config.userKey);
    return stored ? JSON.parse(stored) : null;
  }

  private clearStoredAuth(): void {
    if (this.isBrowser) {
      localStorage.removeItem(this.config.tokenKey);
      localStorage.removeItem(this.config.userKey);
      localStorage.removeItem(this.config.redirectUrlKey);
    }
  }

  // State management methods

  private setCurrentUser(user: AuthUser | null): void {
    this.currentUserSubject.next(user);
  }

  private setAuthenticated(authenticated: boolean): void {
    this.isAuthenticatedSubject.next(authenticated);
  }

  private setLoading(loading: boolean): void {
    this.isLoadingSubject.next(loading);
  }

  // Mock methods para demonstração

  private mockLogin(credentials: AuthCredentials): Observable<{ token: AuthToken; user: AuthUser }> {
    // Simula delay de rede
    return timer(1000).pipe(
      switchMap(() => {
        // Validação simples para demo
        if (credentials.email === 'admin@example.com' && credentials.password === 'admin123') {
          const token: AuthToken = {
            accessToken: 'mock-jwt-token',
            refreshToken: 'mock-refresh-token',
            expiresIn: 3600, // 1 hora
            tokenType: 'Bearer'
          };

          const user: AuthUser = {
            id: createUserId('user-1'),
            email: createEmail('admin@example.com'),
            firstName: 'Admin',
            lastName: 'User',
            role: UserRole.ADMIN,
            status: 'ACTIVE' as any,
            avatar: null,
            preferences: {
              theme: 'light',
              language: 'pt-BR',
              timezone: 'America/Sao_Paulo',
              notifications: {
                email: true,
                push: true,
                taskReminders: true,
                weeklyReport: false
              },
              dashboard: {
                defaultView: 'kanban',
                tasksPerPage: 20,
                showCompletedTasks: false
              }
            },
            createdAt: new Date(),
            updatedAt: new Date(),
            lastLoginAt: new Date(),
            permissions: ['admin:all']
          };

          return of({ token, user });
        } else {
          return throwError(() => ({ status: 401, message: 'Invalid credentials' }));
        }
      })
    );
  }

  private mockRefreshToken(refreshToken: string): Observable<AuthToken> {
    return timer(500).pipe(
      switchMap(() => {
        const newToken: AuthToken = {
          accessToken: 'new-mock-jwt-token',
          refreshToken: 'new-mock-refresh-token',
          expiresIn: 3600,
          tokenType: 'Bearer'
        };
        return of(newToken);
      })
    );
  }
}

// Utility function para importação limpa
function finalize<T>(callback: () => void) {
  return (source: Observable<T>) => source.pipe(
    tap({
      complete: callback,
      error: callback
    })
  );
}
