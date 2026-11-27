import { ExperienceModel } from '../experiences/experience.model'
import { ShareholderItemModel } from '../shareholders/shareholder-item.model'
import { UserModel } from '../users/user.model'
import { ImmovableModel } from '../immovables/immovable.model'
import { MovableModel } from '../movables/movable.model'

export interface BusinessModel {
    id: number
    document: string
    name: string
    email: string
    phone: string
    observation: string
    representativeName: string
    representativeAddressResidence: string
    departmentOrigin: string
    departmentResidence: string
    provinceOrigin: string
    provinceResidence: string
    districtOrigin: string
    districtResidence: string

    assignedUser: UserModel | null
    shareholderItems: ShareholderItemModel[]
    experiences: ExperienceModel[]
    immovables: ImmovableModel[]
    movables: MovableModel[]
}
