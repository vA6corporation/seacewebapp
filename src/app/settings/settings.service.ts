import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { HttpService } from '../http.service'
import { GroupModel } from '../groups/group.model'

@Injectable({
    providedIn: 'root'
})
export class SettingsService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    getGroupById(groupId: number): Observable<GroupModel> {
        return this.httpService.get(`groups/byId/${groupId}`)
    }

    update(group: any, groupId: number): Observable<void> {
        return this.httpService.put(`groups/${groupId}`, { group })
    }

}
