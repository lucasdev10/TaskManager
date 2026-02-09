/**
 * Notification Service - Observer Pattern + Singleton Pattern
 *
 * Conceitos aplicados:
 * - Observer Pattern com RxJS Subjects
 * - Singleton Pattern (providedIn: 'root')
 * - Strategy Pattern para diferentes tipos de notificação
 * - Command Pattern para ações de notificação
 * - Clean Code: Single Responsibility Principle
 */

import { Injectable } from '@angular/core';
import { BehaviorSubject, Subject, Observable, filter, map } from 'rxjs';

// Enum para tipos de notificação
export enum NotificationType {
  SUCCESS = 'success',
  ERROR = 'error',
  WARNING = 'warning',
  INFO = 'info'
}

// Enum para posições da notificação
export enum NotificationPosition {
  TOP_RIGHT = 'top-right',
  TOP_LEFT = 'top-left',
  BOTTOM_RIGHT = 'bottom-right',
  BOTTOM_LEFT = 'bottom-left',
  TOP_CENTER = 'top-center',
  BOTTOM_CENTER = 'bottom-center'
}

// Interface para configuração de notificação
export interface NotificationConfig {
  readonly id?: string;
  readonly type: NotificationType;
  readonly title?: string;
  readonly message: string;
  readonly duration?: number; // em millisegundos, 0 = persistente
  readonly position?: NotificationPosition;
  readonly dismissible?: boolean;
  readonly actions?: readonly NotificationAction[];
  readonly data?: Record<string, unknown>;
}

// Interface para ações de notificação - Command Pattern
export interface NotificationAction {
  readonly label: string;
  readonly action: () => void;
  readonly style?: 'primary' | 'secondary' | 'danger';
}

// Interface para notificação interna
export interface Notification extends Required<Omit<NotificationConfig, 'actions'>> {
  readonly id: string;
  readonly timestamp: Date;
  readonly actions: readonly NotificationAction[];
}

/**
 * Service de Notificações implementando Observer Pattern
 *
 * Singleton Pattern: Uma única instância para toda a aplicação
 * Observer Pattern: Componentes podem se inscrever para receber notificações
 * Strategy Pattern: Diferentes estratégias para diferentes tipos de notificação
 */
@Injectable({
  providedIn: 'root' // Singleton Pattern
})
export class NotificationService {

  // Subject para notificações - Observer Pattern
  private readonly notificationsSubject = new Subject<Notification>();

  // BehaviorSubject para notificações ativas
  private readonly activeNotificationsSubject = new BehaviorSubject<readonly Notification[]>([]);

  // Configurações padrão - Strategy Pattern
  private readonly defaultConfig: Partial<NotificationConfig> = {
    duration: 5000,
    position: NotificationPosition.TOP_RIGHT,
    dismissible: true,
    actions: []
  };

  // Contador para IDs únicos
  private notificationCounter = 0;

  /**
   * Observable para todas as notificações
   * Observer Pattern: Permite que componentes se inscrevam
   */
  get notifications$(): Observable<Notification> {
    return this.notificationsSubject.asObservable();
  }

  /**
   * Observable para notificações ativas
   */
  get activeNotifications$(): Observable<readonly Notification[]> {
    return this.activeNotificationsSubject.asObservable();
  }

  /**
   * Observable para notificações por tipo
   * Strategy Pattern: Filtragem por tipo
   */
  getNotificationsByType(type: NotificationType): Observable<Notification> {
    return this.notifications$.pipe(
      filter(notification => notification.type === type)
    );
  }

  /**
   * Observable para notificações por posição
   */
  getNotificationsByPosition(position: NotificationPosition): Observable<readonly Notification[]> {
    return this.activeNotifications$.pipe(
      map(notifications => notifications.filter(n => n.position === position))
    );
  }

  /**
   * Método principal para mostrar notificações
   * Template Method Pattern: Define o fluxo padrão
   */
  show(config: NotificationConfig): string {
    const notification = this.createNotification(config);

    // Adiciona à lista de notificações ativas
    this.addToActiveNotifications(notification);

    // Emite a notificação
    this.notificationsSubject.next(notification);

    // Configura auto-dismiss se necessário
    if (notification.duration > 0) {
      this.scheduleAutoDismiss(notification.id, notification.duration);
    }

    return notification.id;
  }

  /**
   * Métodos de conveniência para diferentes tipos - Strategy Pattern
   */
  success(message: string, config?: Partial<NotificationConfig>): string {
    return this.show({
      ...config,
      type: NotificationType.SUCCESS,
      message
    });
  }

  error(message: string, config?: Partial<NotificationConfig>): string {
    return this.show({
      ...config,
      type: NotificationType.ERROR,
      message,
      duration: 0 // Erros são persistentes por padrão
    });
  }

