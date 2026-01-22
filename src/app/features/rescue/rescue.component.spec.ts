import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RescueComponent } from './rescue.component';
import { InvestmentService } from '../../services/investment.service';
import { StockService } from '../../services/stock.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of } from 'rxjs';
import { ReactiveFormsModule } from '@angular/forms';
import { Investment, Stock, StockWithBalance } from '../../models/investment.model';
import { BrCurrencyPipe } from '../../shared/pipes/br-currency.pipe';
import { vi } from 'vitest';

describe('RescueComponent', () => {
  let component: RescueComponent;
  let fixture: ComponentFixture<RescueComponent>;
  let investmentServiceMock: any;
  let stockServiceMock: any;
  let routerMock: any;

  const mockInvestment: Investment = {
    id: '1',
    nome: 'Investimento Teste',
    objetivo: 'Teste',
    saldoTotal: 10000,
    indicadorCarencia: false
  };

  const mockStocks: Stock[] = [
    { id: 's1', nome: 'Stock 1', percentual: 50, investmentId: '1' },
    { id: 's2', nome: 'Stock 2', percentual: 50, investmentId: '1' }
  ];

  const mockStocksWithBalance: StockWithBalance[] = [
    { id: 's1', nome: 'Stock 1', percentual: 50, investmentId: '1', saldoAcumulado: 5000, valorResgate: 0 },
    { id: 's2', nome: 'Stock 2', percentual: 50, investmentId: '1', saldoAcumulado: 5000, valorResgate: 0 }
  ];

  beforeEach(async () => {
    investmentServiceMock = {
        getSelectedInvestment: vi.fn().mockReturnValue(mockInvestment),
        getInvestmentById: vi.fn()
    };
    stockServiceMock = {
        getStocksByInvestment: vi.fn().mockReturnValue(of(mockStocks)),
        enrichStocksWithBalance: vi.fn().mockReturnValue(mockStocksWithBalance),
        calculateTotalRescue: vi.fn()
    };
    routerMock = {
        navigate: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [RescueComponent, ReactiveFormsModule, BrCurrencyPipe],
      providers: [
        { provide: InvestmentService, useValue: investmentServiceMock },
        { provide: StockService, useValue: stockServiceMock },
        { provide: Router, useValue: routerMock },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => '1' } } } }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(RescueComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should load investment and stocks on init', () => {
    expect(component.investment).toEqual(mockInvestment);
    expect(stockServiceMock.getStocksByInvestment).toHaveBeenCalledWith('1');
    expect(component.stocks.length).toBe(2);
  });

  it('should initialize form with stocks', () => {
    expect(component.rescueForm).toBeDefined();
    expect(component.stocksFormArray.length).toBe(2);
  });

  it('should validate max rescue amount', () => {
    const stockControl = component.getStockControl(0);
    const amountControl = stockControl.get('valorResgate');

    // Set invalid value (greater than balance 5000)
    amountControl?.setValue(6000);
    expect(amountControl?.valid).toBeFalsy();
    expect(amountControl?.errors?.['maxRescueAmount']).toBeDefined();

    // Set valid value
    amountControl?.setValue(4000);
    expect(amountControl?.valid).toBeTruthy();
  });

  it('should calculate total rescue value', () => {
    const stockControl1 = component.getStockControl(0);
    const stockControl2 = component.getStockControl(1);

    stockControl1.get('valorResgate')?.setValue(1000);
    stockControl2.get('valorResgate')?.setValue(2000);

    // Manually trigger calculation since debounce might be slow in tests
    component.calculateTotal();

    expect(component.totalRescue).toBe(3000);
  });

  it('should update stock error message when value exceeds balance', () => {
    const stockControl = component.getStockControl(0);
    const amountControl = stockControl.get('valorResgate');

    // Set invalid value (greater than balance 5000)
    amountControl?.setValue(6000);
    component.updateStockErrors(); // Manually trigger update

    expect(component.stocks[0].erro).toContain('O valor a resgatar não pode ser maior que');
    expect(component.stocks[0].erro).toContain('5.000,00');
  });

  it('should show error modal when form is invalid', () => {
    // Mock modal
    component.errorModal = { show: vi.fn(), errors: [] } as any;

    // Set invalid state
    const stockControl = component.getStockControl(0);
    stockControl.get('valorResgate')?.setValue(6000);
    component.updateStockErrors(); // Trigger error update manually

    component.onConfirmRescue();

    expect(component.errorModal.show).toHaveBeenCalled();
  });

  it('should show success modal when form is valid', () => {
    // Mock modal
    component.successModal = { show: vi.fn() } as any;

    // Set valid state
    const stockControl = component.getStockControl(0);
    stockControl.get('valorResgate')?.setValue(1000);
    component.calculateTotal();
    component.updateStockErrors();

    component.onConfirmRescue();

    expect(component.successModal.show).toHaveBeenCalled();
  });

  it('Cenário 1: exibe modal de erro com duas ações inválidas', () => {
    // Mock modal
    const mockErrorModal = { show: vi.fn(), errors: [] as any[] } as any;
    component.errorModal = mockErrorModal;

    // Set invalid values on two stocks (each saldoAcumulado = 5000)
    const stockControl1 = component.getStockControl(0);
    const stockControl2 = component.getStockControl(1);
    stockControl1.get('valorResgate')?.setValue(6000);
    stockControl2.get('valorResgate')?.setValue(7000);

    // Update errors and confirm
    component.updateStockErrors();
    component.onConfirmRescue();

    expect(mockErrorModal.show).toHaveBeenCalled();
    expect(mockErrorModal.errors.length).toBe(2);
    expect(mockErrorModal.errors[0].stockName).toBe('Stock 1');
    expect(mockErrorModal.errors[1].stockName).toBe('Stock 2');
  });

  it('Cenário 2: resgate com valores válidos exibe modal de sucesso', () => {
    // Mock modal
    const mockSuccessModal = { show: vi.fn() } as any;
    component.successModal = mockSuccessModal;

    // Set valid values on all stocks (<= saldoAcumulado)
    const stockControl1 = component.getStockControl(0);
    const stockControl2 = component.getStockControl(1);
    stockControl1.get('valorResgate')?.setValue(5000);
    stockControl2.get('valorResgate')?.setValue(2000);

    component.calculateTotal();
    component.updateStockErrors();
    component.onConfirmRescue();

    expect(mockSuccessModal.show).toHaveBeenCalled();
  });

  it('Cenário 2.1: ao clicar "Novo Resgate" retorna para /investments', () => {
    component.onNewRescue();
    expect(routerMock.navigate).toHaveBeenCalledWith(['/investments']);
  });
});
