import { getStatusCode } from "./statusCodes";
import { Account, Status } from "types";

/**
 * Validate Instruction to fit this model
 * DEBIT [amount] [currency] FROM ACCOUNT [account_id] FOR CREDIT TO ACCOUNT [account_id] [ON [date]]
 */

export const validateAccountID = (accounts: Account[]) => {
    const validKeys = {
        letters: "abcdefghijklmnopqrstuvwxyz",
        numbers: "1234567890",
        symbols: "@-.",
    };

    for (let i = 0; i < accounts.length; i++) {
        const accountID = accounts[i].id.split("");
        const isValid = accountID.every((entry) => {
            const v = validKeys.letters + validKeys.numbers + validKeys.symbols;
            return v.includes(entry);
        });

        if (!isValid) {
            return getStatusCode("AC04");
        }
    }
    return true;
};

/**
 * This function validates the Date value when the ON keyword is present
 * @param date
 * @returns A valid date of sample YYYY-MM-DD
 */

export const validCurrency = (currency: string) => {
    const supportedCurrencies = ["NGN", "USD", "GBP", "GHS"];
    return supportedCurrencies.includes(currency.toUpperCase());
};

export const validateDate = (date: string | Date) => {
    let validDate = date;
    if (!date) validDate = new Date();
    if (new Date(validDate).toUTCString() !== "Invalid Date") {
        return validDate;
    } else return false;
};

export const validateTransactionModel = (
    transactionType: string,
    source: string,
    identifier: string,
    recipient: string,
    receiving_transaction_type: string,
    location: string,
    identifier2: string
) => {
    if (transactionType === "debit") {
        if (
            source !== "from" ||
            recipient !== "for" ||
            receiving_transaction_type !== "credit" ||
            (identifier && identifier2) !== "account" ||
            location !== "to"
        ) {
            return getStatusCode("SY02");
        }
    } else if (transactionType === "credit") {
        if (
            source !== "to" ||
            recipient !== "for" ||
            receiving_transaction_type !== "debit" ||
            (identifier && identifier2) !== "account" ||
            location !== "from"
        ) {
            return getStatusCode("SY02");
        }
    } else {
        return getStatusCode("SY01");
    }
};

export const validateInstruction = (
    instruction: string[],
    accounts: Account[]
) => {
    let validationCodes = [];
    let validationStatus: Status;
    let accountData: Account[] = accounts;
    const [
        transactionType,
        amount,
        currency,
        source,
        identifier,
        source_account_id,
        recipient,
        receiving_transaction_type,
        location,
        identifier2,
        location_account_id,
        withDate,
        date,
    ] = [...instruction];

    // Validate the data
    if (transactionType) {
        // handle the validation here
        const isValidKeywordOrder = validateTransactionModel(
            transactionType.toLowerCase(),
            source.toLowerCase(),
            identifier.toLowerCase(),
            recipient.toLowerCase(),
            receiving_transaction_type.toLowerCase(),
            location.toLowerCase(),
            identifier2.toLowerCase()
        );
        if (isValidKeywordOrder?.status === "failed") {
            validationCodes.push(isValidKeywordOrder.status_code);
        }
    }

    if (amount && !Number.isInteger(Number(amount))) {
        validationCodes.push("AM01");
    }

    if (currency && !validCurrency(currency)) {
        validationCodes.push("CU02");
    }

    // map the balance_before property before any account operations
    accountData = accountData.map((account) => {
        return {
            id: account.id,
            balance: account.balance,
            balance_before: account.balance,
            currency: account.currency.toUpperCase(),
        };
    });

    const sourceAccount = accountData.find(
        (account) => account.id === source_account_id
    );
    const locationAccount = accountData.find(
        (account) => account.id === location_account_id
    );

    if (source_account_id === location_account_id) {
        validationCodes.push("AC02");
    } else if (!sourceAccount || !locationAccount) {
        accountData = [];
        validationCodes.push("AC03");
    }

    if (sourceAccount && locationAccount) {
        if (
            sourceAccount.currency.toLowerCase() !==
            locationAccount.currency.toLowerCase()
        ) {
            validationCodes.push("CU01");
        } else {
            if (sourceAccount.balance < Number(amount)) {
                validationCodes.push("AC01");
            }
        }
    }

    if (withDate) {
        // if the ON keyword is present validate the date
        if (date && validateDate(date)) {
            if (new Date(date).toUTCString() <= new Date().toUTCString()) {
                validationCodes.push("AP00");
            } else {
                validationCodes.push("AP02");
            }
        } else {
            validationCodes.push("DT01");
        }
    }

    if (validationCodes.length > 0) {
        const code = validationCodes[0];
        if (code === "CU02") {
            validationStatus = getStatusCode(
                code,
                "Only NGN, USD, GBP, and GHS are supported"
            );
        } else {
            validationStatus = getStatusCode(code);
        }
    }

    // deduct from account
    if (validationStatus.status === "successful") {
        console.log(validationCodes);
        if (transactionType.toLowerCase() === "debit") {
            sourceAccount.balance -= Number(amount);
            locationAccount.balance += Number(amount);
        } else {
            sourceAccount.balance += Number(amount);
            locationAccount.balance -= Number(amount);
        }
    }

    // clear errors
    validationCodes = [];

    return {
        transactionType: transactionType ? transactionType.toUpperCase() : null,
        amount: Number(amount),
        currency: currency ? currency.toUpperCase() : null,
        debit_account: source_account_id,
        credit_account: location_account_id,
        execute_by: withDate && date ? date : null,
        ...validationStatus,
        accounts: accountData,
    };
};
