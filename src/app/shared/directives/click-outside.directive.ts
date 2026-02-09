/**
 * Click Outside Directive - Advanced Directive com Event Handling
 *
 * Conceitos aplicados:
 * - Custom Directives: Comportamento reutilizável
 * - Event Handling: Manipulação avançada de eventos
 * - Host Listeners: Escuta de eventos globais
 * - Zone.js Integration: Otimização de performance
 * - Memory Management: Cleanup adequado
 */

import {
  Directive,
  ElementRef,
  EventEmitter,
  Output,
  OnInit,
  OnDestroy,
  NgZone,
  inject,
  Input
} from '@angular/core';
import { fromEvent, Subject } from 'rxjs';
import { takeUntil, filter, debounceTime } from 'rxjs/operators';

/**
 * Click Outside Directive
 *
 * Detecta cliques fora do elemento e emite evento
 * Útil para fechar dropdowns, modais, etc.
 *
 * Uso:
 * <div (clickOutside)="closeDropdown()" [excludeElements]="[button]">
 *   Conteúdo do dropdown
 * </div>
 */
@Directive({
  selector: '[clickOutside]',
  standalone: true
})
export class ClickOutsideDirective implements OnInit, OnDestroy {

  // Dependency Injection
  private readonly elementRef = inject(ElementRef);
  private readonly ngZone = inject(NgZone);

  // Destroy subject para cleanup
  private readonly destroy$ = new Subject<void>();

  /**
   * Inputs
   */
  @Input() excludeElements: HTMLElement[] = [];
  @Input() debounceTime: number = 0;
  @Input() disabled = false;

  /**
   * Outputs
   */
  @Output() clickOutside = new EventEmitter<MouseEvent>();

  /**
   * Lifecycle Hooks
   */
  ngOnInit(): void {
    if (this.disabled) {
      return;
    }

    // Executa fora da Angular Zone para performance
    this.ngZone.runOutsideAngular(() => {
      // Escuta cliques no documento
      const clickStream$ = fromEvent<MouseEvent>(document, 'click');

      // Aplica debounce se configurado
      const processedStream$ = this.debounceTime > 0
        ? clickStream$.pipe(debounceTime(this.debounceTime))
        : clickStream$;

      processedStream$
        .pipe(
          takeUntil(this.destroy$),
          filter(event => this.shouldEmitEvent(event))
        )
        .subscribe(event => {
          // Volta para Angular Zone para emitir o evento
          this.ngZone.run(() => {
            this.clickOutside.emit(event);
          });
        });
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  /**
   * Verifica se deve emitir o evento de click outside
   */
  private shouldEmitEvent(event: MouseEvent): boolean {
    const target = event.target as HTMLElement;

    if (!target) {
      return false;
    }

    // Verifica se o clique foi dentro do elemento
    if (this.elementRef.nativeElement.contains(target)) {
      return false;
    }

    // Verifica elementos excluídos
    if (this.excludeElements.some(element => element?.contains(target))) {
      return false;
    }

    return true;
  }
}

/**
 * Auto Focus Directive - Foca elemento automaticamente
 *
 * Demonstra diretiva simples com lifecycle hooks
 */
@Directive({
  selector: '[autoFocus]',
  standalone: true
})
export class AutoFocusDirective implements OnInit {

  private readonly elementRef = inject(ElementRef);

  @Input() autoFocus: boolean | string = true;
  @Input() focusDelay: number = 0;

  ngOnInit(): void {
    if (this.shouldFocus()) {
      setTimeout(() => {
        this.elementRef.nativeElement.focus();
      }, this.focusDelay);
    }
  }

  private shouldFocus(): boolean {
    return this.autoFocus === true || this.autoFocus === '';
  }
}

/**
 * Lazy Load Directive - Carregamento lazy de imagens
 *
 * Demonstra Intersection Observer API
 */
@Directive({
  selector: '[lazyLoad]',
  standalone: true
})
export class LazyLoadDirective implements OnInit, OnDestroy {

  private readonly elementRef = inject(ElementRef);
  private observer?: IntersectionObserver;

  @Input() lazyLoad!: string; // URL da imagem
  @Input() placeholder?: string; // Placeholder enquanto carrega
  @Input() threshold: number = 0.1; // Threshold para carregamento

  @Output() loaded = new EventEmitter<void>();
  @Output() error = new EventEmitter<ErrorEvent>();

  ngOnInit(): void {
    // Define placeholder se fornecido
    if (this.placeholder) {
      this.elementRef.nativeElement.src = this.placeholder;
    }

    // Cria Intersection Observer
    this.observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            this.loadImage();
          }
        });
      },
      { threshold: this.threshold }
    );

    // Observa o elemento
    this.observer.observe(this.elementRef.nativeElement);
  }

  ngOnDestroy(): void {
    if (this.observer) {
      this.observer.disconnect();
    }
  }

  private loadImage(): void {
    const img = new Image();

    img.onload = () => {
      this.elementRef.nativeElement.src = this.lazyLoad;
      this.loaded.emit();
      this.cleanup();
    };

    img.onerror = (error) => {
      this.error.emit(error as ErrorEvent);
      this.cleanup();
    };

    img.src = this.lazyLoad;
  }

  private cleanup(): void {
    if (this.observer) {
      this.observer.unobserve(this.elementRef.nativeElement);
    }
  }
}