  warning(message: string, config?: Partial<NotificationConfig>): string {
    return this.show({
      ...config,
      type: NotificationType.WARNING,
      message
    });
  }

  info(message: string, config?: Partial<NotificationConfig>): string {
    return this.show({
      ...config,
      type: NotificationType.INFO,
      message
    });
  }

  /**
   * Dismiss uma notificação específica
   */
  dismiss(id: string): void {
    const activeNotifications = this.activeNotificationsSubject.value;
    const updatedNotifications = activeNotifications.filter(n => n.id !== id);
    this.activeNotificationsSubject.next(updatedNotifications);
  }

  /**
   * Dismiss todas as notificações
   */
  dismissAll(): void {
    this.activeNotificationsSubject.next([]);
  }

  /**
   * Dismiss notificações por tipo
   */
  dismissByType(type: NotificationType): void {
    const activeNotifications = this.activeNotificationsSubject.value;
    const updatedNotifications = activeNotifications.filter(n => n.type !== type);
    this.activeNotificationsSubject.next(updatedNotifications);
  }

  /**
   * Verifica se existe uma notificação ativa
   */
  hasActiveNotification(id: string): boolean {
    return this.activeNotificationsSubject.value.some(n => n.id === id);
  }

  /**
   * Obtém uma notificação ativa por ID
   */
  getActiveNotification(id: string): Notification | null {
    return this.activeNotificationsSubject.value.find(n => n.id === id) || null;
  }

  /**
   * Conta notificações ativas por tipo
   */
  countByType(type: NotificationType): number {
    return this.activeNotificationsSubject.value.filter(n => n.type === type).length;
  }

  // Métodos privados

  /**
   * Factory Method para criar notificação
   */
  private createNotification(config: NotificationConfig): Notification {
    return {
      id: config.id || this.generateId(),
      type: config.type,
      title: config.title || '',
      message: config.message,
      duration: config.duration ?? this.defaultConfig.duration!,
      position: config.position ?? this.defaultConfig.position!,
      dismissible: config.dismissible ?? this.defaultConfig.dismissible!,
      actions: config.actions ?? this.defaultConfig.actions!,
      data: config.data ?? {},
      timestamp: new Date()
    };
  }

  /**
   * Gera ID único para notificação
   */
  private generateId(): string {
    return `notification-${++this.notificationCounter}-${Date.now()}`;
  }

  /**
   * Adiciona notificação à lista ativa
   */
  private addToActiveNotifications(notification: Notification): void {
    const currentNotifications = this.activeNotificationsSubject.value;
    this.activeNotificationsSubject.next([...currentNotifications, notification]);
  }

  /**
   * Agenda auto-dismiss da notificação
   */
  private scheduleAutoDismiss(id: string, duration: number): void {
    setTimeout(() => {
      this.dismiss(id);
    }, duration);
  }
}

/**
 * Factory Service para criar notificações pré-configuradas
 * Factory Pattern: Cria objetos complexos de forma simplificada
 */
@Injectable({
  providedIn: 'root'
})
export class NotificationFactory {

  constructor(private notificationService: NotificationService) {}

  /**
   * Notificação de sucesso para operações CRUD
   */
  createSuccessNotification(operation: 'create' | 'update' | 'delete', entity: string): string {
    const messages = {
      create: `${entity} criado com sucesso!`,
      update: `${entity} atualizado com sucesso!`,
      delete: `${entity} excluído com sucesso!`
    };

    return this.notificationService.success(messages[operation], {
      title: 'Operação realizada',
      duration: 3000
    });
  }

  /**
   * Notificação de erro para operações CRUD
   */
  createErrorNotification(operation: 'create' | 'update' | 'delete', entity: string, error?: string): string {
    const messages = {
      create: `Erro ao criar ${entity}`,
      update: `Erro ao atualizar ${entity}`,
      delete: `Erro ao excluir ${entity}`
    };

    return this.notificationService.error(error || messages[operation], {
      title: 'Erro na operação',
      dismissible: true,
      actions: [
        {
          label: 'Tentar novamente',
          action: () => console.log('Retry action'),
          style: 'primary'
        }
      ]
    });
  }

  /**
   * Notificação de confirmação com ações
   */
  createConfirmationNotification(
    message: string,
    onConfirm: () => void,
    onCancel?: () => void
  ): string {
    return this.notificationService.warning(message, {
      title: 'Confirmação necessária',
      duration: 0,
      actions: [
        {
          label: 'Confirmar',
          action: onConfirm,
          style: 'primary'
        },
        {
          label: 'Cancelar',
          action: onCancel || (() => {}),
          style: 'secondary'
        }
      ]
    });
  }
}
