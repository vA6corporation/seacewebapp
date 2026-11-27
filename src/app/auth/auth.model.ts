import { UserModel } from "../users/user.model"
import { GroupModel } from "../groups/group.model"

export interface AuthModel {
    user: UserModel
    group: GroupModel
}
