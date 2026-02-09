/**
 * Button Component - Atomic Design + Advanced Angular Patterns
 *
 * Conceitos aplicados:
 * - Atomic Design: Componente atom (básico)
 * - OnPush Change Detection: Performance otimizada
 * - Input/Output Pattern: Comunicação clara
 * - Host Binding: Manipulação do elemento host
 * - Content Projection: Flexibilidade de conteúdo
 * - Accessibility: ARIA e keyboard navigation
 * - Design System: Tokens de design consistentes
 */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  HostBinding,
  HostListener,
  ElementRef,
  Renderer2,
  OnInit,
  OnDestroy,
  ViewEncapsulation,
  inject
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FocusMonitor } from '@angular/cdk/a11y';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 * Tipos para configuração do botão
 * Demonstra TypeScript avançado com union types
 */
export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';
export type ButtonType = 'button' | 'submit' | 'reset';

/**
 * Interface para configuração de ícone
 */
export interface ButtonIcon {
  name: string;
  position?: 'left' | 'right';
  size?: string;
}

/**
 * Button Component implementando Design System
 *
 * Features:
 * - Múltiplas variantes visuais
 * - Suporte a ícones
 * - Estados de loading e disabled
 * - Acessibilidade completa
 * - Animações suaves
 * - Ripple effect
 */
