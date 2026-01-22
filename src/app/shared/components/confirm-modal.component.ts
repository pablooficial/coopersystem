import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule],
  template: `
    <p-dialog
      [(visible)]="visible"
      [modal]="true"
      [closable]="false"
      [draggable]="false"
      [style]="{width: '500px'}"
      [showHeader]="false"
      styleClass="custom-modal">

      <div class="modal-content">
        <div class="icon-container">
          <i class="pi pi-exclamation-triangle warning-icon"></i>
        </div>
        <h2 class="title">{{ title }}</h2>
        <p class="message">{{ message }}</p>

        <div class="footer">
          <button
            pButton
            label="CANCELAR"
            class="p-button-secondary p-button-outlined btn-custom"
            (click)="onCancel()">
          </button>
          <button
            pButton
            label="CONFIRMAR"
            class="p-button-danger btn-custom"
            (click)="onConfirm()">
          </button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host ::ng-deep .custom-modal .p-dialog-content {
      padding: 0;
      border-radius: 6px;
    }

    .modal-content {
      padding: 3rem 2rem;
      text-align: center;
      background: white;
      border-radius: 6px;
    }

    .icon-container {
      margin-bottom: 1.5rem;
    }

    .warning-icon {
      font-size: 4rem;
      color: #f1416c;
    }

    .title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #3f4254;
      margin-bottom: 1rem;
      text-transform: uppercase;
    }

    .message {
      font-size: 1.1rem;
      color: #7e8299;
      margin-bottom: 2.5rem;
    }

    .footer {
      display: flex;
      justify-content: center;
      gap: 1rem;
    }

    .btn-custom {
      padding: 0.8rem 2rem;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.9rem;
    }

    .p-button-danger {
      background: #f1416c;
      color: white;
      border: none;

      &:hover {
        background: #d9214e;
      }
    }

    .p-button-secondary {
      background: transparent;
      color: #7e8299;
      border: 1px solid #dcdfe6;

      &:hover {
        background: #f5f7fa;
        color: #3f4254;
        border-color: #c0c4cc;
      }
    }
  `]
})
export class ConfirmModalComponent {
  visible = false;

  @Input() title = 'TEM CERTEZA?';
  @Input() message = 'Deseja realmente realizar esta ação?';

  @Output() confirm = new EventEmitter<void>();
  @Output() cancel = new EventEmitter<void>();

  show(): void {
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
  }

  onConfirm(): void {
    this.visible = false;
    this.confirm.emit();
  }

  onCancel(): void {
    this.visible = false;
    this.cancel.emit();
  }
}