/**
 * Tooltip Directive - Tooltip customizado
 *
 * Demonstra manipulação DOM avançada e positioning
 */
@Directive({
  selector: '[tooltip]',
  standalone: true
})
export class TooltipDirective implements OnInit, OnDestroy {

  private readonly elementRef = inject(ElementRef);
  private readonly ngZone = inject(NgZone);

  private tooltipElement?: HTMLElement;
  private readonly destroy$ = new Subject<void>();

  @Input() tooltip!: string;
  @Input() tooltipPosition: 'top' | 'bottom' | 'left' | 'right' = 'top';
  @Input() tooltipDelay: number = 500;
  @Input() tooltipClass: string = '';

  ngOnInit(): void {
    this.ngZone.runOutsideAngular(() => {
      const element = this.elementRef.nativeElement;

      // Mouse enter
      fromEvent(element, 'mouseenter')
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          setTimeout(() => this.showTooltip(), this.tooltipDelay);
        });

      // Mouse leave
      fromEvent(element, 'mouseleave')
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          this.hideTooltip();
        });

      // Focus (acessibilidade)
      fromEvent(element, 'focus')
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          this.showTooltip();
        });

      // Blur
      fromEvent(element, 'blur')
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          this.hideTooltip();
        });
    });
  }

  ngOnDestroy(): void {
    this.hideTooltip();
    this.destroy$.next();
    this.destroy$.complete();
  }

  private showTooltip(): void {
    if (this.tooltipElement || !this.tooltip) {
      return;
    }

    // Cria elemento do tooltip
    this.tooltipElement = document.createElement('div');
    this.tooltipElement.className = `tooltip ${this.tooltipClass}`;
    this.tooltipElement.textContent = this.tooltip;
    this.tooltipElement.setAttribute('role', 'tooltip');

    // Estilos básicos
    Object.assign(this.tooltipElement.style, {
      position: 'absolute',
      zIndex: '1000',
      backgroundColor: '#333',
      color: '#fff',
      padding: '8px 12px',
      borderRadius: '4px',
      fontSize: '14px',
      whiteSpace: 'nowrap',
      pointerEvents: 'none',
      opacity: '0',
      transition: 'opacity 0.2s ease'
    });

    // Adiciona ao DOM
    document.body.appendChild(this.tooltipElement);

    // Posiciona o tooltip
    this.positionTooltip();

    // Anima entrada
    requestAnimationFrame(() => {
      if (this.tooltipElement) {
        this.tooltipElement.style.opacity = '1';
      }
    });
  }

  private hideTooltip(): void {
    if (this.tooltipElement) {
      this.tooltipElement.style.opacity = '0';

      setTimeout(() => {
        if (this.tooltipElement && this.tooltipElement.parentNode) {
          this.tooltipElement.parentNode.removeChild(this.tooltipElement);
          this.tooltipElement = undefined;
        }
      }, 200);
    }
  }

  private positionTooltip(): void {
    if (!this.tooltipElement) {
      return;
    }

    const hostRect = this.elementRef.nativeElement.getBoundingClientRect();
    const tooltipRect = this.tooltipElement.getBoundingClientRect();
    const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
    const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;

    let top: number;
    let left: number;

    switch (this.tooltipPosition) {
      case 'top':
        top = hostRect.top + scrollTop - tooltipRect.height - 8;
        left = hostRect.left + scrollLeft + (hostRect.width - tooltipRect.width) / 2;
        break;

      case 'bottom':
        top = hostRect.bottom + scrollTop + 8;
        left = hostRect.left + scrollLeft + (hostRect.width - tooltipRect.width) / 2;
        break;

      case 'left':
        top = hostRect.top + scrollTop + (hostRect.height - tooltipRect.height) / 2;
        left = hostRect.left + scrollLeft - tooltipRect.width - 8;
        break;

      case 'right':
        top = hostRect.top + scrollTop + (hostRect.height - tooltipRect.height) / 2;
        left = hostRect.right + scrollLeft + 8;
        break;
    }

    // Ajusta para não sair da viewport
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    if (left < 0) {
      left = 8;
    } else if (left + tooltipRect.width > viewportWidth) {
      left = viewportWidth - tooltipRect.width - 8;
    }

    if (top < scrollTop) {
      top = scrollTop + 8;
    } else if (top + tooltipRect.height > scrollTop + viewportHeight) {
      top = scrollTop + viewportHeight - tooltipRect.height - 8;
    }

    this.tooltipElement.style.top = `${top}px`;
    this.tooltipElement.style.left = `${left}px`;
  }
}

