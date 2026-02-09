/**
 * Task Status Pipe - Custom Pipe com Internacionalização
 *
 * Conceitos aplicados:
 * - Custom Pipes: Transformação de dados
 * - Pure Pipes: Performance otimizada
 * - Internationalization: Suporte a múltiplos idiomas
 * - Type Safety: Strongly typed pipe
 * - Memoization: Cache de resultados
 */

import { Pipe, PipeTransform, Injectable } from '@angular/core';
import { TaskStatus, TaskPriority } from '../../core/models';

/**
 * Interface para configuração de tradução
 */
interface StatusTranslation {
  readonly label: string;
  readonly description: string;
  readonly color: string;
  readonly icon: string;
}

/**
 * Mapa de traduções para status
 */
const STATUS_TRANSLATIONS: Record<TaskStatus, Record<string, StatusTranslation>> = {
  [TaskStatus.TODO]: {
    'pt-BR': {
      label: 'A Fazer',
      description: 'Tarefa ainda não iniciada',
      color: '#9e9e9e',
      icon: 'circle'
    },
    'en-US': {
      label: 'To Do',
      description: 'Task not started yet',
      color: '#9e9e9e',
      icon: 'circle'
    }
  },
  [TaskStatus.IN_PROGRESS]: {
    'pt-BR': {
      label: 'Em Progresso',
      description: 'Tarefa sendo executada',
      color: '#2196f3',
      icon: 'play-circle'
    },
    'en-US': {
      label: 'In Progress',
      description: 'Task being executed',
      color: '#2196f3',
      icon: 'play-circle'
    }
  },
  [TaskStatus.DONE]: {
    'pt-BR': {
      label: 'Concluída',
      description: 'Tarefa finalizada com sucesso',
      color: '#4caf50',
      icon: 'check-circle'
    },
    'en-US': {
      label: 'Done',
      description: 'Task completed successfully',
      color: '#4caf50',
      icon: 'check-circle'
    }
  },
  [TaskStatus.CANCELLED]: {
    'pt-BR': {
      label: 'Cancelada',
      description: 'Tarefa cancelada',
      color: '#f44336',
      icon: 'x-circle'
    },
    'en-US': {
      label: 'Cancelled',
      description: 'Task cancelled',
      color: '#f44336',
      icon: 'x-circle'
    }
  }
};

/**
 * Mapa de traduções para prioridade
 */
const PRIORITY_TRANSLATIONS: Record<TaskPriority, Record<string, StatusTranslation>> = {
  [TaskPriority.LOW]: {
    'pt-BR': {
      label: 'Baixa',
      description: 'Prioridade baixa',
      color: '#4caf50',
      icon: 'arrow-down'
    },
    'en-US': {
      label: 'Low',
      description: 'Low priority',
      color: '#4caf50',
      icon: 'arrow-down'
    }
  },
  [TaskPriority.MEDIUM]: {
    'pt-BR': {
      label: 'Média',
      description: 'Prioridade média',
      color: '#ff9800',
      icon: 'minus'
    },
    'en-US': {
      label: 'Medium',
      description: 'Medium priority',
      color: '#ff9800',
      icon: 'minus'
    }
  },
  [TaskPriority.HIGH]: {
    'pt-BR': {
      label: 'Alta',
      description: 'Prioridade alta',
      color: '#f44336',
      icon: 'arrow-up'
    },
    'en-US': {
      label: 'High',
      description: 'High priority',
      color: '#f44336',
      icon: 'arrow-up'
    }
  },
  [TaskPriority.CRITICAL]: {
    'pt-BR': {
      label: 'Crítica',
      description: 'Prioridade crítica - atenção imediata',
      color: '#d32f2f',
      icon: 'alert-triangle'
    },
    'en-US': {
      label: 'Critical',
      description: 'Critical priority - immediate attention',
      color: '#d32f2f',
      icon: 'alert-triangle'
    }
  }
};

/**
 * Task Status Pipe - Transforma status em texto localizado
 *
 * Pure Pipe: Só recalcula quando inputs mudam
 * Memoization: Cache interno para performance
 */
@Pipe({
  name: 'taskStatus',
  pure: true, // Pure pipe para performance
  standalone: true
})
@Injectable()
export class TaskStatusPipe implements PipeTransform {

  // Cache para memoization
  private readonly cache = new Map<string, StatusTranslation>();