@Component({
  selector: 'app-button',
  standalone: true,
  imports: [CommonModule],
  template: `
    <span class="button-content" [class.loading]="loading">
      <!-- Ícone à esquerda -->
      <ng-container *ngIf="icon && icon.position !== 'right'">
        <i
          class="button-icon button-icon-left"
          [class]="'icon-' + icon.name"
          [style.font-size]="icon.size || '1rem'"
          aria-hidden="true">
        </i>
      </ng-container>

      <!-- Conteúdo do botão -->
      <span class="button-text" [class.sr-only]="loading">
        <ng-content></ng-content>
      </span>

      <!-- Ícone à direita -->
      <ng-container *ngIf="icon && icon.position === 'right'">
        <i
          class="button-icon button-icon-right"
          [class]="'icon-' + icon.name"
          [style.font-size]="icon.size || '1rem'"
          aria-hidden="true">
        </i>
      </ng-container>

      <!-- Loading spinner -->
      <div
        *ngIf="loading"
        class="button-spinner"
        role="status"
        aria-label="Carregando...">
        <div class="spinner"></div>
      </div>
    </span>

    <!-- Ripple effect container -->
    <div class="button-ripple" #rippleContainer></div>
  `,
  styles: [`
    .app-button {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 4px;
      font-size: 1rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      position: relative;
      overflow: hidden;
    }

    .button-primary {
      background: var(--color-primary, #2196f3);
      color: white;
    }

    .button-secondary {
      background: var(--color-secondary, #757575);
      color: white;
    }

    .button-outline {
      background: transparent;
      border: 2px solid var(--color-primary, #2196f3);
      color: var(--color-primary, #2196f3);
    }

    .button-ghost {
      background: transparent;
      color: var(--color-primary, #2196f3);
    }

    .button-danger {
      background: var(--color-error, #f44336);
      color: white;
    }

    .button-sm {
      padding: 0.5rem 1rem;
      font-size: 0.875rem;
    }

    .button-lg {
      padding: 1rem 2rem;
      font-size: 1.125rem;
    }

    .button-full-width {
      width: 100%;
    }

    .button-disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .button-loading {
      cursor: wait;
    }

    .button-content {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }

    .button-icon {
      display: flex;
      align-items: center;
    }

    .button-spinner {
      position: absolute;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
    }

    .spinner {
      width: 1rem;
      height: 1rem;
      border: 2px solid rgba(255, 255, 255, 0.3);
      border-top-color: white;
      border-radius: 50%;
      animation: spin 0.6s linear infinite;
    }

    @keyframes spin {
      to { transform: rotate(360deg); }
    }

    .button-ripple {
      position: absolute;
      top: 0;
      left: 0;
      width: 100%;
      height: 100%;
      overflow: hidden;
      pointer-events: none;
    }

    .ripple {
      position: absolute;
      border-radius: 50%;
      background: rgba(255, 255, 255, 0.5);
      transform: scale(0);
      animation: ripple-animation 0.6s ease-out;
    }

    @keyframes ripple-animation {
      to {
        transform: scale(4);
        opacity: 0;
      }
    }

    .sr-only {
      position: absolute;
      width: 1px;
      height: 1px;
      padding: 0;
      margin: -1px;
      overflow: hidden;
      clip: rect(0, 0, 0, 0);
      white-space: nowrap;
      border-width: 0;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  host: {
    'class': 'app-button',
    '[attr.type]': 'type',
    '[attr.disabled]': 'disabled || loading || null',
    '[attr.aria-disabled]': 'disabled || loading',
    '[attr.aria-busy]': 'loading',
    'role': 'button'
  }
})
export class ButtonComponent implements OnInit, OnDestroy {

  // Dependency Injection
  private readonly elementRef = inject(ElementRef);
  private readonly renderer = inject(Renderer2);
  private readonly focusMonitor = inject(FocusMonitor);

  // Destroy subject para cleanup
  private readonly destroy$ = new Subject<void>();

  /**
   * Inputs - Configuração do componente
   */
  @Input() variant: ButtonVariant = 'primary';
  @Input() size: ButtonSize = 'md';
  @Input() type: ButtonType = 'button';
  @Input() disabled = false;
  @Input() loading = false;
  @Input() fullWidth = false;
  @Input() icon?: ButtonIcon;
  @Input() ariaLabel?: string;
  @Input() ariaDescribedBy?: string;
  @Input() ripple = true;

  /**
   * Outputs - Eventos do componente
   */
  @Output() clicked = new EventEmitter<MouseEvent>();
  @Output() focused = new EventEmitter<FocusEvent>();
  @Output() blurred = new EventEmitter<FocusEvent>();

  /**
   * Host Bindings - Manipulação do elemento host
   * Demonstra como aplicar classes e estilos dinamicamente
   */
  @HostBinding('class') get cssClasses(): string {
    return [
      `button-${this.variant}`,
      `button-${this.size}`,
      this.fullWidth ? 'button-full-width' : '',
      this.disabled ? 'button-disabled' : '',
      this.loading ? 'button-loading' : ''
    ].filter(Boolean).join(' ');
  }

  @HostBinding('attr.tabindex') get tabIndex(): number {
    return this.disabled || this.loading ? -1 : 0;
  }

  /**
   * Host Listeners - Eventos do elemento host
   */
  @HostListener('click', ['$event'])
  onClick(event: MouseEvent): void {
    if (this.disabled || this.loading) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }

    // Cria ripple effect se habilitado
    if (this.ripple) {
      this.createRipple(event);
    }

    // Emite evento de click
    this.clicked.emit(event);
  }

  @HostListener('keydown', ['$event'])
  onKeyDown(event: KeyboardEvent): void {
    // Ativa botão com Enter ou Space
    if (event.key === 'Enter' || event.key === ' ') {
      if (!this.disabled && !this.loading) {
        event.preventDefault();
        this.elementRef.nativeElement.click();
      }
    }
  }

  @HostListener('focus', ['$event'])
  onFocus(event: FocusEvent): void {
    this.focused.emit(event);
  }

  @HostListener('blur', ['$event'])
  onBlur(event: FocusEvent): void {
    this.blurred.emit(event);
  }

  /**
   * Lifecycle Hooks
   */
  ngOnInit(): void {
    // Monitora foco para acessibilidade
    this.focusMonitor
      .monitor(this.elementRef.nativeElement)
      .pipe(takeUntil(this.destroy$))
      .subscribe(origin => {
        // Adiciona classe baseada na origem do foco
        if (origin === 'keyboard') {
          this.renderer.addClass(this.elementRef.nativeElement, 'button-keyboard-focused');
        } else {
          this.renderer.removeClass(this.elementRef.nativeElement, 'button-keyboard-focused');
        }
      });

    // Configura ARIA label se não fornecido
    if (!this.ariaLabel && !this.elementRef.nativeElement.getAttribute('aria-label')) {
      const textContent = this.elementRef.nativeElement.textContent?.trim();
      if (textContent) {
        this.renderer.setAttribute(
          this.elementRef.nativeElement,
          'aria-label',
          textContent
        );
      }
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.focusMonitor.stopMonitoring(this.elementRef.nativeElement);
  }

  /**
   * Public Methods - API do componente
   */

  /**
   * Foca o botão programaticamente
   */
  focus(): void {
    this.elementRef.nativeElement.focus();
  }

  /**
   * Remove foco do botão
   */
  blur(): void {
    this.elementRef.nativeElement.blur();
  }

  /**
   * Verifica se o botão está focado
   */
  isFocused(): boolean {
    return document.activeElement === this.elementRef.nativeElement;
  }

  /**
   * Private Methods
   */

  /**
   * Cria efeito ripple no clique
   * Demonstra manipulação DOM avançada
   */
  private createRipple(event: MouseEvent): void {
    const button = this.elementRef.nativeElement;
    const rippleContainer = button.querySelector('.button-ripple') as HTMLElement;

    if (!rippleContainer) return;

    // Remove ripples anteriores
    const existingRipples = rippleContainer.querySelectorAll('.ripple');
    existingRipples.forEach((ripple: Element) => ripple.remove());

    // Calcula posição e tamanho do ripple
    const rect = button.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    // Cria elemento ripple
    const ripple = this.renderer.createElement('div');
    this.renderer.addClass(ripple, 'ripple');
    this.renderer.setStyle(ripple, 'width', `${size}px`);
    this.renderer.setStyle(ripple, 'height', `${size}px`);
    this.renderer.setStyle(ripple, 'left', `${x}px`);
    this.renderer.setStyle(ripple, 'top', `${y}px`);

    // Adiciona ripple ao container
    this.renderer.appendChild(rippleContainer, ripple);

    // Remove ripple após animação
    setTimeout(() => {
      if (ripple.parentNode) {
        this.renderer.removeChild(rippleContainer, ripple);
      }
    }, 600);
  }
}

/**
 * Factory Functions para criar botões pré-configurados
 * Demonstra Factory Pattern
 */
export const ButtonPresets = {
  /**
   * Botão primário padrão
   */
  primary: (text: string, onClick?: () => void) => ({
    variant: 'primary' as ButtonVariant,
    size: 'md' as ButtonSize,
    text,
    onClick
  }),

  /**
   * Botão de ação destrutiva
   */
  danger: (text: string, onClick?: () => void) => ({
    variant: 'danger' as ButtonVariant,
    size: 'md' as ButtonSize,
    text,
    onClick
  }),

  /**
   * Botão com ícone
   */
  withIcon: (text: string, iconName: string, onClick?: () => void) => ({
    variant: 'primary' as ButtonVariant,
    size: 'md' as ButtonSize,
    text,
    icon: { name: iconName, position: 'left' as const },
    onClick
  }),

  /**
   * Botão de loading
   */
  loading: (text: string = 'Carregando...') => ({
    variant: 'primary' as ButtonVariant,
    size: 'md' as ButtonSize,
    text,
    loading: true,
    disabled: true
  })
};
