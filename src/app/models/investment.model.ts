export interface Investment {
  id: string;
  nome: string;
  objetivo: string;
  saldoTotal: number;
  indicadorCarencia: boolean;
  acoes?: Stock[];
}

export interface Stock {
  id: string;
  nome: string;
  percentual: number;
  investmentId?: string;
}

export interface StockWithBalance extends Stock {
  saldoAcumulado: number;
  valorResgate?: number;
  erro?: string;
}
