import { NextFunction, Request, Response } from "express";
import { successResponse, errorResponse } from "../models/responseModel";
import * as loanService from "../services/loanService";

/**
 * GET /api/v1/loans
 * Retrieve all loans
 * validate required fields
 */
export const getAllLoans = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // pause until getAllLoans finishes
        const loan = await loanService.getAllLoans();
        
        // if loan data is there, use length
        // if not, then return 0
        const count: number = loan.length ?? 0;

        res.status(200).json(successResponse(loan, "Succesfully retreived", count));
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * GET /api/v1/loans/:id
 * Retrieve loan by id
 * validate required fields
 */
export const getloanById = async (req: Request, res: Response, next: NextFunction) => {
    try {
        // extract Id in string format
        const id: string = String(req.params.id);
        
        // pause until getLoanById finishes
        const loan = await loanService.getLoanById(id);

        res.status(200).json(successResponse(loan, "Succesfully retreived"));
    } catch (error: unknown) {
        res.status(404).json(errorResponse("Loan application not found", "LOAN_NOT_FOUND"));
    }
};

/**
 * POST /api/v1/loans
 * Create loan
 * validate required fields
 */
export const createLoan = async (req: Request, res: Response, next: NextFunction) => {
    try { 

        // pause until createNewLoan finishes
        const loan = await loanService.createNewLoan(req.body.applicant, req.body.amount);

        res.status(200).json(successResponse(loan, "Succesfully created"));
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * PUT /api/v1/loans/:id
 * update Loan
 * validate required fields
 */
export const updateLoan = async (req: Request, res: Response, next: NextFunction) => {
    try {     

        // pause until updateLoan finishes
        const loan = await loanService.updateLoan(req.body.id, req.body.status);

        res.status(200).json(successResponse(loan, "Succesfully updated"));
    } catch (error: unknown) {
        next(error);
    }
};

/**
 * DELETE /api/v1/loans/:id
 * DELETE Loan
 * validate required fields
 */
export const deleteLoan = async (req: Request, res: Response, next: NextFunction) => {
    try {     
        // extract id in string format
        const id: string = String(req.params.id);

        // pause until deleteLoan finishes
        const loan = await loanService.deleteLoan(id);

        res.status(200).json(successResponse(loan, "Succesfully deleted"));
    } catch (error: unknown) {
        next(errorResponse("Loan application not found", "LOAN_NOT_FOUND"));
    }
};