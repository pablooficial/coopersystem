export interface RescueFormValue {
  stockId: string;
  valorResgate: number;
}

export interface RescueValidationError {
  stockName: string;
  message: string;
}

export interface RescueResult {
  success: boolean;
  errors?: RescueValidationError[];
  totalResgate?: number;
}
