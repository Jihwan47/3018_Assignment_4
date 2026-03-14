import express, { Router } from "express";
import isAuthorized from "../middleware/authorize";
import * as loanController from "../controllers/loanController";
import authenticate from "../middleware/authenticate";

//officer or user - allowed to retrieve loans, no post
//manager - allowed to retrieve and post create loan and update but can't delete
//admin - allowed to retrieve, post, update and delete loans

const router: Router = express.Router();

// create POST - validate authentication and authoriazion if the role is either admin or manager
router.post("/loans", authenticate, isAuthorized({ hasRole: ["admin", "manager"]}), loanController.createLoan);

// getAll GET - validate authentication and authoriazion if the role is either admin or manager
router.get("/loans", authenticate, isAuthorized({ hasRole: ["admin", "manager", "user"]}), loanController.getAllLoans)

// getById GET - validate authentication and authoriazion if the role is either admin or manager
router.get("/loans/:id", authenticate, isAuthorized({ hasRole: ["admin", "manager", "user"]}), loanController.getloanById)

// update PUT - validate authentication and authoriazion if the role is either admin or manager
router.put("/loans/:id", authenticate, isAuthorized({ hasRole: ["admin", "manager"]}), loanController.updateLoan)

// delete DELETE - validate authentication and authoriazion if the role is either admin or manager
router.delete("/loans/:id", authenticate, isAuthorized({ hasRole: ["admin"]}), loanController.deleteLoan)

// export router
export default router;

