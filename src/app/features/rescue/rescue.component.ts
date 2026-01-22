import { Component, OnInit, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { FormBuilder, FormGroup, FormArray, ReactiveFormsModule } from '@angular/forms';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { CardModule } from 'primeng/card';
import { InvestmentService } from '../../services/investment.service';
import { StockService } from '../../services/stock.service';
import { Investment, StockWithBalance } from '../../models/investment.model';
import { RescueValidationError } from '../../models/rescue.model';
import { BrCurrencyPipe } from '../../shared/pipes/br-currency.pipe';
import { CurrencyMaskDirective } from '../../shared/directives/currency-mask.directive';
import { SuccessModalComponent } from '../../shared/components/success-modal.component';
import { ErrorModalComponent } from '../../shared/components/error-modal.component';
import { maxRescueAmountValidator } from '../../utils/validators/rescue.validators';
import { debounceTime } from 'rxjs/operators';

@Component({
  selector: 'app-rescue',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    InputTextModule,
    CardModule,
    BrCurrencyPipe,
    CurrencyMaskDirective,
    SuccessModalComponent,
    ErrorModalComponent
  ],
  templateUrl: './rescue.component.html',
  styleUrls: ['./rescue.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class RescueComponent implements OnInit {
  @ViewChild('successModal') successModal!: SuccessModalComponent;
  @ViewChild('errorModal') errorModal!: ErrorModalComponent;

  investment?: Investment;
  stocks: StockWithBalance[] = [];
  rescueForm?: FormGroup;
  totalRescue = 0;
  validationErrors: RescueValidationError[] = [];
  loading = false;

  constructor(
    private investmentService: InvestmentService,
    private stockService: StockService,
    private router: Router,
    private route: ActivatedRoute,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    const selectedInvestment = this.investmentService.getSelectedInvestment();

    if (!selectedInvestment) {
      this.router.navigate(['/investments']);
      return;
    }

    this.investment = selectedInvestment;
    this.loadStocks();
  }

  loadStocks(): void {
    if (!this.investment) return;

    this.loading = true;
    this.stockService.getStocksByInvestment(this.investment!.id).subscribe({
      next: (stocks) => {
        if (!this.investment) return;

        this.stocks = this.stockService.enrichStocksWithBalance(
          stocks,
          this.investment!.saldoTotal
        );
        this.initializeForm();
        this.loading = false;
        this.cdr.markForCheck();
      },
      error: (error) => {
        console.error('Error loading stocks:', error);
        this.loading = false;
        this.cdr.markForCheck();
      }
    });
  }

  initializeForm(): void {
    const stockControls = this.stocks.map(stock => {
      return this.fb.group({
        stockId: [stock.id],
        stockName: [stock.nome],
        saldoAcumulado: [stock.saldoAcumulado],
        valorResgate: [null, [maxRescueAmountValidator(stock.saldoAcumulado)]]
      });
    });

    this.rescueForm = this.fb.group({
      stocks: this.fb.array(stockControls)
    });

    // Subscribe to form changes with debounce
    this.rescueForm.valueChanges.pipe(
      debounceTime(300)
    ).subscribe(() => {
      this.calculateTotal();
      this.updateStockErrors();
      this.cdr.markForCheck();
    });
  }

  get stocksFormArray(): FormArray {
    return this.rescueForm!.get('stocks') as FormArray;
  }

  getStockControl(index: number): FormGroup {
    return this.stocksFormArray.at(index) as FormGroup;
  }

  calculateTotal(): void {
    if (!this.stocksFormArray) return;

    this.totalRescue = this.stocksFormArray.controls.reduce((sum, control) => {
      const value = control.get('valorResgate')?.value || 0;
      return sum + value;
    }, 0);
  }

  updateStockErrors(): void {
    this.stocks.forEach((stock, index) => {
      const control = this.getStockControl(index).get('valorResgate');
      const value = control?.value || 0;

      if (value > stock.saldoAcumulado) {
        stock.erro = `O valor a resgatar não pode ser maior que R$ ${this.formatNumber(stock.saldoAcumulado)}`;
      } else {
        stock.erro = undefined;
      }
    });
  }

  formatNumber(value: number): string {
    return value.toLocaleString('pt-BR', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    });
  }

  hasErrors(): boolean {
    return this.stocks.some(stock => stock.erro !== undefined);
  }

  onConfirmRescue(): void {
    if (this.totalRescue === 0) {
      return;
    }

    if (!this.rescueForm?.valid || this.hasErrors()) {
      this.showErrorModal();
      return;
    }

    this.showSuccessModal();
  }

  showSuccessModal(): void {
    this.successModal.show();
  }

  showErrorModal(): void {
    this.validationErrors = this.stocks
      .filter(stock => stock.erro)
      .map(stock => ({
        stockName: stock.nome,
        message: stock.erro!
      }));

    this.errorModal.errors = this.validationErrors;
    this.errorModal.show();
  }

  onNewRescue(): void {
    this.router.navigate(['/investments']);
  }

  onCancel(): void {
    this.router.navigate(['/investments']);
  }

  formatCurrency(value: number): string {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    });
  }

  trackByStockId(index: number, stock: StockWithBalance): string {
    return stock.id;
  }
}
