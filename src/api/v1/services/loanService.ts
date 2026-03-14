import { loanApplication, STATUS } from "../models/getModel";

// array of loan application
const loans: loanApplication[] = [
    {id: "1", applicant: "John Smith", amount: 50000, status: STATUS.pending, createdAt: new Date()},
    {id: "2", applicant: "Sarah Johnson", amount: 150000, status: STATUS.under_review, createdAt: new Date()},
    {id: "3", applicant: "Michael Chen", amount: 500000, status: STATUS.pending, createdAt: new Date()},
    {id: "4", applicant: "Emily Williams", amount: 1000000, status: STATUS.flagged, createdAt: new Date()},
];


/**
 * Create loan
 * @param loanApplicant - request name of the applicant interface defined in postModel.
 * @param amount - request amount interface defined in postModel.
 * returns loan information in api response format loanApplication.
 */
export const createNewLoan = async (loanApplicant: string, amount: number): Promise<loanApplication> =>{
    
    let nextId: number = loans.length + 1;

    // new loan application format
    const newLoan: loanApplication = {
        id: String(nextId),
        applicant: loanApplicant,
        amount: amount,
        status: STATUS.pending,
        createdAt: new Date()
    };

    // add the new loan item in the array
    loans.push(newLoan);

    return newLoan;
}

/**
 * Retrieve all loans
 * returns all loans in the array
 * with total number of events in the array
 */
export const getAllLoans = async (): Promise<loanApplication[]> =>{
    
    return loans;
}

/**
 * retrieve an loan by id
 * @param id: number - unique identifier of a loan 
 * returns a particular loan if the id is valid 
 * throws an error if id is invalid
 */
export const getLoanById = async (id: string): Promise<loanApplication | undefined> =>{

    // find the very first item that matches the id
    const loan = loans.find(l => l.id === id);

    // if loan is invalid, then throw an error
    if(!loan){
        throw new Error("Loan not found");
    };

    return loan;
}

/**
 * update an loan by id
 * @param id: number - unique identifier of a loan
 * @param status: STATUS - status of a loan  
 * update and return a particular loan if the id is valid 
 * throws an error if id is invalid
 */
export const updateLoan = async (id: string, status: STATUS): Promise<loanApplication> =>{
    
    // find the very first item that matches the id
    const loan = loans.find(l => l.id === id);

    // if loan is invalid, then throw an error
    if(!loan){
        throw new Error("Loan not found")
    };

    // assign new status
    loan.status = status;

    return loan;
}

/**
 * delete specific loan
 * @param id: number - unique identifier of an loan
 * Remove particular data with the id
 * throw an error when the id is invalid
 */
export const deleteLoan = async (id: string): Promise<void> =>{
    
    // find the index of the id
    const index = loans.findIndex(l => l.id === id);

    // if index is invalid, then throw an error
    if(index === -1){
        throw new Error("Loan not found")
    };

    loans.splice(index, 1);
}