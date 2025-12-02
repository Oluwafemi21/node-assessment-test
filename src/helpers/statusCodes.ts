export const getStatusCode = (code: string, messageContext?: string) => {
    let codes = {
        AM01: {
            reason: "Amount must be a positive integer.",
            status: "failed",
        },
        CU01: {
            reason: "Account currency mismatch.",
            status: "failed",
        },
        CU02: {
            reason: "Unsupported currency.",
            status: "failed",
        },
        AC01: {
            reason: "Insufficient funds in debit account.",
            status: "failed",
        },
        AC02: {
            reason: "Debit and credit accounts cannot be the same.",
            status: "failed",
        },
        AC03: {
            reason: "Account not found.",
            status: "failed",
        },
        AC04: {
            reason: "Invalid account ID format.",
            status: "failed",
        },
        DT01: {
            reason: "Invalid date format.",
            status: "failed",
        },
        SY01: {
            reason: "Missing required keyword.",
            status: "failed",
        },
        SY02: {
            reason: "Invalid keyword order.",
            status: "failed",
        },
        SY03: {
            reason: "Malformed instruction.",
            status: "failed",
        },
        AP00: {
            reason: "Transaction executed successfully.",
            status: "successful",
        },
        AP02: {
            reason: "Transaction scheduled for future execution.",
            status: "pending",
        },
    };

    let statusObject = codes[code as keyof typeof codes];

    return {
        status_code: code,
        status_reason: `${statusObject.reason} ${messageContext ?? ""}`.trim(),
        status: statusObject.status,
    };
};
