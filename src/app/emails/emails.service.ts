import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { HttpService } from '../http.service'

@Injectable({
    providedIn: 'root'
})
export class EmailsService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    getCountEmails(): Observable<number> {
       return this.httpService.get('emails/countEmails')
    }

    getEmailsByPage(
        pageIndex: number,
        pageSize: number,
    ): Observable<any[]> {
        return this.httpService.get(`emails/byPage/${pageIndex}/${pageSize}`)
    }

}
