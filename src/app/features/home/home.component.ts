/**
 * Home Component - Página Inicial Temporária
 *
 * Conceitos aplicados:
 * - Standalone Component: Componente independente
 * - OnPush Change Detection: Performance otimizada
 * - Signal-based State: Estado reativo com signals
 */

import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';

/**
 * Home Component - Página inicial temporária
 *
 * Este componente serve como página inicial enquanto
 * outros componentes são desenvolvidos
 */
@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterLink],
  template: `
    <div class="home-container">
      <header class="home-header">
        <h1 class="home-title">{{ title() }}</h1>
        <p class="home-subtitle">{{ subtitle() }}</p>
      </header>

      <main class="home-content">
        <section class="features-section">
          <h2>Conceitos Implementados</h2>
          <div class="features-grid">
            <div class="feature-card" *ngFor="let feature of features()">
              <div class="feature-icon">{{ feature.icon }}</div>
              <h3 class="feature-title">{{ feature.title }}</h3>
              <p class="feature-description">{{ feature.description }}</p>
            </div>
          </div>
        </section>

        <section class="architecture-section">
          <h2>Arquitetura do Projeto</h2>
          <div class="architecture-info">
            <div class="arch-item">
              <strong>Core Module:</strong> Services singleton, guards, models
            </div>
            <div class="arch-item">
              <strong>Shared Module:</strong> Componentes reutilizáveis, pipes, directives
            </div>
            <div class="arch-item">
              <strong>Feature Modules:</strong> Funcionalidades específicas
            </div>
            <div class="arch-item">
              <strong>Store (NgRx):</strong> State management centralizado
            </div>
          </div>
        </section>

        <section class="getting-started">
          <h2>Como Estudar Este Projeto</h2>
          <ol class="study-steps">
            <li>Explore a documentação em <code>CONCEITOS_AVANCADOS_ANGULAR.md</code></li>
            <li>Analise a estrutura de pastas e arquitetura</li>
            <li>Estude os services em <code>src/app/core/services/</code></li>
            <li>Examine o NgRx store em <code>src/app/store/</code></li>
            <li>Analise os componentes em <code>src/app/shared/components/</code></li>
          </ol>
        </section>
      </main>

      <footer class="home-footer">
        <p>&copy; 2026 Task Manager - Projeto Educacional Angular Avançado</p>
      </footer>
    </div>
  `,
  styleUrls: ['./home.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class HomeComponent {

  // Signals para estado reativo
  readonly title = signal('Task Manager - Angular Avançado');
  readonly subtitle = signal('Projeto educacional demonstrando conceitos avançados do Angular');

  readonly features = signal([
    {
      icon: '🧹',
      title: 'Clean Code & SOLID',
      description: 'Princípios SOLID aplicados em toda a arquitetura'
    },
    {
      icon: '🎨',
      title: 'Design Patterns',
      description: 'Observer, Singleton, Factory, Repository e mais'
    },
    {
      icon: '🏪',
      title: 'NgRx Store',
      description: 'State management avançado com Actions, Reducers, Effects'
    },
    {
      icon: '🔄',
      title: 'RxJS Reativo',
      description: 'Programação reativa com operators avançados'
    },
    {
      icon: '🎯',
      title: 'Performance',
      description: 'OnPush, Lazy Loading, Memoization'
    },
    {
      icon: '♿',
      title: 'Accessibility',
      description: 'ARIA, keyboard navigation, screen readers'
    },
    {
      icon: '🎨',
      title: 'Design System',
      description: 'Atomic Design com tokens centralizados'
    },
    {
      icon: '🔒',
      title: 'Security',
      description: 'Guards, validators, JWT management'
    },
    {
      icon: '🧪',
      title: 'TypeScript Avançado',
      description: 'Branded types, utility types, generics'
    }
  ]);
}
