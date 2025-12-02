import express, { Request, Response } from "express";
import router from "./router";
import "express-async-errors";

declare global {
    namespace Express {
        interface Request {}
    }
    namespace NodeJS {
        interface ProcessEnv {
            [key: string]: any;
        }
    }
}

const app = express();

app.use(express.json());

const PORT = process.env.PORT || 3000;

app.use("/", router());

app.listen(PORT, () => {
    console.log(`Running application on http://localhost:${PORT}`);
});