  /**
   * Transforma status da task em texto localizado
   *
   * @param value - Status da task
   * @param locale - Idioma (padrão: pt-BR)
   * @param format - Formato de saída (label, description, color, icon)
   * @returns Texto formatado ou objeto completo
   */
  transform(
    value: TaskStatus | TaskPriority | null | undefined,
    locale: string = 'pt-BR',
    format: keyof StatusTranslation | 'full' = 'label'
  ): string | StatusTranslation | null {

    if (!value) {
      return null;
    }

    // Gera chave para cache
    const cacheKey = `${value}-${locale}-${format}`;

    // Verifica cache
    if (this.cache.has(cacheKey)) {
      const cached = this.cache.get(cacheKey)!;
      return format === 'full' ? cached : (cached as any)[format];
    }

    // Determina o mapa de traduções correto
    const translationMap: Record<string, Record<string, StatusTranslation>> = this.isTaskStatus(value)
      ? STATUS_TRANSLATIONS as any
      : PRIORITY_TRANSLATIONS as any;

    // Obtém tradução
    const translation = translationMap[value]?.[locale] ||
                       translationMap[value]?.['pt-BR'] ||
                       this.getFallbackTranslation(value);

    // Armazena no cache
    this.cache.set(cacheKey, translation);

    // Retorna resultado baseado no formato
    if (format === 'full') {
      return translation;
    }

    return translation[format] || translation.label;
  }

  /**
   * Verifica se o valor é um TaskStatus
   */
  private isTaskStatus(value: TaskStatus | TaskPriority): value is TaskStatus {
    return Object.values(TaskStatus).includes(value as TaskStatus);
  }

  /**
   * Retorna tradução de fallback
   */
  private getFallbackTranslation(value: TaskStatus | TaskPriority): StatusTranslation {
    return {
      label: value.toString(),
      description: `Status: ${value}`,
      color: '#9e9e9e',
      icon: 'help-circle'
    };
  }

  /**
   * Limpa cache (útil para testes ou mudanças de idioma)
   */
  clearCache(): void {
    this.cache.clear();
  }
}

/**
 * Task Priority Pipe - Especialização para prioridades
 */
@Pipe({
  name: 'taskPriority',
  pure: true,
  standalone: true
})
export class TaskPriorityPipe implements PipeTransform {

  constructor(private taskStatusPipe: TaskStatusPipe) {}

  transform(
    value: TaskPriority | null | undefined,
    locale: string = 'pt-BR',
    format: keyof StatusTranslation | 'full' = 'label'
  ): string | StatusTranslation | null {
    return this.taskStatusPipe.transform(value, locale, format);
  }
}

/**
 * Date Relative Pipe - Mostra datas relativas (ex: "há 2 dias")
 *
 * Demonstra pipe com lógica complexa e atualização automática
 */
@Pipe({
  name: 'dateRelative',
  pure: false, // Impure pipe para atualização automática
  standalone: true
})
export class DateRelativePipe implements PipeTransform {

  private readonly intervals = {
    year: 31536000000,
    month: 2628000000,
    week: 604800000,
    day: 86400000,
    hour: 3600000,
    minute: 60000,
    second: 1000
  };

  transform(
    value: Date | string | number | null | undefined,
    locale: string = 'pt-BR'
  ): string {

    if (!value) {
      return '';
    }

    const date = new Date(value);
    const now = new Date();
    const diff = now.getTime() - date.getTime();

    // Se a data é no futuro
    if (diff < 0) {
      return this.formatFuture(Math.abs(diff), locale);
    }

    // Se a data é no passado
    return this.formatPast(diff, locale);
  }

  private formatPast(diff: number, locale: string): string {
    const translations = this.getTranslations(locale);

    for (const [unit, milliseconds] of Object.entries(this.intervals)) {
      const value = Math.floor(diff / milliseconds);

      if (value >= 1) {
        return this.formatUnit(value, unit, translations.past);
      }
    }

    return translations.now;
  }

  private formatFuture(diff: number, locale: string): string {
    const translations = this.getTranslations(locale);

    for (const [unit, milliseconds] of Object.entries(this.intervals)) {
      const value = Math.floor(diff / milliseconds);

      if (value >= 1) {
        return this.formatUnit(value, unit, translations.future);
      }
    }

    return translations.now;
  }

