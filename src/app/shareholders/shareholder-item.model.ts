import { ShareholderModel } from './shareholder.model'

export interface ShareholderItemModel {
    businessId?: number
    shareholderId: number
    shareholder: ShareholderModel
}
