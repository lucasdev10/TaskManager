/**
 * Task List Component - Lista de Tarefas
 *
 * Conceitos aplicados:
 * - Standalone Component
 * - OnPush Change Detection
 * - Reactive Forms
 * - Performance Optimization
 */

import { Component, ChangeDetectionStrategy, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup } from '@angular/forms';
import { RouterModule } from '@angular/router';

// Models
import { Task, TaskStatus, TaskPriority } from '../../core/models';

// Pipes
import { TaskStatusPipe } from '../../shared/pipes/task-status.pipe';

// Mock data para demonstração
const MOCK_TASKS: Task[] = [
  {
    id: '1',
    title: 'Implementar autenticação JWT',
    description: 'Criar sistema de autenticação usando JWT tokens com refresh token',
    status: TaskStatus.IN_PROGRESS,
    priority: TaskPriority.HIGH,
    dueDate: new Date('2024-03-15'),
    assignedTo: 'dev-001',
    tags: ['authentication', 'security', 'backend'],
    estimatedHours: 16,
    actualHours: 8,
    parentTaskId: null,
    subtasks: ['2'],
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-10'),
    createdBy: 'manager-001',
    updatedBy: 'dev-001'
  },
  {
    id: '2',
    title: 'Criar middleware de validação JWT',
    description: 'Implementar middleware para validar tokens JWT em todas as rotas protegidas',
    status: TaskStatus.TODO,
    priority: TaskPriority.MEDIUM,
    dueDate: new Date('2024-03-10'),
    assignedTo: 'dev-001',
    tags: ['authentication', 'middleware'],
    estimatedHours: 4,
    actualHours: null,
    parentTaskId: '1',
    subtasks: [],
    createdAt: new Date('2024-02-01'),
    updatedAt: new Date('2024-02-01'),
    createdBy: 'manager-001',
    updatedBy: 'manager-001'
  },
  {
    id: '3',
    title: 'Implementar dashboard de métricas',
    description: 'Criar dashboard com gráficos e estatísticas das tarefas',
    status: TaskStatus.DONE,
    priority: TaskPriority.LOW,
    dueDate: new Date('2024-02-28'),
    assignedTo: 'dev-002',
    tags: ['dashboard', 'metrics', 'frontend'],
    estimatedHours: 12,
    actualHours: 10,
    parentTaskId: null,
    subtasks: [],
    createdAt: new Date('2024-01-15'),
    updatedAt: new Date('2024-02-25'),
    createdBy: 'manager-001',
    updatedBy: 'dev-002'
  }
];

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterModule, TaskStatusPipe],
  template: `
    <div class="task-list-container">
      <header class="task-list-header">
        <h1>Gerenciamento de Tarefas</h1>
        <p>Visualize e gerencie todas as suas tarefas</p>
      </header>

      <!-- Filters Section -->
      <section class="filters-section">
        <div class="filters-row">
          <div class="filter-group">
            <label for="status-filter">Status:</label>
            <select id="status-filter" [formControl]="statusFilter" class="filter-select">
              <option value="">Todos</option>
              <option value="TODO">A Fazer</option>
              <option value="IN_PROGRESS">Em Progresso</option>
              <option value="DONE">Concluído</option>
              <option value="CANCELLED">Cancelado</option>
            </select>
          </div>

          <div class="filter-group">
            <label for="priority-filter">Prioridade:</label>
            <select id="priority-filter" [formControl]="priorityFilter" class="filter-select">
              <option value="">Todas</option>
              <option value="LOW">Baixa</option>
              <option value="MEDIUM">Média</option>
              <option value="HIGH">Alta</option>
              <option value="CRITICAL">Crítica</option>
            </select>
          </div>

          <div class="filter-group">
            <label for="search-filter">Buscar:</label>
            <input
              id="search-filter"
              type="text"
              [formControl]="searchFilter"
              placeholder="Buscar por título ou descrição..."
              class="filter-input">
          </div>

          <button class="clear-filters-btn" (click)="clearFilters()">
            Limpar Filtros
          </button>
        </div>
      </section>

      <!-- Tasks Grid -->
      <section class="tasks-section">
        <div class="tasks-header">
          <h2>Tarefas ({{ filteredTasks().length }})</h2>
          <button class="create-task-btn" (click)="createTask()">
            ➕ Nova Tarefa
          </button>
        </div>

        <div class="tasks-grid" *ngIf="filteredTasks().length > 0; else emptyState">
          <div
            *ngFor="let task of filteredTasks(); trackBy: trackByTaskId"
            class="task-card"
            [class]="'task-' + task.status.toLowerCase()">

            <div class="task-header">
              <div class="task-status">
                <span class="status-badge" [class]="'status-' + task.status.toLowerCase()">
                  {{ task.status | taskStatus:'pt-BR':'label' }}
                </span>
              </div>
              <div class="task-priority">
                <span class="priority-badge" [class]="'priority-' + task.priority.toLowerCase()">
                  {{ task.priority | taskStatus:'pt-BR':'label' }}
                </span>
              </div>
            </div>

            <div class="task-content">
              <h3 class="task-title">{{ task.title }}</h3>
              <p class="task-description">{{ task.description }}</p>

              <div class="task-meta">
                <div class="task-tags" *ngIf="task.tags.length > 0">
                  <span *ngFor="let tag of task.tags" class="tag">{{ tag }}</span>
                </div>

                <div class="task-dates">
                  <span class="due-date" *ngIf="task.dueDate">
                    📅 {{ task.dueDate | date:'dd/MM/yyyy' }}
                  </span>
                  <span class="created-date">
                    Criado: {{ task.createdAt | date:'dd/MM/yyyy' }}
                  </span>
                </div>

                <div class="task-effort" *ngIf="task.estimatedHours">
                  <span class="estimated">Est: {{ task.estimatedHours }}h</span>
                  <span class="actual" *ngIf="task.actualHours">
                    Real: {{ task.actualHours }}h
                  </span>
                </div>
              </div>
            </div>

            <div class="task-actions">
              <button class="action-btn view" (click)="viewTask(task.id)" title="Ver detalhes">
                👁️
              </button>
              <button class="action-btn edit" (click)="editTask(task.id)" title="Editar">
                ✏️
              </button>
              <button class="action-btn delete" (click)="deleteTask(task.id)" title="Excluir">
                🗑️
              </button>
            </div>
          </div>
        </div>

        <ng-template #emptyState>
          <div class="empty-state">
            <div class="empty-icon">📝</div>
            <h3>Nenhuma tarefa encontrada</h3>
            <p>Não há tarefas que correspondam aos filtros selecionados.</p>
            <button class="create-task-btn" (click)="createTask()">
              Criar Primeira Tarefa
            </button>
          </div>
        </ng-template>
      </section>
    </div>
  `,
  styles: [`
    .task-list-container {
      padding: 2rem;
      max-width: 1400px;
      margin: 0 auto;
    }

    .task-list-header {
      margin-bottom: 2rem;
    }

    .task-list-header h1 {
      font-size: 2.5rem;
      color: var(--color-text-primary, #2d3748);
      margin: 0 0 0.5rem 0;
    }

    .task-list-header p {
      color: var(--color-text-secondary, #718096);
      margin: 0;
      font-size: 1.1rem;
    }

    .filters-section {
      background: white;
      padding: 1.5rem;
      border-radius: 0.5rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      margin-bottom: 2rem;
    }

    .filters-row {
      display: flex;
      gap: 1rem;
      align-items: end;
      flex-wrap: wrap;
    }

    .filter-group {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .filter-group label {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-text-primary, #2d3748);
    }

    .filter-select,
    .filter-input {
      padding: 0.5rem;
      border: 1px solid #e2e8f0;
      border-radius: 0.25rem;
      font-size: 0.875rem;
      min-width: 150px;
    }

    .filter-input {
      min-width: 250px;
    }

    .clear-filters-btn {
      background: #edf2f7;
      color: #4a5568;
      border: none;
      padding: 0.5rem 1rem;
      border-radius: 0.25rem;
      font-size: 0.875rem;
      cursor: pointer;
      transition: background 0.2s ease;
    }

    .clear-filters-btn:hover {
      background: #e2e8f0;
    }

    .tasks-section {
      background: white;
      border-radius: 0.5rem;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      overflow: hidden;
    }

    .tasks-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.5rem;
      border-bottom: 1px solid #e2e8f0;
    }

    .tasks-header h2 {
      margin: 0;
      color: var(--color-text-primary, #2d3748);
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

    .tasks-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
      gap: 1.5rem;
      padding: 1.5rem;
    }

    .task-card {
      background: #f7fafc;
      border: 1px solid #e2e8f0;
      border-radius: 0.5rem;
      padding: 1.5rem;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
    }

    .task-card:hover {
      transform: translateY(-2px);
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    }

    .task-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }

    .status-badge,
    .priority-badge {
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

    .status-badge.status-cancelled {
      background: #fed7d7;
      color: #742a2a;
    }

    .priority-badge.priority-low {
      background: #c6f6d5;
      color: #276749;
    }

    .priority-badge.priority-medium {
      background: #feebc8;
      color: #c05621;
    }

    .priority-badge.priority-high {
      background: #fed7d7;
      color: #c53030;
    }

    .priority-badge.priority-critical {
      background: #fed7d7;
      color: #742a2a;
    }

    .task-title {
      margin: 0 0 0.5rem 0;
      color: var(--color-text-primary, #2d3748);
      font-size: 1.1rem;
    }

    .task-description {
      margin: 0 0 1rem 0;
      color: var(--color-text-secondary, #718096);
      line-height: 1.5;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
      overflow: hidden;
    }

    .task-meta {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
      font-size: 0.875rem;
    }

    .task-tags {
      display: flex;
      gap: 0.25rem;
      flex-wrap: wrap;
    }

    .tag {
      background: #edf2f7;
      color: #4a5568;
      padding: 0.125rem 0.5rem;
      border-radius: 0.25rem;
      font-size: 0.75rem;
    }

    .task-dates {
      display: flex;
      gap: 1rem;
      color: var(--color-text-secondary, #718096);
    }

    .task-effort {
      display: flex;
      gap: 1rem;
      color: var(--color-text-secondary, #718096);
    }

    .task-actions {
      display: flex;
      gap: 0.5rem;
      margin-top: 1rem;
      padding-top: 1rem;
      border-top: 1px solid #e2e8f0;
    }

    .action-btn {
      background: none;
      border: 1px solid #e2e8f0;
      padding: 0.5rem;
      border-radius: 0.25rem;
      cursor: pointer;
      transition: all 0.2s ease;
      font-size: 1rem;
    }

    .action-btn:hover {
      background: #f7fafc;
      transform: scale(1.1);
    }

    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
    }

    .empty-icon {
      font-size: 4rem;
      margin-bottom: 1rem;
    }

    .empty-state h3 {
      color: var(--color-text-primary, #2d3748);
      margin: 0 0 0.5rem 0;
    }

    .empty-state p {
      color: var(--color-text-secondary, #718096);
      margin: 0 0 2rem 0;
    }

    @media (max-width: 768px) {
      .task-list-container {
        padding: 1rem;
      }

      .task-list-header h1 {
        font-size: 2rem;
      }

      .filters-row {
        flex-direction: column;
        align-items: stretch;
      }

      .filter-input {
        min-width: auto;
      }

      .tasks-grid {
        grid-template-columns: 1fr;
        padding: 1rem;
      }

      .tasks-header {
        flex-direction: column;
        gap: 1rem;
        align-items: stretch;
      }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class TaskListComponent implements OnInit {

  // Signals para dados reativos
  readonly tasks = signal<Task[]>(MOCK_TASKS);
  readonly filteredTasks = signal<Task[]>(MOCK_TASKS);

  // Form controls para filtros
  readonly statusFilter = new FormBuilder().control('');
  readonly priorityFilter = new FormBuilder().control('');
  readonly searchFilter = new FormBuilder().control('');

  ngOnInit(): void {
    // Observa mudanças nos filtros
    this.statusFilter.valueChanges.subscribe(() => this.applyFilters());
    this.priorityFilter.valueChanges.subscribe(() => this.applyFilters());
    this.searchFilter.valueChanges.subscribe(() => this.applyFilters());
  }

  /**
   * TrackBy function para performance em *ngFor
   */
  trackByTaskId(index: number, task: Task): string {
    return task.id;
  }

  /**
   * Aplica filtros às tarefas
   */
  private applyFilters(): void {
    let filtered = this.tasks();

    // Filtro por status
    if (this.statusFilter.value) {
      filtered = filtered.filter(task => task.status === this.statusFilter.value);
    }

    // Filtro por prioridade
    if (this.priorityFilter.value) {
      filtered = filtered.filter(task => task.priority === this.priorityFilter.value);
    }

    // Filtro por busca
    if (this.searchFilter.value) {
      const search = this.searchFilter.value.toLowerCase();
      filtered = filtered.filter(task =>
        task.title.toLowerCase().includes(search) ||
        task.description.toLowerCase().includes(search)
      );
    }

    this.filteredTasks.set(filtered);
  }

  /**
   * Actions do componente
   */
  clearFilters(): void {
    this.statusFilter.setValue('');
    this.priorityFilter.setValue('');
    this.searchFilter.setValue('');
  }

  createTask(): void {
    console.log('Criar nova tarefa');
    // Aqui seria navegado para o formulário de criação
  }

  viewTask(id: string): void {
    console.log('Ver tarefa:', id);
    // Aqui seria navegado para os detalhes da tarefa
  }

  editTask(id: string): void {
    console.log('Editar tarefa:', id);
    // Aqui seria navegado para o formulário de edição
  }

  deleteTask(id: string): void {
    console.log('Excluir tarefa:', id);
    // Aqui seria mostrado um modal de confirmação
  }
}
