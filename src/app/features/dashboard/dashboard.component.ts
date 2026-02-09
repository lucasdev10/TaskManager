/**
 * Dashboard Component - Painel Principal
 *
 * Conceitos aplicados:
 * - Standalone Component
 * - OnPush Change Detection
 * - NgRx Store Integration
 * - Reactive Programming
 * - Performance Optimization
 */

import { Component, ChangeDetectionStrategy, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Store } from '@ngrx/store';
import { Observable } from 'rxjs';

// Store
import { AppState } from '../../store/models/app-state.interface';
import { TaskActions } from '../../store/actions/task.actions';
import {
  selectAllTasks,
  selectTaskStatistics,
  selectTaskLoading
} from '../../store/selectors/task.selectors';

// Models
import { Task } from '../../core/models';

// Pipes
import { TaskStatusPipe } from '../../shared/pipes/task-status.pipe';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, TaskStatusPipe],
  template: `
    <div class="dashboard-container">
      <header class="dashboard-header">
        <h1>Dashboard</h1>
        <p>Visão geral das suas tarefas e produtividade</p>
      </header>

      <!-- Loading State -->
      <div *ngIf="isLoading$ | async" class="loading-state">
        <div class="spinner"></div>
        <p>Carregando dados...</p>
      </div>

      <!-- Dashboard Content -->
      <div *ngIf="!(isLoading$ | async)" class="dashboard-content">

        <!-- Statistics Cards -->
        <section class="stats-section">
          <h2>Estatísticas</h2>
          <div class="stats-grid" *ngIf="statistics$ | async as stats">
            <div class="stat-card total">
              <div class="stat-icon">📋</div>
              <div class="stat-content">
                <h3>Total de Tarefas</h3>
                <p class="stat-number">{{ stats.total }}</p>
              </div>
            </div>

            <div class="stat-card todo">
              <div class="stat-icon">⏳</div>
              <div class="stat-content">
                <h3>A Fazer</h3>
                <p class="stat-number">{{ stats.byStatus['TODO'] || 0 }}</p>
              </div>
            </div>

            <div class="stat-card progress">
              <div class="stat-icon">🔄</div>
              <div class="stat-content">
                <h3>Em Progresso</h3>
                <p class="stat-number">{{ stats.byStatus['IN_PROGRESS'] || 0 }}</p>
              </div>
            </div>

            <div class="stat-card done">
              <div class="stat-icon">✅</div>
              <div class="stat-content">
                <h3>Concluídas</h3>
                <p class="stat-number">{{ stats.byStatus['DONE'] || 0 }}</p>
              </div>
            </div>

            <div class="stat-card completion">
              <div class="stat-icon">📊</div>
              <div class="stat-content">
                <h3>Taxa de Conclusão</h3>
                <p class="stat-number">{{ stats.completionRate }}%</p>
              </div>
            </div>

            <div class="stat-card overdue">
              <div class="stat-icon">⚠️</div>
              <div class="stat-content">
                <h3>Atrasadas</h3>
                <p class="stat-number">{{ stats.overdueTasks }}</p>
              </div>
            </div>
          </div>
        </section>

        <!-- Recent Tasks -->
        <section class="recent-tasks-section">
          <h2>Tarefas Recentes</h2>
          <div class="tasks-list" *ngIf="tasks$ | async as tasks">
            <div
              *ngFor="let task of tasks | slice:0:5; trackBy: trackByTaskId"
              class="task-item"
              [class]="'task-' + task.status.toLowerCase()">

              <div class="task-status">
                <span class="status-badge" [class]="'status-' + task.status.toLowerCase()">
                  {{ task.status | taskStatus:'pt-BR':'label' }}
                </span>
              </div>

              <div class="task-content">
                <h4>{{ task.title }}</h4>
                <p>{{ task.description | slice:0:100 }}{{ task.description.length > 100 ? '...' : '' }}</p>

                <div class="task-meta">
                  <span class="priority" [class]="'priority-' + task.priority.toLowerCase()">
                    {{ task.priority | taskStatus:'pt-BR':'label' }}
                  </span>
                  <span class="due-date" *ngIf="task.dueDate">
                    Vence em: {{ task.dueDate | date:'dd/MM/yyyy' }}
                  </span>
                </div>
              </div>
            </div>

            <div *ngIf="tasks.length === 0" class="empty-state">
              <div class="empty-icon">📝</div>
              <h3>Nenhuma tarefa encontrada</h3>
              <p>Comece criando sua primeira tarefa!</p>
              <button class="create-task-btn" (click)="createTask()">
                Criar Tarefa
              </button>
            </div>
          </div>
        </section>

        <!-- Quick Actions -->
        <section class="quick-actions-section">
          <h2>Ações Rápidas</h2>
          <div class="actions-grid">
            <button class="action-btn primary" (click)="createTask()">
              <span class="action-icon">➕</span>
              <span>Nova Tarefa</span>
            </button>

            <button class="action-btn secondary" (click)="viewAllTasks()">
              <span class="action-icon">📋</span>
              <span>Ver Todas</span>
            </button>

            <button class="action-btn secondary" (click)="refreshData()">
              <span class="action-icon">🔄</span>
              <span>Atualizar</span>
            </button>
          </div>
        </section>
      </div>
    </div>
  `,
  styles: [`
    .dashboard-container {
      padding: 2rem;
      max-width: 1200px;
      margin: 0 auto;
    }

    .dashboard-header {
      margin-bottom: 2rem;
    }

    .dashboard-header h1 {
      font-size: 2.5rem;
      color: var(--color-text-primary, #2d3748);
      margin: 0 0 0.5rem 0;
    }

    .dashboard-header p {
      color: var(--color-text-secondary, #718096);
      margin: 0;
      font-size: 1.1rem;
    }

    .loading-state {
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      padding: 4rem;
      text-align: center;
    }

    .spinner {
      width: 40px;
      height: 40px;
      border: 3px solid #e2e8f0;
      border-top: 3px solid #667eea;
      border-radius: 50%;
      animation: spin 1s linear infinite;
      margin-bottom: 1rem;
    }

    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }

    .dashboard-content {
      display: flex;
      flex-direction: column;
      gap: 2rem;
    }

    .stats-section h2,
    .recent-tasks-section h2,
    .quick-actions-section h2 {
      color: var(--color-text-primary, #2d3748);
      margin-bottom: 1rem;
      font-size: 1.5rem;
    }

    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
    }

    .stat-card {
      background: white;
      padding: 1.5rem;
      border-radius: 0.5rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      display: flex;
      align-items: center;
      gap: 1rem;
      border-left: 4px solid;
    }

    .stat-card.total { border-left-color: #667eea; }
    .stat-card.todo { border-left-color: #ed8936; }
    .stat-card.progress { border-left-color: #3182ce; }
    .stat-card.done { border-left-color: #38a169; }
    .stat-card.completion { border-left-color: #805ad5; }
    .stat-card.overdue { border-left-color: #e53e3e; }

    .stat-icon {
      font-size: 2rem;
    }

    .stat-content h3 {
      margin: 0 0 0.25rem 0;
      font-size: 0.9rem;
      color: var(--color-text-secondary, #718096);
      font-weight: 500;
    }

    .stat-number {
      margin: 0;
      font-size: 1.5rem;
      font-weight: 700;
      color: var(--color-text-primary, #2d3748);
    }

    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: 1rem;
    }

    .task-item {
      background: white;
      padding: 1.5rem;
      border-radius: 0.5rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      display: flex;
      gap: 1rem;
      align-items: flex-start;
    }

    .status-badge {
      padding: 0.25rem 0.75rem;
      border-radius: 1rem;
      font-size: 0.75rem;
      font-weight: 500;
      text-transform: uppercase;
    }

    .status-badge.status-todo {
      background: #fed7d7;
      color: #c53030;
    }

    .status-badge.status-in_progress {
      background: #bee3f8;
      color: #2b6cb0;
    }

    .status-badge.status-done {
      background: #c6f6d5;
      color: #276749;
    }

    .task-content {
      flex: 1;
    }

    .task-content h4 {
      margin: 0 0 0.5rem 0;
      color: var(--color-text-primary, #2d3748);
    }

    .task-content p {
      margin: 0 0 1rem 0;
      color: var(--color-text-secondary, #718096);
      line-height: 1.5;
    }

    .task-meta {
      display: flex;
      gap: 1rem;
      align-items: center;
      font-size: 0.875rem;
    }

    .priority {
      padding: 0.125rem 0.5rem;
      border-radius: 0.25rem;
      font-weight: 500;
    }

    .priority.priority-low { background: #c6f6d5; color: #276749; }
    .priority.priority-medium { background: #feebc8; color: #c05621; }
    .priority.priority-high { background: #fed7d7; color: #c53030; }
    .priority.priority-critical { background: #fed7d7; color: #742a2a; }

    .due-date {
      color: var(--color-text-secondary, #718096);
    }

    .empty-state {
      text-align: center;
      padding: 3rem;
      background: white;
      border-radius: 0.5rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    }

    .empty-icon {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .empty-state h3 {
      color: var(--color-text-primary, #2d3748);
      margin: 0 0 0.5rem 0;
    }

    .empty-state p {
      color: var(--color-text-secondary, #718096);
      margin: 0 0 1.5rem 0;
    }

    .create-task-btn {
      background: #667eea;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 0.5rem;
      font-weight: 500;
      cursor: pointer;
      transition: background 0.2s ease;
    }

    .create-task-btn:hover {
      background: #5a67d8;
    }

    .actions-grid {
      display: flex;
      gap: 1rem;
      flex-wrap: wrap;
    }

    .action-btn {
      display: flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 0.5rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
    }

    .action-btn.primary {
      background: #667eea;
      color: white;
    }

    .action-btn.primary:hover {
      background: #5a67d8;
      transform: translateY(-1px);
    }

    .action-btn.secondary {
      background: #edf2f7;
      color: #4a5568;
    }

    .action-btn.secondary:hover {
      background: #e2e8f0;
      transform: translateY(-1px);
    }

    .action-icon {
      font-size: 1.1rem;
    }

    @media (max-width: 768px) {
      .dashboard-container {
        padding: 1rem;
      }

      .dashboard-header h1 {
        font-size: 2rem;
      }

      .stats-grid {
        grid-template-columns: 1fr;
      }

      .task-item {
        flex-direction: column;
        gap: 0.75rem;
      }

      .task-meta {
        flex-direction: column;
        align-items: flex-start;
        gap: 0.5rem;
      }

      .actions-grid {
        flex-direction: column;
      }

      .action-btn {
        justify-content: center;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class DashboardComponent implements OnInit {

  // Dependency Injection
  private readonly store = inject(Store<AppState>);

  // Observables para o template
  readonly tasks$ = this.store.select(selectAllTasks);
  readonly statistics$ = this.store.select(selectTaskStatistics);
  readonly isLoading$ = this.store.select(selectTaskLoading);

  ngOnInit(): void {
    // Carrega as tasks ao inicializar o componente
    this.store.dispatch(TaskActions.loadTasks({}));
  }

  /**
   * TrackBy function para performance em *ngFor
   */
  trackByTaskId(index: number, task: Task): string {
    return task.id;
  }

  /**
   * Actions do componente
   */
  createTask(): void {
    console.log('Criar nova tarefa');
    // Aqui seria navegado para o formulário de criação
  }

  viewAllTasks(): void {
    console.log('Ver todas as tarefas');
    // Aqui seria navegado para a lista completa
  }

  refreshData(): void {
    console.log('Atualizando dados...');
    this.store.dispatch(TaskActions.refreshTasks());
  }
}
