import { SuretyModel } from "../sureties/surety.model"

export interface ChequeModel {
    id: number
    price: number
    observation: string
    paymentType: string
    paymentAt: string
    extensionAt: string | null
    deletedAt: string | null
    currencyCode: string
    isPaid: boolean
    suretyId: number
    surety: SuretyModel
    businessId: number
}
