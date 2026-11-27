import { UserModel } from '../users/user.model'
import { SeaceModel } from '../seaces/seace.model'

export interface FollowupModel {
    id: number
    name: string
    phone: string
    email: string
    observation: string
    deletedAt: string | null
    assignedUser: UserModel | null
    colorCode: string
    colorName: string
    seace: SeaceModel
    createdAt: string
    updatedAt: string
}
