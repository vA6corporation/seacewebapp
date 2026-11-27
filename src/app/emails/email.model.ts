import { SuretyModel } from '../sureties/surety.model'

export interface EmailModel {
    id: number
    to: string
    surety: SuretyModel
}
