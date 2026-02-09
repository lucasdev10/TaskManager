/**
 * Input Component - Advanced Form Control with Design System
 *
 * Conceitos aplicados:
 * - ControlValueAccessor: Integração com Angular Forms
 * - OnPush Change Detection: Performance otimizada
 * - Custom Validators: Validação customizada
 * - Accessibility: ARIA e screen reader support
 * - Design System: Tokens consistentes
 * - Error Handling: Tratamento robusto de erros
 */

import {
  Component,
  Input,
  Output,
  EventEmitter,
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  ElementRef,
  ViewChild,
  OnInit,
  OnDestroy,
  forwardRef,
  inject,
  HostBinding,
  ViewEncapsulation
} from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  ControlValueAccessor,
  NG_VALUE_ACCESSOR,
  NG_VALIDATORS,
  Validator,
  AbstractControl,
  ValidationErrors,
  FormControl,
  ReactiveFormsModule
} from '@angular/forms';
import { FocusMonitor } from '@angular/cdk/a11y';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

/**
 * Tipos para configuração do input
 */
export type InputType = 'text' | 'email' | 'password' | 'number' | 'tel' | 'url' | 'search';
export type InputSize = 'sm' | 'md' | 'lg';
export type InputVariant = 'outlined' | 'filled' | 'standard';

/**
 * Interface para ícones do input
 */
export interface InputIcon {
  name: string;
  position: 'left' | 'right';
  clickable?: boolean;
  onClick?: () => void;
}

/**
 * Input Component com ControlValueAccessor
 *
 * Implementa:
 * - ControlValueAccessor para integração com forms
 * - Custom Validator para validações específicas
 * - Accessibility completa
 * - Estados visuais avançados
 * - Suporte a ícones e máscaras
 */
