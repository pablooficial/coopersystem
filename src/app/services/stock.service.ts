import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ApiService } from '../core/services/api.service';
import { Stock, StockWithBalance } from '../models/investment.model';
import { RescueFormValue } from '../models/rescue.model';

@Injectable({
  providedIn: 'root'
})
export class StockService {
  
  constructor(private apiService: ApiService) {}

  getStocksByInvestment(investmentId: string): Observable<Stock[]> {
    const url = this.apiService.getApiUrl('stocks');
    return this.apiService.get<any[]>(url).pipe(
      map(stocks => stocks
        .filter(stock => stock.leadId === investmentId)
        .map(stock => ({
          id: stock.id,
          nome: stock.name,
          percentual: stock.percentual,
          investmentId: stock.leadId
        }))
      )
    );
  }

  getAllStocks(): Observable<Stock[]> {
    const url = this.apiService.getApiUrl('stocks');
    return this.apiService.get<Stock[]>(url);
  }

  calculateTotalRescue(rescueValues: RescueFormValue[]): number {
    return rescueValues.reduce((total, item) => {
      return total + (item.valorResgate || 0);
    }, 0);
  }

  enrichStocksWithBalance(stocks: Stock[], totalBalance: number): StockWithBalance[] {
    return stocks.map(stock => ({
      ...stock,
      saldoAcumulado: (totalBalance * stock.percentual) / 100,
      valorResgate: 0,
      erro: undefined
    }));
  }
}
