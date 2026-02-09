/**
 * Welcome Component - Página de Boas-vindas
 *
 * Conceitos aplicados:
 * - Standalone Component
 * - OnPush Change Detection
 * - Signals (Angular 17+)
 * - Responsive Design
 */

import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-welcome',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="welcome-container">
      <div class="welcome-content">
        <header class="welcome-header">
          <h1 class="welcome-title">{{ title() }}</h1>
          <p class="welcome-subtitle">{{ subtitle() }}</p>
        </header>

        <section class="features-section">
          <h2>Conceitos Implementados</h2>
          <div class="features-grid">
            <div class="feature-card" *ngFor="let feature of features(); trackBy: trackByFeature">
              <div class="feature-icon">{{ feature.icon }}</div>
              <h3>{{ feature.title }}</h3>
              <p>{{ feature.description }}</p>
            </div>
          </div>
        </section>

        <section class="navigation-section">
          <h2>Explore o Projeto</h2>
          <div class="nav-buttons">
            <a routerLink="/dashboard" class="nav-button primary">
              📊 Dashboard
            </a>
            <a routerLink="/tasks" class="nav-button secondary">
              ✅ Tarefas
            </a>
            <a routerLink="/settings" class="nav-button secondary">
              ⚙️ Configurações
            </a>
            <a routerLink="/about" class="nav-button secondary">
              ℹ️ Sobre
            </a>
          </div>
        </section>

        <footer class="welcome-footer">
          <p>Projeto educacional demonstrando conceitos avançados do Angular</p>
        </footer>
      </div>
    </div>
  `,
  styles: [`
    .welcome-container {
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 2rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    }

    .welcome-content {
      max-width: 1200px;
      width: 100%;
      background: white;
      border-radius: 1rem;
      padding: 3rem;
      box-shadow: 0 20px 40px rgba(0, 0, 0, 0.1);
    }

    .welcome-header {
      text-align: center;
      margin-bottom: 3rem;
    }

    .welcome-title {
      font-size: 3rem;
      font-weight: 700;
      color: #2d3748;
      margin: 0 0 1rem 0;
    }

    .welcome-subtitle {
      font-size: 1.25rem;
      color: #718096;
      margin: 0;
    }

    .features-section {
      margin-bottom: 3rem;
    }

    .features-section h2 {
      text-align: center;
      color: #2d3748;
      margin-bottom: 2rem;
    }

    .features-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
      gap: 1.5rem;
    }

    .feature-card {
      background: #f7fafc;
      padding: 1.5rem;
      border-radius: 0.5rem;
      text-align: center;
      border: 1px solid #e2e8f0;
    }

    .feature-icon {
      font-size: 2rem;
      margin-bottom: 1rem;
    }

    .feature-card h3 {
      color: #2d3748;
      margin: 0 0 0.5rem 0;
    }

    .feature-card p {
      color: #718096;
      margin: 0;
      font-size: 0.9rem;
    }

    .navigation-section {
      margin-bottom: 2rem;
    }

    .navigation-section h2 {
      text-align: center;
      color: #2d3748;
      margin-bottom: 2rem;
    }

    .nav-buttons {
      display: flex;
      gap: 1rem;
      justify-content: center;
      flex-wrap: wrap;
    }

    .nav-button {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      border-radius: 0.5rem;
      text-decoration: none;
      font-weight: 500;
      transition: all 0.2s ease;
    }

    .nav-button.primary {
      background: #667eea;
      color: white;
    }

    .nav-button.primary:hover {
      background: #5a67d8;
      transform: translateY(-2px);
    }

    .nav-button.secondary {
      background: #edf2f7;
      color: #4a5568;
    }

    .nav-button.secondary:hover {
      background: #e2e8f0;
      transform: translateY(-2px);
    }

    .welcome-footer {
      text-align: center;
      padding-top: 2rem;
      border-top: 1px solid #e2e8f0;
    }

    .welcome-footer p {
      color: #718096;
      margin: 0;
    }

    @media (max-width: 768px) {
      .welcome-content {
        padding: 2rem;
      }

      .welcome-title {
        font-size: 2rem;
      }

      .features-grid {
        grid-template-columns: 1fr;
      }

      .nav-buttons {
        flex-direction: column;
        align-items: center;
      }

      .nav-button {
        width: 200px;
        justify-content: center;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class WelcomeComponent {

  // Signals para dados reativos
  readonly title = signal('Task Manager Angular Avançado');
  readonly subtitle = signal('Projeto educacional com os conceitos mais avançados do Angular');

  readonly features = signal([
    {
      id: 'clean-code',
      icon: '🧹',
      title: 'Clean Code & SOLID',
      description: 'Princípios SOLID aplicados em toda a arquitetura'
    },
    {
      id: 'design-patterns',
      icon: '🎨',
      title: 'Design Patterns',
      description: 'Observer, Singleton, Factory, Repository e mais'
    },
    {
      id: 'ngrx',
      icon: '🏪',
      title: 'NgRx Store',
      description: 'State management avançado com Redux pattern'
    },
    {
      id: 'rxjs',
      icon: '🔄',
      title: 'RxJS Avançado',
      description: 'Programação reativa com operators complexos'
    },
    {
      id: 'typescript',
      icon: '🧪',
      title: 'TypeScript Avançado',
      description: 'Branded types, utility types e generics'
    },
    {
      id: 'performance',
      icon: '⚡',
      title: 'Performance',
      description: 'OnPush, lazy loading e otimizações'
    },
    {
      id: 'accessibility',
      icon: '♿',
      title: 'Accessibility',
      description: 'ARIA, keyboard navigation e screen readers'
    },
    {
      id: 'testing',
      icon: '🧪',
      title: 'Testing',
      description: 'Estrutura preparada para testes unitários e E2E'
    }
  ]);

  /**
   * TrackBy function para performance em *ngFor
   */
  trackByFeature(index: number, feature: any): string {
    return feature.id;
  }
}
