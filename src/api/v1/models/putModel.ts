import { STATUS } from "../models/getModel"

/**
 * Represents request format of update application
 * @param status - status of an application
 */
export interface updateApplication{
    status: STATUS
}
