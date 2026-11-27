import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { HttpService } from '../http.service'
import { GroupModel } from '../groups/group.model'

@Injectable({
    providedIn: 'root'
})
export class GroupsService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    getGroupById(groupId: any): Observable<GroupModel> {
        return this.httpService.get(`groups/byId/${groupId}`)
    }

}
