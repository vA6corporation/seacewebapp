import { BeneficiaryModel } from '../beneficiaries/beneficiary.model'
import { BusinessModel } from '../businesses/business.model'
import { PartnershipModel } from '../partnerships/partnership.model'
import { GuaranteeModel } from './guarantee.model'

export interface TemplateModel {
    id: number
    objectDescription: string
    baseBudget: number
    startAt: string
    businessId: number
    templatePartnershipId: number
    startDate: string
    business: BusinessModel
    guaranties: GuaranteeModel[]
    partnership: PartnershipModel | null
    beneficiary: BeneficiaryModel
    tenderNumber: string
}
