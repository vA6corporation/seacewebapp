import { ActiveModuleModel } from "../auth/active-module.model"

export class UserModel {
    id: number = 0
    name: string = ''
    firstName: string = ''
    email: string = ''
    password: string = ''
    isAdmin: boolean = false
    isSeace: boolean = false
    isFollowup: boolean = false
    isNotification: boolean = false
    isBusiness: boolean = false
    isInsurance: boolean = false
    isIso: boolean = false
    isReport: boolean = false
    isUser: boolean = false
}
