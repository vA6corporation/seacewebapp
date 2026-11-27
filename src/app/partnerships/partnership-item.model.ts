import { BusinessModel } from "../businesses/business.model";

export interface PartnershipItemModel {
  id: number
  percent: number
  businessId: number
  business: BusinessModel
}
