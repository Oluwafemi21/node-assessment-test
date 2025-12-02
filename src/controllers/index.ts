import { Request, Response } from "express";
import { splitInstruction } from "../helpers/splitter";
import { validateAccountID, validateInstruction } from "../helpers/validation";

export const homeController = (req: Request, res: Response) => {
    return res.status(200).json({ message: "Hello from controller!" });
};

export const accountController = (req: Request, res: Response) => {
    const { accounts, instruction } = req.body;

    const data = splitInstruction(instruction);

    const accountValidation = validateAccountID(accounts);
    if (accountValidation !== true) {
        return res.status(400).json(accountValidation);
    }

    const formattedData = validateInstruction(data, accounts);
    if (formattedData?.status === "failed") {
        return res.status(400).json(formattedData);
    }

    return res.status(200).json({ formattedData });
};
