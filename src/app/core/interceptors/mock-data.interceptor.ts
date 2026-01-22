import { HttpEvent, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, of } from 'rxjs';

@Injectable()
export class MockDataInterceptor implements HttpInterceptor {
  
  private mockStocks = [
    { id: '1', name: 'BANCO DO BRASIL (BBAS3)', percentual: 8.8023, leadId: '1' },
    { id: '2', name: 'VALE (VALE3)', percentual: 62.1139, leadId: '1' },
    { id: '3', name: 'PETROBRAS (PETR4)', percentual: 43.8781, leadId: '1' },
    { id: '4', name: 'ITUB4', percentual: 100, leadId: '2' },
    { id: '5', name: 'BBDC4', percentual: 50, leadId: '3' },
    { id: '6', name: 'ABEV3', percentual: 30, leadId: '3' },
    { id: '7', name: 'WEGE3', percentual: 20, leadId: '3' },
  ];

  intercept(req: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    if (req.url.includes('mockapi.io/v1/leads/acoes')) {
      return of(new HttpResponse({ 
        status: 200, 
        body: this.mockStocks 
      }));
    }

    return next.handle(req);
  }
}
