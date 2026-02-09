/**
 * App Configuration - Configuração Principal da Aplicação
 *
 * Conceitos aplicados:
 * - Dependency Injection: Configuração de providers
 * - Performance Optimization: OnPush, preloading
 * - Routing: Configuração de rotas
 */

import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withPreloading, PreloadAllModules, withRouterConfig } from '@angular/router';
import { provideClientHydration, withEventReplay } from '@angular/platform-browser';
import { provideAnimations } from '@angular/platform-browser/animations';
import { provideHttpClient, withFetch } from '@angular/common/http';

// Routes
import { routes } from './app.routes';

/**
 * Configuração principal da aplicação
 *
 * Demonstra configuração moderna do Angular com:
 * - Performance optimizations
 * - HTTP Client configuration
 * - Router configuration
 */
export const appConfig: ApplicationConfig = {
  providers: [
    // Global Error Listeners
    provideBrowserGlobalErrorListeners(),

    // Zone.js Configuration
    provideZoneChangeDetection({
      eventCoalescing: true,
      runCoalescing: true
    }),

    // Router Configuration
    provideRouter(
      routes,
      withPreloading(PreloadAllModules), // Preload all lazy modules
      withRouterConfig({
        onSameUrlNavigation: 'reload',
        paramsInheritanceStrategy: 'always'
      })
    ),

    // Client Hydration for SSR
    provideClientHydration(withEventReplay()),

    // Animations
    provideAnimations(),

    // HTTP Client
    provideHttpClient(
      withFetch() // Use Fetch API
    ),

    // Core Services são providedIn: 'root'
    // NgRx será configurado após resolver os erros de build
  ]
};
