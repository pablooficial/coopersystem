import { Injectable } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../core/services/api.service';
import { Investment } from '../models/investment.model';

@Injectable({
  providedIn: 'root'
})
export class InvestmentService {
  private selectedInvestmentSubject = new BehaviorSubject<Investment | null>(null);
  public selectedInvestment$ = this.selectedInvestmentSubject.asObservable();

  constructor(private apiService: ApiService) {}

  getInvestments(): Observable<Investment[]> {
    const url = this.apiService.getApiUrl('investments');
    return this.apiService.get<Investment[]>(url);
  }

  getInvestmentById(id: string): Observable<Investment | undefined> {
    return this.getInvestments().pipe(
      map(investments => investments.find(inv => inv.id === id))
    );
  }

  setSelectedInvestment(investment: Investment | null): void {
    this.selectedInvestmentSubject.next(investment);
  }

  getSelectedInvestment(): Investment | null {
    return this.selectedInvestmentSubject.value;
  }

  calculateAccumulatedBalance(totalBalance: number, percentage: number): number {
    return (totalBalance * percentage) / 100;
  }

  isAvailableForRescue(investment: Investment): boolean {
    return !investment.indicadorCarencia;
  }
}
