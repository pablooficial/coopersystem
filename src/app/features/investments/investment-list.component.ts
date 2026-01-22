import { Component, OnInit, ChangeDetectionStrategy, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InvestmentService } from '../../services/investment.service';
import { Investment } from '../../models/investment.model';
import { BrCurrencyPipe } from '../../shared/pipes/br-currency.pipe';
import { Observable, tap, catchError } from 'rxjs';
import { InvestmentViewModalComponent } from './components/investment-view-modal.component';
import { InvestmentEditModalComponent } from './components/investment-edit-modal.component';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal.component';

@Component({
  selector: 'app-investment-list',
  standalone: true,
  imports: [
    CommonModule,
    TableModule,
    ButtonModule,
    BrCurrencyPipe,
    InvestmentViewModalComponent,
    InvestmentEditModalComponent,
    ConfirmModalComponent
  ],
  templateUrl: './investment-list.component.html',
  styleUrls: ['./investment-list.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class InvestmentListComponent implements OnInit {
  investments$!: Observable<Investment[]>;
  loading = false;
  selectedInvestmentForDelete: Investment | null = null;

  @ViewChild('viewModal') viewModal!: InvestmentViewModalComponent;
  @ViewChild('deleteModal') deleteModal!: ConfirmModalComponent;
  @ViewChild('editModal') editModal!: InvestmentEditModalComponent;

  constructor(
    private investmentService: InvestmentService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.loadInvestments();
  }

  loadInvestments(): void {
    this.loading = true;
    this.investments$ = this.investmentService.getInvestments().pipe(
      tap(() => this.loading = false),
      catchError(err => {
        this.loading = false;
        throw err;
      })
    );
  }

  onInvestmentClick(investment: Investment): void {
    if (this.isAvailable(investment)) {
      this.investmentService.setSelectedInvestment(investment);
      this.router.navigate(['/rescue', investment.id]);
    }
  }

  onView(investment: Investment): void {
    this.viewModal.show(investment);
  }

  onEdit(investment: Investment): void {
    this.editModal.show(investment);
  }

  onSaveEdit(updated: Investment): void {
    this.investmentService.setSelectedInvestment(updated);
    this.loadInvestments();
  }

  onDelete(investment: Investment): void {
    this.selectedInvestmentForDelete = investment;
    this.deleteModal.show();
  }

  onConfirmDelete(): void {
    if (this.selectedInvestmentForDelete) {
      this.selectedInvestmentForDelete = null;
    }
  }

  onRescue(investment: Investment): void {
    this.investmentService.setSelectedInvestment(investment);
    this.router.navigate(['/rescue', investment.id]);
  }

  isAvailable(investment: Investment): boolean {
    return this.investmentService.isAvailableForRescue(investment);
  }

  trackByInvestmentId(index: number, investment: Investment): string {
    return investment.id;
  }
}
