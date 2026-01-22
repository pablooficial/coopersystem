import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { Investment } from '../../../models/investment.model';
import { CurrencyMaskDirective } from '../../../shared/directives/currency-mask.directive';

@Component({
  selector: 'app-investment-edit-modal',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule, ReactiveFormsModule, InputTextModule, CurrencyMaskDirective],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [closable]="false"
      [draggable]="false"
      [style]="{width: '600px'}"
      [showHeader]="false"
      styleClass="custom-edit-modal">

      <div class="modal-container">
        <div class="modal-header">
          <h2 class="title">EDITAR INVESTIMENTO</h2>
        </div>

        <div class="modal-body">
          <form *ngIf="form" [formGroup]="form" class="form-grid">
            <div class="form-row">
              <label for="nome">NOME DO INVESTIMENTO</label>
              <input 
                id="nome" 
                type="text" 
                pInputText 
                formControlName="nome" 
                placeholder="Ex: INVESTIMENTO III" />
              <small class="error-msg" *ngIf="form.get('nome')?.invalid && form.get('nome')?.dirty">
                Nome é obrigatório (mín. 2 caracteres)
              </small>
            </div>

            <div class="form-row">
              <label for="objetivo">OBJETIVO</label>
              <input 
                id="objetivo" 
                type="text" 
                pInputText 
                formControlName="objetivo" 
                placeholder="Ex: Abrir meu próprio negócio" />
              <small class="error-msg" *ngIf="form.get('objetivo')?.invalid && form.get('objetivo')?.dirty">
                Objetivo é obrigatório
              </small>
            </div>

            <div class="form-row">
              <label for="saldoTotal">SALDO TOTAL (R$)</label>
              <input 
                id="saldoTotal" 
                type="text" 
                pInputText 
                formControlName="saldoTotal" 
                appCurrencyMask 
                placeholder="0,00" />
            </div>
          </form>
        </div>

        <div class="modal-footer" *ngIf="form">
          <button
            pButton
            label="CANCELAR"
            class="btn-custom btn-cancel"
            (click)="hide()"
            [disabled]="loading">
          </button>
          <button
            pButton
            label="SALVAR ALTERAÇÕES"
            class="btn-custom btn-save"
            [loading]="loading"
            (click)="onSave()"
            [disabled]="!form.valid || form.pristine || loading">
          </button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host ::ng-deep .custom-edit-modal .p-dialog-content {
      padding: 0;
      border-radius: 8px;
      overflow: hidden;
      border: none;
    }

    .modal-container {
      background: #fcfcfd;
      display: flex;
      flex-direction: column;
    }

    .modal-header {
      background-color: #3b3a4a;
      padding: 1.5rem 2rem;
      
      .title {
        font-size: 1.1rem;
        font-weight: 600;
        color: white;
        margin: 0;
        letter-spacing: 0.5px;
        text-transform: uppercase;
        text-align: left;
      }
    }

    .modal-body {
      padding: 2rem;
    }

    .form-grid {
      display: grid;
      grid-template-columns: 1fr;
      gap: 1.5rem;
    }

    .form-row {
      display: flex;
      flex-direction: column;

      label {
        font-size: 0.8rem;
        font-weight: 700;
        color: #8c8c9b;
        margin-bottom: 0.6rem;
        text-transform: uppercase;
        letter-spacing: 0.3px;
      }

      input {
        width: 100%;
        padding: 0.75rem 1rem;
        border-radius: 4px;
        border: 1px solid #c1c8cf;
        color: #555;
        font-size: 0.95rem;
        transition: border-color 0.2s;
        background: white !important;

        &:focus {
          border-color: #0081b1;
          outline: none;
          box-shadow: 0 0 0 2px rgba(0, 129, 177, 0.1);
        }

        &::placeholder {
          color: #b5b5c3;
        }
      }

      .error-msg {
        color: #f1416c;
        font-size: 0.75rem;
        margin-top: 0.4rem;
        font-weight: 500;
      }
    }

    .modal-footer {
      display: flex;
      justify-content: flex-end;
      gap: 1rem;
      padding: 1.5rem 2rem;
      background: white;
      border-top: 1px solid #f1f2f3;
    }

    .btn-custom {
      padding: 0.75rem 1.5rem;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.85rem;
      border-radius: 4px;
      border: none;
      transition: background-color 0.2s, color 0.2s, border-color 0.2s, box-shadow 0.2s;
    }

    .btn-cancel {
      background: transparent;
      color: #7e8299;
      border: 1px solid #dcdfe6;
      
      &:hover {
        background: #f5f7fa;
        color: #5e6278;
        border-color: #c0c4cc;
      }
    }

    .btn-save {
      background: #0081b1;
      color: white;
      min-width: 180px;
      
      &:hover {
        background: #00719f;
      }

      &:disabled {
        background: #eef2f5;
        color: #a1a5b7;
        border: 1px solid #e4e7ed;
        cursor: not-allowed;
      }
    }
  `]
})
export class InvestmentEditModalComponent {
  visible = false;
  loading = false;
  form!: FormGroup;
  private currentInvestment: Investment | null = null;

  @Input() set investment(inv: Investment | null) {
    if (inv) {
      this.currentInvestment = inv;
      this.buildForm(inv);
    }
  }

  @Output() save = new EventEmitter<Investment>();

  constructor(private fb: FormBuilder) {
    this.form = this.fb.group({
      nome: ['', [Validators.required, Validators.minLength(2)]],
      objetivo: ['', [Validators.required, Validators.minLength(2)]],
      saldoTotal: [null, [Validators.required]]
    });
  }

  show(investment: Investment): void {
    this.investment = investment;
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
  }

  onSave(): void {
    if (!this.form.valid || !this.currentInvestment) return;
    
    this.loading = true;
    const { nome, objetivo, saldoTotal } = this.form.value;
    const updated: Investment = {
      ...this.currentInvestment,
      nome,
      objetivo,
      saldoTotal
    };

    // Simulate API delay
    setTimeout(() => {
      this.loading = false;
      this.visible = false;
      this.save.emit(updated);
    }, 1500);
  }

  private buildForm(inv: Investment): void {
    this.form = this.fb.group({
      nome: [inv.nome, [Validators.required, Validators.minLength(2)]],
      objetivo: [inv.objetivo, [Validators.required, Validators.minLength(2)]],
      saldoTotal: [inv.saldoTotal, [Validators.required]]
    });
  }
}
