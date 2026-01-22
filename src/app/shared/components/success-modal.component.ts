import { Component, EventEmitter, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-success-modal',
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
          <i class="pi pi-check-circle success-icon"></i>
        </div>
        <h2 class="title">RESGATE EFETUADO COM SUCESSO!</h2>
        
        <div class="footer">
          <button 
            pButton 
            label="NOVO RESGATE" 
            class="p-button-primary btn-custom" 
            (click)="onNewRescue()">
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

    .success-icon {
      font-size: 4rem;
      color: #50cd89;
    }

    .title {
      font-size: 1.5rem;
      font-weight: 700;
      color: #3f4254;
      margin-bottom: 2rem;
      text-transform: uppercase;
    }

    .submessage {
      color: #7e8299;
      font-size: 1rem;
      margin-bottom: 2.5rem;
    }

    .footer {
      display: flex;
      justify-content: center;
    }

    .btn-custom {
      padding: 0.8rem 2.5rem;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 0.9rem;
      background: #0081b1;
      color: white;
      border: none;
      
      &:hover {
        background: #00719f;
      }
    }
  `]
})
export class SuccessModalComponent {
  visible = false;
  
  @Output() newRescue = new EventEmitter<void>();

  show(): void {
    this.visible = true;
  }

  hide(): void {
    this.visible = false;
  }

  onNewRescue(): void {
    this.visible = false;
    this.newRescue.emit();
  }
}