@Component({
  selector: 'app-input',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="input-container">
      <!-- Label -->
      <label
        *ngIf="label"
        class="input-label"
        [for]="inputId"
        [class.required]="required">
        {{ label }}
        <span *ngIf="required" class="required-indicator" aria-hidden="true">*</span>
      </label>

      <!-- Input wrapper -->
      <div
        class="input-wrapper"
        [class.focused]="focused"
        [class.error]="hasError"
        [class.disabled]="disabled">

        <!-- Ícone à esquerda -->
        <button
          *ngIf="leftIcon"
          type="button"
          class="input-icon input-icon-left"
          [disabled]="!leftIcon.clickable"
          (click)="onIconClick(leftIcon)"
          [attr.aria-label]="leftIcon.name">
          <i [class]="'icon-' + leftIcon.name" aria-hidden="true"></i>
        </button>

        <!-- Input element -->
        <input
          #inputElement
          class="input-field"
          [id]="inputId"
          [type]="currentType"
          [value]="value"
          [placeholder]="placeholder"
          [disabled]="disabled"
          [readonly]="readonly"
          [required]="required"
          [min]="min"
          [max]="max"
          [attr.minlength]="minLength"
          [attr.maxlength]="maxLength"
          [pattern]="pattern"
          [autocomplete]="autocomplete"
          [attr.aria-describedby]="getAriaDescribedByValue()"
          [attr.aria-invalid]="hasError"
          [attr.aria-required]="required"
          (input)="onInput($event)"
          (blur)="onBlur($event)"
          (focus)="onFocus($event)"
          (keydown)="onKeyDown($event)"
          (keyup)="onKeyUp($event)">

        <!-- Ícone à direita -->
        <button
          *ngIf="rightIcon"
          type="button"
          class="input-icon input-icon-right"
          [disabled]="!rightIcon.clickable"
          (click)="onIconClick(rightIcon)"
          [attr.aria-label]="rightIcon.name">
          <i [class]="'icon-' + rightIcon.name" aria-hidden="true"></i>
        </button>

        <!-- Toggle password visibility -->
        <button
          *ngIf="type === 'password'"
          type="button"
          class="input-icon input-icon-right password-toggle"
          (click)="togglePasswordVisibility()"
          [attr.aria-label]="showPassword ? 'Ocultar senha' : 'Mostrar senha'">
          <i [class]="showPassword ? 'icon-eye-off' : 'icon-eye'" aria-hidden="true"></i>
        </button>

        <!-- Clear button -->
        <button
          *ngIf="clearable && value && !disabled && !readonly"
          type="button"
          class="input-icon input-icon-right clear-button"
          (click)="clearValue()"
          aria-label="Limpar campo">
          <i class="icon-x" aria-hidden="true"></i>
        </button>
      </div>

      <!-- Helper text -->
      <div
        *ngIf="helperText && !hasError"
        class="input-helper"
        [id]="helperId">
        {{ helperText }}
      </div>

      <!-- Error messages -->
      <div
        *ngIf="hasError && errorMessages.length > 0"
        class="input-error"
        [id]="errorId"
        role="alert"
        aria-live="polite">
        <div *ngFor="let error of errorMessages" class="error-message">
          {{ error }}
        </div>
      </div>

      <!-- Character counter -->
      <div
        *ngIf="maxLength && showCounter"
        class="input-counter"
        [class.error]="(value?.length ?? 0) > maxLength">
        {{ value?.length ?? 0 }} / {{ maxLength }}
      </div>
    </div>
  `,
  styles: [`
    .app-input {
      display: block;
      width: 100%;
    }

    .input-container {
      display: flex;
      flex-direction: column;
      gap: 0.5rem;
    }

    .input-label {
      font-size: 0.875rem;
      font-weight: 500;
      color: var(--color-text-primary, #333);
    }

    .input-wrapper {
      position: relative;
      display: flex;
      align-items: center;
      border: 1px solid var(--color-border, #ccc);
      border-radius: 4px;
      background: var(--color-background, #fff);
      transition: all 0.2s;
    }

    .input-wrapper.focused {
      border-color: var(--color-primary, #2196f3);
      box-shadow: 0 0 0 3px rgba(33, 150, 243, 0.1);
    }

    .input-wrapper.error {
      border-color: var(--color-error, #f44336);
    }

    .input-wrapper.disabled {
      opacity: 0.6;
      cursor: not-allowed;
    }

    .input-field {
      flex: 1;
      padding: 0.75rem;
      border: none;
      background: transparent;
      font-size: 1rem;
      color: var(--color-text-primary, #333);
      outline: none;
    }

    .input-field:disabled {
      cursor: not-allowed;
    }

    .input-icon {
      padding: 0.5rem;
      border: none;
      background: transparent;
      cursor: pointer;
      color: var(--color-text-secondary, #666);
    }

    .input-icon:disabled {
      cursor: default;
      opacity: 0.5;
    }

    .input-helper {
      font-size: 0.75rem;
      color: var(--color-text-secondary, #666);
    }

    .input-error {
      font-size: 0.75rem;
      color: var(--color-error, #f44336);
    }

    .input-counter {
      font-size: 0.75rem;
      color: var(--color-text-secondary, #666);
      text-align: right;
    }

    .input-counter.error {
      color: var(--color-error, #f44336);
    }

    .required-indicator {
      color: var(--color-error, #f44336);
      margin-left: 0.25rem;
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    },
    {
      provide: NG_VALIDATORS,
      useExisting: forwardRef(() => InputComponent),
      multi: true
    }
  ],
  host: {
    'class': 'app-input'
  }
})
export class InputComponent implements OnInit, OnDestroy, ControlValueAccessor, Validator {

  // Dependency Injection
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly elementRef = inject(ElementRef);
  private readonly focusMonitor = inject(FocusMonitor);

  // ViewChild para acesso ao input
  @ViewChild('inputElement', { static: true }) inputElement!: ElementRef<HTMLInputElement>;

  // Destroy subject
  private readonly destroy$ = new Subject<void>();

  /**
   * Inputs - Configuração do componente
   */
  @Input() label?: string;
  @Input() placeholder?: string;
  @Input() helperText?: string;
  @Input() type: InputType = 'text';
  @Input() size: InputSize = 'md';
  @Input() variant: InputVariant = 'outlined';
  @Input() disabled = false;
  @Input() readonly = false;
  @Input() required = false;
  @Input() clearable = false;
  @Input() showCounter = false;
  @Input() leftIcon?: InputIcon;
  @Input() rightIcon?: InputIcon;
  @Input() autocomplete?: string;
  @Input() pattern?: string;
  @Input() min?: number | string;
  @Input() max?: number | string;
  @Input() minLength?: number;
  @Input() maxLength?: number;
  @Input() customValidators?: ((control: AbstractControl) => ValidationErrors | null)[];

  /**
   * Outputs - Eventos do componente
   */
  @Output() valueChange = new EventEmitter<string>();
  @Output() focusedEvent = new EventEmitter<FocusEvent>();
  @Output() blurred = new EventEmitter<FocusEvent>();
  @Output() keyDown = new EventEmitter<KeyboardEvent>();
  @Output() keyUp = new EventEmitter<KeyboardEvent>();
  @Output() iconClick = new EventEmitter<InputIcon>();

  /**
   * Estado interno
   */
  value = '';
  focused = false;
  showPassword = false;
  currentType: InputType = 'text';
  errorMessages: string[] = [];

  // IDs únicos para acessibilidade
  inputId = `input-${Math.random().toString(36).substr(2, 9)}`;
  helperId = `${this.inputId}-helper`;
  errorId = `${this.inputId}-error`;

  /**
   * ControlValueAccessor callbacks
   */
  private onChange = (value: string) => {};
  private onTouched = () => {};

  /**
   * Host Bindings
   */
  @HostBinding('class') get cssClasses(): string {
    return [
      `input-${this.size}`,
      `input-${this.variant}`,
      this.disabled ? 'input-disabled' : '',
      this.hasError ? 'input-error' : '',
      this.focused ? 'input-focused' : ''
    ].filter(Boolean).join(' ');
  }

  /**
   * Getters
   */
  get hasError(): boolean {
    return this.errorMessages.length > 0;
  }

  /**
   * Lifecycle Hooks
   */
  ngOnInit(): void {
    this.currentType = this.type;

    // Monitor focus para acessibilidade
    this.focusMonitor
      .monitor(this.inputElement.nativeElement)
      .pipe(takeUntil(this.destroy$))
      .subscribe(origin => {
        this.focused = !!origin;
        this.cdr.markForCheck();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.focusMonitor.stopMonitoring(this.inputElement.nativeElement);
  }

  /**
   * ControlValueAccessor Implementation
   */
  writeValue(value: string): void {
    this.value = value || '';
    this.cdr.markForCheck();
  }

  registerOnChange(fn: (value: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
    this.cdr.markForCheck();
  }

  /**
   * Validator Implementation
   */
  validate(control: AbstractControl): ValidationErrors | null {
    const errors: ValidationErrors = {};

    // Validações built-in
    if (this.required && !control.value) {
      errors['required'] = { message: 'Este campo é obrigatório' };
    }

    if (this.minLength && control.value && control.value.length < this.minLength) {
      errors['minlength'] = {
        message: `Mínimo de ${this.minLength} caracteres`,
        actualLength: control.value.length,
        requiredLength: this.minLength
      };
    }

    if (this.maxLength && control.value && control.value.length > this.maxLength) {
      errors['maxlength'] = {
        message: `Máximo de ${this.maxLength} caracteres`,
        actualLength: control.value.length,
        requiredLength: this.maxLength
      };
    }

    if (this.pattern && control.value && !new RegExp(this.pattern).test(control.value)) {
      errors['pattern'] = { message: 'Formato inválido' };
    }

    // Email validation
    if (this.type === 'email' && control.value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(control.value)) {
        errors['email'] = { message: 'Email inválido' };
      }
    }

    // Custom validators
    if (this.customValidators) {
      this.customValidators.forEach(validator => {
        const result = validator(control);
        if (result) {
          Object.assign(errors, result);
        }
      });
    }

    // Atualiza mensagens de erro
    this.updateErrorMessages(errors);

    return Object.keys(errors).length > 0 ? errors : null;
  }

  /**
   * Event Handlers
   */
  onInput(event: Event): void {
    const target = event.target as HTMLInputElement;
    this.value = target.value;
    this.onChange(this.value);
    this.valueChange.emit(this.value);
  }

  onFocus(event: FocusEvent): void {
    this.focused = true;
    this.focusedEvent.emit(event);
  }

  onBlur(event: FocusEvent): void {
    this.focused = false;
    this.onTouched();
    this.blurred.emit(event);
  }

  onKeyDown(event: KeyboardEvent): void {
    this.keyDown.emit(event);

    // Clear com Escape
    if (event.key === 'Escape' && this.clearable) {
      this.clearValue();
    }
  }

  onKeyUp(event: KeyboardEvent): void {
    this.keyUp.emit(event);
  }

  onIconClick(icon: InputIcon): void {
    if (icon.clickable && icon.onClick) {
      icon.onClick();
    }
    this.iconClick.emit(icon);
  }

  /**
   * Public Methods
   */
  focus(): void {
    this.inputElement.nativeElement.focus();
  }

  blur(): void {
    this.inputElement.nativeElement.blur();
  }

  select(): void {
    this.inputElement.nativeElement.select();
  }

  clearValue(): void {
    this.value = '';
    this.onChange(this.value);
    this.valueChange.emit(this.value);
    this.focus();
  }

  togglePasswordVisibility(): void {
    this.showPassword = !this.showPassword;
    this.currentType = this.showPassword ? 'text' : 'password';
    this.cdr.markForCheck();
  }

  /**
   * Private Methods
   */
  private updateErrorMessages(errors: ValidationErrors): void {
    this.errorMessages = Object.values(errors)
      .map((error: any) => error.message)
      .filter(Boolean);
    this.cdr.markForCheck();
  }

  /**
   * Public method to get aria-describedby value
   */
  getAriaDescribedByValue(): string {
    const ids: string[] = [];

    if (this.helperText && !this.hasError) {
      ids.push(this.helperId);
    }

    if (this.hasError) {
      ids.push(this.errorId);
    }

    return ids.join(' ') || '';
  }

  private getAriaDescribedBy(): string {
    return this.getAriaDescribedByValue();
  }
}

/**
 * Validators customizados para o Input Component
 */
export class InputValidators {

  /**
   * Validator para CPF
   */
  static cpf(control: AbstractControl): ValidationErrors | null {
    const value = control.value?.replace(/\D/g, '');

    if (!value) return null;

    if (value.length !== 11) {
      return { cpf: { message: 'CPF deve ter 11 dígitos' } };
    }

    // Validação do algoritmo do CPF
    if (!isValidCPF(value)) {
      return { cpf: { message: 'CPF inválido' } };
    }

    return null;
  }

  /**
   * Validator para CNPJ
   */
  static cnpj(control: AbstractControl): ValidationErrors | null {
    const value = control.value?.replace(/\D/g, '');

    if (!value) return null;

    if (value.length !== 14) {
      return { cnpj: { message: 'CNPJ deve ter 14 dígitos' } };
    }

    // Validação do algoritmo do CNPJ
    if (!isValidCNPJ(value)) {
      return { cnpj: { message: 'CNPJ inválido' } };
    }

    return null;
  }

  /**
   * Validator para senha forte
   */
  static strongPassword(control: AbstractControl): ValidationErrors | null {
    const value = control.value;

    if (!value) return null;

    const errors: string[] = [];

    if (value.length < 8) {
      errors.push('Mínimo 8 caracteres');
    }

    if (!/[A-Z]/.test(value)) {
      errors.push('Uma letra maiúscula');
    }

    if (!/[a-z]/.test(value)) {
      errors.push('Uma letra minúscula');
    }

    if (!/\d/.test(value)) {
      errors.push('Um número');
    }

    if (!/[!@#$%^&*(),.?":{}|<>]/.test(value)) {
      errors.push('Um caractere especial');
    }

    if (errors.length > 0) {
      return {
        strongPassword: {
          message: `Senha deve conter: ${errors.join(', ')}`
        }
      };
    }

    return null;
  }
}

// Utility functions
function isValidCPF(cpf: string): boolean {
  // Implementação da validação de CPF
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) {
    return false;
  }

  let sum = 0;
  for (let i = 0; i < 9; i++) {
    sum += parseInt(cpf.charAt(i)) * (10 - i);
  }

  let remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;
  if (remainder !== parseInt(cpf.charAt(9))) return false;

  sum = 0;
  for (let i = 0; i < 10; i++) {
    sum += parseInt(cpf.charAt(i)) * (11 - i);
  }

  remainder = (sum * 10) % 11;
  if (remainder === 10 || remainder === 11) remainder = 0;

  return remainder === parseInt(cpf.charAt(10));
}

function isValidCNPJ(cnpj: string): boolean {
  // Implementação da validação de CNPJ
  if (cnpj.length !== 14 || /^(\d)\1{13}$/.test(cnpj)) {
    return false;
  }

  const weights1 = [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
  const weights2 = [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];

  let sum = 0;
  for (let i = 0; i < 12; i++) {
    sum += parseInt(cnpj.charAt(i)) * weights1[i];
  }

  let remainder = sum % 11;
  const digit1 = remainder < 2 ? 0 : 11 - remainder;

  if (digit1 !== parseInt(cnpj.charAt(12))) return false;

  sum = 0;
  for (let i = 0; i < 13; i++) {
    sum += parseInt(cnpj.charAt(i)) * weights2[i];
  }

  remainder = sum % 11;
  const digit2 = remainder < 2 ? 0 : 11 - remainder;

  return digit2 === parseInt(cnpj.charAt(13));
}
