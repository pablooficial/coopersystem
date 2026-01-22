import { Routes } from '@angular/router';
import { rescueGuard } from './core/guards/rescue.guard';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'investments',
    pathMatch: 'full'
  },
  {
    path: 'investments',
    loadComponent: () => 
      import('./features/investments/investment-list.component').then(m => m.InvestmentListComponent)
  },
  {
    path: 'rescue/:id',
    loadComponent: () => 
      import('./features/rescue/rescue.component').then(m => m.RescueComponent),
    canActivate: [rescueGuard]
  },
  {
    path: '**',
    redirectTo: 'investments'
  }
];
