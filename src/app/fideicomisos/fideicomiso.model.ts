import { BeneficiaryModel } from "../beneficiaries/beneficiary.model"
import { BusinessModel } from "../businesses/business.model"
import { ChequeModel } from "../cheques/cheque.model"
import { DepositModel } from "../deposits/deposit.model"
import { FinancierModel } from "../financiers/financier.model"
import { PartnershipModel } from "../partnerships/partnership.model"
import { TenderModel } from "../tenders/tender.model"
import { UserModel } from '../users/user.model'

export interface FideicomisoModel {
    id: number
    isPayed: boolean
    deliveryStatus: string
    noRenewStatus: string
    paymentStatus: string
    prima: number
    price: number
    policyNumber: string
    object: string
    diffDays: number
    guarantee: number
    startAt: string
    endAt: string
    businessId: string
    financierId: string
    business: BusinessModel
    financier: FinancierModel
    beneficiary: BeneficiaryModel
    partnership: PartnershipModel | null
    tender: TenderModel
    tenderId: string
    assignedUser: UserModel
    observation: string
    createdAt: any
    updatedAt: any
    //nodes: SuretyNodeModel[]
    cheques: ChequeModel[]
    deposits: DepositModel[]
}
