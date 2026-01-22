import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { RescueValidationError } from '../../models/rescue.model';

@Component({
  selector: 'app-error-modal',
  standalone: true,
  imports: [CommonModule, DialogModule, ButtonModule],
  template: `
    <p-dialog 
      [(visible)]="visible" 
      [modal]="true" 
      [closable]="false"
      [draggable]="false"
      [style]="{width: '600px'}"
      [showHeader]="false"
      styleClass="custom-error-modal">
      
      <div class="modal-content">
        <h2 class="title">Você preencheu um ou mais campos com valor acima do permitido:</h2>
        
        <div class="error-container">
          <div *ngFor="let error of errors" class="error-item">
            <strong>{{ error.stockName }}:</strong> {{ error.message }}
          </div>
        </div>
        
        <div class="footer">
          <button 
            pButton 
            label="CORRIGIR" 
            class="btn-correct" 
            (click)="onCorrect()">
          </button>
        </div>
      </div>
    </p-dialog>
  `,
  styles: [`
    :host ::ng-deep .custom-error-modal .p-dialog-content {
      padding: 0;
      border-radius: 4px;
    }

    .modal-content {
      padding: 3.5rem 2rem;
      text-align: center;
      background: white;
      border-radius: 4px;
    }

    .title {
      font-size: 1.25rem;
      font-weight: 700;
      color: #000;
      margin-bottom: 2rem;
      line-height: 1.4;
      max-width: 90%;
      margin-left: auto;
      margin-right: auto;
    }

    .error-container {
      margin-bottom: 2.5rem;
    }

    .error-item {
      margin-bottom: 0.75rem;
      color: #333;
      font-size: 0.95rem;
      
      strong {
        font-weight: 700;
      }
    }

    .footer {
      display: flex;
      justify-content: center;
    }

    .btn-correct {
      padding: 0.8rem 3rem;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.9rem;
      background: #0081b1;
      border: none;
      border-radius: 4px;
      color: white;
      
      &:hover {
        background: #00719f;
      }
    }
  `]
})
export class ErrorModalComponent {
  visible = false;
  
  @Input() errors: RescueValidationError[] = [];
  @Output() correct = new EventEmitter<void>();

  show(): void {
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
  }

  onCorrect(): void {
    this.visible = false;
    this.correct.emit();
  }
}
