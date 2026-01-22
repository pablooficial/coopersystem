import { inject } from '@angular/core';
import { Router, CanActivateFn, ActivatedRouteSnapshot } from '@angular/router';
import { InvestmentService } from '../../services/investment.service';
import { map } from 'rxjs/operators';

export const rescueGuard: CanActivateFn = (route: ActivatedRouteSnapshot) => {
  const router = inject(Router);
  const investmentService = inject(InvestmentService);
  
  const investmentId = route.paramMap.get('id');
  
  if (!investmentId) {
    router.navigate(['/investments']);
    return false;
  }

  return investmentService.getInvestmentById(investmentId).pipe(
    map(investment => {
      if (!investment) {
        router.navigate(['/investments']);
        return false;
      }

      if (!investmentService.isAvailableForRescue(investment)) {
        router.navigate(['/investments']);
        return false;
      }

      investmentService.setSelectedInvestment(investment);
      return true;
    })
  );
};
