import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { TenderModel } from './tender.model'
import { HttpService } from '../http.service'
import { TenderNodeModel } from './tender-node.model'
import { Params } from '@angular/router'

@Injectable({
    providedIn: 'root'
})
export class TendersService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    getTenderById(
        tenderId: any,
    ): Observable<TenderModel> {
        return this.httpService.get(`tenders/byId/${tenderId}`)
    }

    getCountTenders(params: Params): Observable<number> {
        return this.httpService.get(`tenders/countTenders`, params)
    }

    getCountDeletedTenders(params: Params): Observable<number> {
        return this.httpService.get(`tenders/countDeletedTenders`, params)
    }

    getTendersByPage(
        pageIndex: number,
        pageSize: number,
        params: Params
    ): Observable<TenderModel[]> {
        return this.httpService.get(`tenders/byPage/${pageIndex}/${pageSize}`, params)
    }

    getDeletedTendersByPage(
        pageIndex: number,
        pageSize: number,
        params: Params
    ): Observable<TenderModel[]> {
        return this.httpService.get(`tenders/deletedByPage/${pageIndex}/${pageSize}`, params)
    }

    getTendersByPageKey(
        pageIndex: number,
        pageSize: number,
        key: string
    ): Observable<TenderModel[]> {
        return this.httpService.get(`tenders/byPageKey/${pageIndex}/${pageSize}/${encodeURIComponent(key)}`)
    }

    getTenderNodes(
        fileType: string,
        insuranceId: any
    ): Observable<TenderNodeModel[]> {
        return this.httpService.get(`tenderNodes/byTender/${fileType}/${insuranceId}`)
    }

    create(
        tender: any,
        params: Params
    ): Observable<TenderModel> {
        return this.httpService.post('tenders', { tender }, params)
    }

    update(
        tender: any,
        tenderId: any
    ): Observable<void> {
        return this.httpService.put(`tenders/${tenderId}`, { tender })
    }

    delete(tenderId: any): Observable<void> {
        return this.httpService.delete(`tenders/${tenderId}`)
    }

    restore(tenderId: any) {
        return this.httpService.delete(`tenders/restore/${tenderId}`)
    }

    getFile(url: string) {
        return this.httpService.getFile(url)
    }

    uploadFile(formData: FormData, fileType: string, tenderId: any): Observable<any> {
        return this.httpService.postFile(`tenderNodes/upload/${fileType}/${tenderId}`, formData)
    }

    deleteFile(insuranceNodeId: any): Observable<string> {
        return this.httpService.delete(`tenderNodes/${insuranceNodeId}`)
    }

}
