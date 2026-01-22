import { Component, Input, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { Investment } from '../../../models/investment.model';
import { BrCurrencyPipe } from '../../../shared/pipes/br-currency.pipe';

@Component({
  selector: 'app-investment-view-modal',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule, BrCurrencyPipe],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [closable]="false"
      [draggable]="false"
      [style]="{width: '500px'}"
      [showHeader]="false"
      styleClass="custom-view-modal">

      <div class="modal-container">
        <div class="modal-header">
          <h2 class="title">DETALHES DO INVESTIMENTO</h2>
        </div>

        <div class="modal-body" *ngIf="investment">
          <div class="details-list">
            <div class="detail-row">
              <label>NOME DO INVESTIMENTO</label>
              <span>{{ investment.nome }}</span>
            </div>

            <div class="detail-row">
              <label>OBJETIVO</label>
              <span>{{ investment.objetivo }}</span>
            </div>

            <div class="detail-row">
              <label>SALDO TOTAL</label>
              <span class="highlight text-blue">{{ investment.saldoTotal | brCurrency }}</span>
            </div>

            <div class="detail-row">
              <label>STATUS</label>
              <span [class.status-locked]="investment.indicadorCarencia" [class.status-available]="!investment.indicadorCarencia">
                {{ investment.indicadorCarencia ? 'EM CARÊNCIA' : 'DISPONÍVEL' }}
              </span>
            </div>
          </div>
        </div>

        <div class="modal-footer" *ngIf="investment">
          <button
            pButton
            label="FECHAR"
            class="btn-custom btn-close"
            (click)="hide()"
            [disabled]="loading">
          </button>
          <button
            *ngIf="!investment.indicadorCarencia"
            pButton
            label="RESGATAR"
            class="btn-custom btn-rescue"
            [loading]="loading"
            (click)="onRescue()"
            [disabled]="loading">
          </button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host ::ng-deep .custom-view-modal .p-dialog-content {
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

    .details-list {
      background: white;
      border-radius: 8px;
      border: 1px solid #f1f2f3;
      padding: 0.5rem 1.5rem;
    }

    .detail-row {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 1.2rem 0;
      border-bottom: 1px solid #f8f8fb;

      &:last-child {
        border-bottom: none;
      }

      label {
        font-size: 0.75rem;
        font-weight: 700;
        color: #8c8c9b;
        text-transform: uppercase;
        letter-spacing: 0.3px;
      }

      span {
        font-weight: 600;
        color: #3b3a4a;
        font-size: 0.95rem;
      }
    }

    .text-blue {
      color: #0081b1 !important;
    }

    .status-locked {
      color: #f1416c !important;
      font-weight: 700 !important;
    }

    .status-available {
      color: #50cd89 !important;
      font-weight: 700 !important;
    }

    .modal-footer {
      display: flex;
      justify-content: center;
      gap: 1rem;
      padding: 1.5rem 2rem;
      background: white;
      border-top: 1px solid #f1f2f3;
    }

    .btn-custom {
      padding: 0.75rem 2.5rem;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.85rem;
      border-radius: 4px;
      border: none;
    }

    .btn-close {
      background: transparent;
      color: #7e8299;
      border: 1px solid #dcdfe6;
      
      &:hover {
        background: #f5f7fa;
        color: #5e6278;
        border-color: #c0c4cc;
      }
    }

    .btn-rescue {
      background: #0081b1;
      color: white;
      min-width: 160px;
      
      &:hover {
        background: #00719f;
      }
    }
  `]
})
export class InvestmentViewModalComponent {
  visible = false;
  loading = false;

  @Input() investment: Investment | null = null;
  @Output() rescue = new EventEmitter<Investment>();

  show(investment: Investment): void {
    this.investment = investment;
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
  }

  onRescue(): void {
    if (this.investment) {
      this.loading = true;
      
      // Simulate redirection/processing delay
      setTimeout(() => {
        this.loading = false;
        this.rescue.emit(this.investment!);
        this.hide();
      }, 1000);
    }
  }
}