/**
 * Ripple Directive - Efeito ripple material design
 *
 * Demonstra animações CSS via JavaScript
 */
@Directive({
  selector: '[ripple]',
  standalone: true
})
export class RippleDirective implements OnInit, OnDestroy {

  private readonly elementRef = inject(ElementRef);
  private readonly ngZone = inject(NgZone);

  private readonly destroy$ = new Subject<void>();

  @Input() ripple: boolean | string = true;
  @Input() rippleColor: string = 'rgba(255, 255, 255, 0.3)';
  @Input() rippleDuration: number = 600;

  ngOnInit(): void {
    if (!this.shouldApplyRipple()) {
      return;
    }

    // Adiciona estilos necessários
    const element = this.elementRef.nativeElement;
    element.style.position = element.style.position || 'relative';
    element.style.overflow = 'hidden';

    this.ngZone.runOutsideAngular(() => {
      fromEvent<MouseEvent>(element, 'mousedown')
        .pipe(takeUntil(this.destroy$))
        .subscribe(event => {
          this.createRipple(event);
        });
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private shouldApplyRipple(): boolean {
    return this.ripple === true || this.ripple === '';
  }

  private createRipple(event: MouseEvent): void {
    const element = this.elementRef.nativeElement;
    const rect = element.getBoundingClientRect();

    // Calcula posição e tamanho
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    // Cria elemento ripple
    const ripple = document.createElement('div');
    Object.assign(ripple.style, {
      position: 'absolute',
      width: `${size}px`,
      height: `${size}px`,
      left: `${x}px`,
      top: `${y}px`,
      backgroundColor: this.rippleColor,
      borderRadius: '50%',
      transform: 'scale(0)',
      animation: `ripple-animation ${this.rippleDuration}ms ease-out`,
      pointerEvents: 'none'
    });

    // Adiciona ao elemento
    element.appendChild(ripple);

    // Remove após animação
    setTimeout(() => {
      if (ripple.parentNode) {
        ripple.parentNode.removeChild(ripple);
      }
    }, this.rippleDuration);
  }
}
