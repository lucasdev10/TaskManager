/**
 * Auth Guard - Guard Pattern + Strategy Pattern
 *
 * Conceitos aplicados:
 * - Guard Pattern para proteção de rotas
 * - Strategy Pattern para diferentes estratégias de autenticação
 * - Dependency Injection
 * - RxJS Observables
 * - Functional Guards (Angular 14+)
 */

import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { CanActivateFn, CanMatchFn } from '@angular/router';
import { Observable, of, map, catchError } from 'rxjs';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Functional Guard para autenticação
 *
 * Functional Guards são a nova abordagem do Angular 14+
 * Mais simples e funcional que class-based guards
 */
export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const notificationService = inject(NotificationService);

  return authService.isAuthenticated$.pipe(
    map(isAuthenticated => {
      if (isAuthenticated) {
        return true;
      }

      // Salva a URL tentada para redirecionamento após login
      authService.setRedirectUrl(state.url);

      // Notifica o usuário
      notificationService.warning('Você precisa estar logado para acessar esta página');

      // Redireciona para login
      router.navigate(['/auth/login']);
      return false;
    }),
    catchError(() => {
      // Em caso de erro, redireciona para login
      router.navigate(['/auth/login']);
      return of(false);
    })
  );
};

/**
 * Guard para verificar roles específicas
 * Strategy Pattern: Diferentes estratégias baseadas em roles
 */
export const roleGuard = (requiredRoles: string[]): CanActivateFn => {
  return (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const notificationService = inject(NotificationService);

    return authService.currentUser$.pipe(
      map(user => {
        if (!user) {
          router.navigate(['/auth/login']);
          return false;
        }

        const hasRequiredRole = requiredRoles.some(role =>
          authService.hasRole(role)
        );

        if (!hasRequiredRole) {
          notificationService.error('Você não tem permissão para acessar esta página');
          router.navigate(['/dashboard']);
          return false;
        }

        return true;
      }),
      catchError(() => {
        router.navigate(['/auth/login']);
        return of(false);
      })
    );
  };
};

/**
 * Guard para verificar permissões específicas
 * Strategy Pattern: Estratégia baseada em permissões granulares
 */
export const permissionGuard = (requiredPermissions: string[]): CanActivateFn => {
  return (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const notificationService = inject(NotificationService);

    return authService.currentUser$.pipe(
      map(user => {
        if (!user) {
          router.navigate(['/auth/login']);
          return false;
        }

        const hasAllPermissions = requiredPermissions.every(permission =>
          authService.hasPermission(permission)
        );

        if (!hasAllPermissions) {
          notificationService.error('Você não tem as permissões necessárias');
          router.navigate(['/dashboard']);
          return false;
        }

        return true;
      }),
      catchError(() => {
        router.navigate(['/auth/login']);
        return of(false);
      })
    );
  };
};

/**
 * Guard para usuários não autenticados (ex: página de login)
 * Evita que usuários logados acessem páginas de autenticação
 */
export const guestGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  return authService.isAuthenticated$.pipe(
    map(isAuthenticated => {
      if (isAuthenticated) {
        // Se já está logado, redireciona para dashboard
        router.navigate(['/dashboard']);
        return false;
      }
      return true;
    })
  );
};

/**
 * Guard para verificar se o usuário é proprietário do recurso
 * Strategy Pattern: Estratégia baseada em ownership
 */
export const ownershipGuard = (resourceIdParam: string = 'id'): CanActivateFn => {
  return (route, state) => {
    const authService = inject(AuthService);
    const router = inject(Router);
    const notificationService = inject(NotificationService);

    const resourceId = route.paramMap.get(resourceIdParam);

    if (!resourceId) {
      router.navigate(['/dashboard']);
      return false;
    }

    return authService.currentUser$.pipe(
      map(user => {
        if (!user) {
          router.navigate(['/auth/login']);
          return false;
        }

        // Verifica se o usuário é admin ou proprietário do recurso
        if (authService.hasRole('ADMIN') || authService.isResourceOwner(resourceId)) {
          return true;
        }

        notificationService.error('Você não tem permissão para acessar este recurso');
        router.navigate(['/dashboard']);
        return false;
      }),
      catchError(() => {
        router.navigate(['/auth/login']);
        return of(false);
      })
    );
  };
};

/**
 * CanMatch Guard para lazy loading
 * Controla se um módulo pode ser carregado
 */
export const canMatchAuth: CanMatchFn = (route, segments) => {
  const authService = inject(AuthService);

  return authService.isAuthenticated$.pipe(
    map(isAuthenticated => isAuthenticated),
    catchError(() => of(false))
  );
};

/**
 * Guard composto que combina múltiplas verificações
 * Composite Pattern: Combina múltiplos guards
 */
export const compositeGuard = (guards: CanActivateFn[]): CanActivateFn => {
  return async (route, state) => {
    // Executa todos os guards em sequência
    for (const guard of guards) {
      const result = guard(route, state);

      // Se o guard retorna Observable, converte para Promise
      if (result instanceof Observable) {
        const resolved = await result.toPromise();
        if (!resolved) return false;
      } else if (result === false) {
        return false;
      }
    }

    return true;
  };
};

/**
 * Guard para verificar feature flags
 * Strategy Pattern: Estratégia baseada em feature toggles
 */
export const featureGuard = (featureName: string): CanActivateFn => {
  return (route, state) => {
    // Aqui você injetaria um FeatureFlagService
    // const featureFlagService = inject(FeatureFlagService);

    // Mock implementation
    const isFeatureEnabled = true; // featureFlagService.isEnabled(featureName);

    if (!isFeatureEnabled) {
      const router = inject(Router);
      const notificationService = inject(NotificationService);

      notificationService.info('Esta funcionalidade não está disponível no momento');
      router.navigate(['/dashboard']);
      return false;
    }

    return true;
  };
};

/**
 * Guard para verificar manutenção
 * Circuit Breaker Pattern: Bloqueia acesso durante manutenção
 */
export const maintenanceGuard: CanActivateFn = (route, state) => {
  // Aqui você injetaria um MaintenanceService
  // const maintenanceService = inject(MaintenanceService);

  const isUnderMaintenance = false; // maintenanceService.isUnderMaintenance();

  if (isUnderMaintenance) {
    const router = inject(Router);
    router.navigate(['/maintenance']);
    return false;
  }

  return true;
};

/**
 * Utility function para criar guards dinâmicos
 * Factory Pattern: Cria guards baseados em configuração
 */
export const createDynamicGuard = (config: {
  requireAuth?: boolean;
  requiredRoles?: string[];
  requiredPermissions?: string[];
  checkOwnership?: boolean;
  resourceIdParam?: string;
}): CanActivateFn => {
  return (route, state) => {
    const guards: CanActivateFn[] = [];

    if (config.requireAuth) {
      guards.push(authGuard);
    }

    if (config.requiredRoles?.length) {
      guards.push(roleGuard(config.requiredRoles));
    }

    if (config.requiredPermissions?.length) {
      guards.push(permissionGuard(config.requiredPermissions));
    }

    if (config.checkOwnership) {
      guards.push(ownershipGuard(config.resourceIdParam));
    }

    return compositeGuard(guards)(route, state);
  };
};
