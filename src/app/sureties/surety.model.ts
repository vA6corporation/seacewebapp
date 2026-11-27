import { BeneficiaryModel } from '../beneficiaries/beneficiary.model'
import { BusinessModel } from '../businesses/business.model'
import { ChequeModel } from '../cheques/cheque.model'
import { DepositModel } from '../deposits/deposit.model'
import { FinancierModel } from '../financiers/financier.model'
import { PartnershipModel } from '../partnerships/partnership.model'
import { TenderModel } from '../tenders/tender.model'
import { SuretyNodeModel } from './surety-node.model'
import { SuretyPreStatus } from './surety-pre-status.enum'
import { SuretyStatus } from './surety-status.enum'
import { SuretyType } from './surety-type.enum'
import { UserModel } from '../users/user.model'

export interface SuretyModel {
    id: number
    isPayed: boolean
    suretyStatus: SuretyStatus
    suretyPreStatus: SuretyPreStatus
    deliveryStatus: string
    noRenewStatus: string
    suretyStatusLabel: string
    paymentStatus: string
    prima: number
    price: number
    commission: number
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
    suretyType: SuretyType
    suretyTypeLabel: string
    observation: string
    createdAt: any
    updatedAt: any
    nodes: SuretyNodeModel[]
    cheques: ChequeModel[]
    deposits: DepositModel[]
}
