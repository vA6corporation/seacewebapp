import { BeneficiaryModel } from '../beneficiaries/beneficiary.model'
import { BusinessModel } from '../businesses/business.model'
import { UserModel } from '../users/user.model'
import { PartnershipModel } from '../partnerships/partnership.model'
import { TenderNodeModel } from './tender-node.model'
import { SuretyModel } from '../sureties/surety.model'

export interface TenderModel {
    id: number
    nomenclature: string
    code: string
    awardedAmount: number
    objectDescription: string
    partnershipId: string
    assignedUser: UserModel
    business: BusinessModel
    partnership: PartnershipModel
    beneficiary: BeneficiaryModel
    sureties: SuretyModel[]
    nodes: TenderNodeModel[]
}
