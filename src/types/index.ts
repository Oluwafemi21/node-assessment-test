export interface Account {
    id: string;
    balance: number;
    currency: string;
    balance_before?: number;
}

export interface ResponseBody {
    type: string | null;
    amount: number | null;
    currency: string | null;
    debit_account: string | null;
    credit_account: string | null;
    execute_by: string | null;
    status: string;
    status_reason: string;
    status_code: string;
    accounts: Account[];
}

export interface Status {
    status_code: string;
    status_reason: string;
    status: string;
}
