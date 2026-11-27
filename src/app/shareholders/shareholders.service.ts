import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { HttpService } from '../http.service'
import { IncomeModel } from './income.model'
import { ShareholderModel } from './shareholder.model'

@Injectable({
    providedIn: 'root'
})
export class ShareholdersService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    getShareholdersById(shareholderId: number): Observable<ShareholderModel> {
        return this.httpService.get(`shareholders/byId/${shareholderId}`)
    }

    getShareholdersByKey(key: string): Observable<ShareholderModel[]> {
        return this.httpService.get(`shareholders/byKey/${key}`)
    }

    getCountShareholders(): Observable<number> {
        return this.httpService.get('shareholders/countShareholders')
    }

    getCountDeletedShareholders(): Observable<number> {
        return this.httpService.get('shareholders/countDeletedShareholders')
    }

    getShareholdersByPage(pageIndex: number, pageSize: number): Observable<ShareholderModel[]> {
        return this.httpService.get(`shareholders/byPage/${pageIndex}/${pageSize}`)
    }

    getDeletedShareholdersByPage(pageIndex: number, pageSize: number): Observable<ShareholderModel[]> {
        return this.httpService.get(`shareholders/deletedByPage/${pageIndex}/${pageSize}`)
    }

    create(shareholder: any): Observable<ShareholderModel> {
        return this.httpService.post('shareholders', { shareholder })
    }

    update(
        shareholder: any,
        shareholderImmovables: any[],
        shareholderMovables: any[],
        shareholderIncomes: any[],
        shareholderId: number
    ) {
        return this.httpService.put(`shareholders/${shareholderId}`, {
          shareholder,
          shareholderImmovables,
          shareholderMovables,
          shareholderIncomes,
        })
    }

    delete(shareholderId: any) {
        return this.httpService.delete(`shareholders/${shareholderId}`)
    }

    restore(shareholderId: any) {
        return this.httpService.delete(`shareholders/restore/${shareholderId}`)
    }

}