  private formatUnit(value: number, unit: string, templates: Record<string, (value: number) => string>): string {
    const template = templates[unit];
    return template(value);
  }

  private getTranslations(locale: string): {
    now: string;
    past: Record<string, (value: number) => string>;
    future: Record<string, (value: number) => string>;
  } {
    const translations: Record<string, {
      now: string;
      past: Record<string, (value: number) => string>;
      future: Record<string, (value: number) => string>;
    }> = {
      'pt-BR': {
        now: 'agora',
        past: {
          year: (value: number) => value === 1 ? 'há 1 ano' : `há ${value} anos`,
          month: (value: number) => value === 1 ? 'há 1 mês' : `há ${value} meses`,
          week: (value: number) => value === 1 ? 'há 1 semana' : `há ${value} semanas`,
          day: (value: number) => value === 1 ? 'há 1 dia' : `há ${value} dias`,
          hour: (value: number) => value === 1 ? 'há 1 hora' : `há ${value} horas`,
          minute: (value: number) => value === 1 ? 'há 1 minuto' : `há ${value} minutos`,
          second: (value: number) => value === 1 ? 'há 1 segundo' : `há ${value} segundos`
        },
        future: {
          year: (value: number) => value === 1 ? 'em 1 ano' : `em ${value} anos`,
          month: (value: number) => value === 1 ? 'em 1 mês' : `em ${value} meses`,
          week: (value: number) => value === 1 ? 'em 1 semana' : `em ${value} semanas`,
          day: (value: number) => value === 1 ? 'em 1 dia' : `em ${value} dias`,
          hour: (value: number) => value === 1 ? 'em 1 hora' : `em ${value} horas`,
          minute: (value: number) => value === 1 ? 'em 1 minuto' : `em ${value} minutos`,
          second: (value: number) => value === 1 ? 'em 1 segundo' : `em ${value} segundos`
        }
      },
      'en-US': {
        now: 'now',
        past: {
          year: (value: number) => value === 1 ? '1 year ago' : `${value} years ago`,
          month: (value: number) => value === 1 ? '1 month ago' : `${value} months ago`,
          week: (value: number) => value === 1 ? '1 week ago' : `${value} weeks ago`,
          day: (value: number) => value === 1 ? '1 day ago' : `${value} days ago`,
          hour: (value: number) => value === 1 ? '1 hour ago' : `${value} hours ago`,
          minute: (value: number) => value === 1 ? '1 minute ago' : `${value} minutes ago`,
          second: (value: number) => value === 1 ? '1 second ago' : `${value} seconds ago`
        },
        future: {
          year: (value: number) => value === 1 ? 'in 1 year' : `in ${value} years`,
          month: (value: number) => value === 1 ? 'in 1 month' : `in ${value} months`,
          week: (value: number) => value === 1 ? 'in 1 week' : `in ${value} weeks`,
          day: (value: number) => value === 1 ? 'in 1 day' : `in ${value} days`,
          hour: (value: number) => value === 1 ? 'in 1 hour' : `in ${value} hours`,
          minute: (value: number) => value === 1 ? 'in 1 minute' : `in ${value} minutes`,
          second: (value: number) => value === 1 ? 'in 1 second' : `in ${value} seconds`
        }
      }
    };

    return translations[locale] || translations['pt-BR'];
  }
}

/**
 * Highlight Pipe - Destaca texto em uma string
 *
 * Útil para resultados de busca
 */
@Pipe({
  name: 'highlight',
  pure: true,
  standalone: true
})
export class HighlightPipe implements PipeTransform {

  transform(
    text: string | null | undefined,
    search: string | null | undefined,
    className: string = 'highlight'
  ): string {

    if (!text || !search) {
      return text || '';
    }

    const regex = new RegExp(`(${this.escapeRegExp(search)})`, 'gi');
    return text.replace(regex, `<span class="${className}">$1</span>`);
  }

  private escapeRegExp(string: string): string {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}

/**
 * Truncate Pipe - Trunca texto com ellipsis
 */
@Pipe({
  name: 'truncate',
  pure: true,
  standalone: true
})
export class TruncatePipe implements PipeTransform {

  transform(
    text: string | null | undefined,
    limit: number = 50,
    ellipsis: string = '...'
  ): string {

    if (!text) {
      return '';
    }

    if (text.length <= limit) {
      return text;
    }

    return text.substring(0, limit).trim() + ellipsis;
  }
}
