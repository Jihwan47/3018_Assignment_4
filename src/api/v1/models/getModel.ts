/**
 * Represents enumeration of Status of a loan
 * under review, pending and flagged
 */
export enum STATUS{
    under_review = "under_review",
    pending = "pending",
    flagged = "flagged"
}


/**
 * Represents a loan application
 * key - Authorization needed for header
 * @param id - unique identifier of a application
 * @param applicant - name of the application
 * @param amount - amount of the loan
 * @param status - status of the application
 * @param createdAt - date when the application was created
 */
export interface loanApplication{
    id: string,
    applicant: string,
    amount: number,
    status: STATUS,
    createdAt: Date
}
