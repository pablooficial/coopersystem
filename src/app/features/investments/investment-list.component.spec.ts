import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InvestmentListComponent } from './investment-list.component';
import { InvestmentService } from '../../services/investment.service';
import { of } from 'rxjs';
import { Router } from '@angular/router';
import { Investment } from '../../models/investment.model';
import { BrCurrencyPipe } from '../../shared/pipes/br-currency.pipe';
import { vi } from 'vitest';

describe('InvestmentListComponent', () => {
  let component: InvestmentListComponent;
  let fixture: ComponentFixture<InvestmentListComponent>;
  let investmentServiceMock: any;
  let routerMock: any;

  const mockInvestments: Investment[] = [
    {
      id: '1',
      nome: 'Investimento 1',
      objetivo: 'Aposentadoria',
      saldoTotal: 1000,
      indicadorCarencia: false,
      acoes: []
    },
    {
      id: '2',
      nome: 'Investimento 2',
      objetivo: 'Carro Novo',
      saldoTotal: 5000,
      indicadorCarencia: true,
      acoes: []
    }
  ];

  beforeEach(async () => {
    investmentServiceMock = {
        getInvestments: vi.fn().mockReturnValue(of(mockInvestments)),
        setSelectedInvestment: vi.fn(),
        isAvailableForRescue: vi.fn().mockImplementation((inv: any) => !inv.indicadorCarencia)
    };

    routerMock = {
        navigate: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [InvestmentListComponent, BrCurrencyPipe],
      providers: [
        { provide: InvestmentService, useValue: investmentServiceMock },
        { provide: Router, useValue: routerMock }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(InvestmentListComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should display investments list', () => {
    component.investments$.subscribe(investments => {
      expect(investments.length).toBe(2);
      expect(investments[0].nome).toBe('Investimento 1');
    });
  });

  it('should correctly identify available investments', () => {
    expect(component.isAvailable(mockInvestments[0])).toBeTruthy();
    expect(component.isAvailable(mockInvestments[1])).toBeFalsy();
  });

  it('should navigate to rescue page when clicking available investment', () => {
    component.onInvestmentClick(mockInvestments[0]);
    expect(investmentServiceMock.setSelectedInvestment).toHaveBeenCalledWith(mockInvestments[0]);
    expect(routerMock.navigate).toHaveBeenCalledWith(['/rescue', '1']);
  });

  it('should NOT navigate when clicking unavailable investment', () => {
    component.onInvestmentClick(mockInvestments[1]);
    expect(investmentServiceMock.setSelectedInvestment).not.toHaveBeenCalled();
    expect(routerMock.navigate).not.toHaveBeenCalled();
  });

  it('should open view modal when onView is called', () => {
    const showSpy = vi.spyOn(component.viewModal, 'show');
    component.onView(mockInvestments[0]);
    expect(showSpy).toHaveBeenCalledWith(mockInvestments[0]);
  });

  it('should open delete modal when onDelete is called', () => {
    const showSpy = vi.spyOn(component.deleteModal, 'show');
    component.onDelete(mockInvestments[0]);
    expect(showSpy).toHaveBeenCalled();
    expect(component.selectedInvestmentForDelete).toBe(mockInvestments[0]);
  });
});
