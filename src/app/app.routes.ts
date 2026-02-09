/**
 * App Routes - Configuração de Rotas da Aplicação
 *
 * Conceitos aplicados:
 * - Lazy Loading: Carregamento sob demanda de módulos
 * - Route Guards: Proteção de rotas (será implementado)
 * - Route Data: Metadados de rotas
 * - Nested Routes: Rotas aninhadas
 */

import { Routes } from '@angular/router';

/**
 * Configuração de rotas da aplicação
 *
 * Demonstra:
 * - Estrutura básica de rotas
 * - Metadados de rota
 * - Redirecionamentos
 *
 * Nota: Componentes serão criados conforme necessário
 */
export const routes: Routes = [
  // Redirect root to home
  {
    path: '',
    redirectTo: '/home',
    pathMatch: 'full'
  },

  // Home Page (temporary)
  {
    path: 'home',
    loadComponent: () => import('./features/home/home.component').then(m => m.HomeComponent),
    data: {
      title: 'Home',
      description: 'Página inicial do Task Manager',
      breadcrumb: 'Home'
    }
  },

  // Wildcard route - deve ser a última rota
  {
    path: '**',
    redirectTo: '/home'
  }
];
