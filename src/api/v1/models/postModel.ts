/**
 * Represents request format of signIn id interface
 * @param email - name of an event
 * @param date - date of an event
 */
export interface signIn{
    email: string,
    password: string
}

/**
 * Represents response format of id interface
 * @param idToken - Tokenized Id
 * @param email - name of an event
 * @param localId - local id of the token
 * @param expiresIn - time when the token expires in
 * @param refreshToken - refresh token
 */
export interface tokenizedId{
    idToken: string,
    email: string,
    localId: string,
    expiresIn: string,
    refreshToken: string
}

/**
 * Represents request format of a loan application
 * @param applicant - applicant of the application
 * @param amount - date of an event
 */
export interface createLoan{
    applicant: string,
    amount: number
}
