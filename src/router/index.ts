import { Router } from "express";
import { accountController, homeController } from "../controllers";

const router = Router();

export default (): Router => {
    router.post("/", homeController);
    router.post("/payment-instructions", accountController);
    return router;
};
