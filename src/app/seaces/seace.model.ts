import { FollowupModel } from '../followups/followup.model'

export interface SeaceModel {
    id: number
    idProcess: string
    publishedAt: string
    convener: string
    goodProAt: string
    adjudicatedAt: string | null
    objectDescription: string
    objectContract: string
    nomenclature: string
    referenceValue: number | null
    state: string
    department: string
    isOfferAtag: string
    isBaseAtag: string
    followup: FollowupModel | null
    winners: string[]
    year: string
    createdAt: string
    updatedAt: string
}
