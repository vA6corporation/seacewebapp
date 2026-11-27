import { BusinessModel } from '../businesses/business.model'
import { PartnershipItemModel } from './partnership-item.model'

export interface PartnershipModel {
    id: number
    document: string
    name: string
    email: string
    address: string
    constitutedAt: string
    phone: string
    annexed: string
    representativeNationality: string
    representativeName: string
    representativeDocument: string
    representativeDocumentType: string
    business: BusinessModel | null
    partnershipItems: PartnershipItemModel[]
    businessId: number
    createdAt: any
    updatedAt: any
    userId: number
}
