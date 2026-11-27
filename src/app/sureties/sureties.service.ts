import { Injectable } from '@angular/core'
import { HttpService } from '../http.service'
import { BehaviorSubject, Observable } from 'rxjs'
import { SuretyModel } from './surety.model'
import { Params } from '@angular/router'
import { SuretyNodeModel } from './surety-node.model'

@Injectable({
    providedIn: 'root'
})
export class SuretiesService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    private countRenovationSureties$ = new BehaviorSubject<number>(0)

    setCountRenovationSureties(count: number) {
        this.countRenovationSureties$.next(count)
    }

    handleCountRenovationSureties() {
        return this.countRenovationSureties$.asObservable()
    }

    getSuretiesByKey(key: string): Observable<SuretyModel[]> {
        return this.httpService.get(`sureties/byKey/${key}`)
    }

    getCountSureties(params: Params): Observable<number> {
        return this.httpService.get('sureties/countSureties', params)
    }

    getCountDeletedSureties(params: Params): Observable<number> {
        return this.httpService.get('sureties/countDeletedSureties', params)
    }

    getCountRenovationSureties(params: Params): Observable<number> {
        return this.httpService.get('sureties/countRenovationSureties', params)
    }

    getSuretiesByPage(
        pageIndex: number,
        pageSize: number,
        params: Params
    ): Observable<SuretyModel[]> {
        return this.httpService.get(`sureties/byPage/${pageIndex}/${pageSize}`, params)
    }

    getDeletedSuretiesByPage(
        pageIndex: number,
        pageSize: number,
        params: Params
    ): Observable<SuretyModel[]> {
        return this.httpService.get(`sureties/deletedByPage/${pageIndex}/${pageSize}`, params)
    }

    getRenovationSuretiesByPage(
      pageIndex: number,
      pageSize: number,
      params: Params
    ): Observable<SuretyModel[]> {
        return this.httpService.get(`sureties/renovationSuretiesByPage/${pageIndex}/${pageSize}`, params)
    }

    getSuretiesByTender(tenderId: any): Observable<SuretyModel[]> {
        return this.httpService.get(`sureties/byTender/${tenderId}`)
    }

    getSuretyById(suretyId: any): Observable<SuretyModel> {
        return this.httpService.get(`sureties/byId/${suretyId}`)
    }

    getSummarySureties(
        params: Params
    ): Observable<any> {
        return this.httpService.get('sureties/summarySureties', params)
    }

    getCollectionSureties(
        params: Params
    ): Observable<any> {
        return this.httpService.get('sureties/collectionSureties', params)
    }

    getSuretyNodes(
        fileType: string,
        suretyId: any
    ): Observable<SuretyNodeModel[]> {
        return this.httpService.get(`suretyNodes/bySurety/${fileType}/${suretyId}`)
    }

    getFile(url: string) {
        return this.httpService.getFile(url)
    }

    uploadFile(url: any, file: any): Observable<any> {
        return this.httpService.postProgressFileWithUrl(url, file)
    }

    deleteFile(suretyNodeId: any): Observable<string> {
        return this.httpService.delete(`suretyNodes/${suretyNodeId}`)
    }

    createSignedUrl(suretyNode: any, suretyId: any): Observable<any> {
        return this.httpService.post(`suretyNodes/signedUrl/${suretyId}`, { suretyNode })
    }

    create(
        surety: any,
        cheques: any[],
        deposits: any[],
    ): Observable<SuretyModel> {
        return this.httpService.post('sureties', { surety, cheques, deposits })
    }

    update(
        surety: any,
        suretyId: any
    ): Observable<SuretyModel> {
        return this.httpService.put(`sureties/${suretyId}`, { surety })
    }

    delete(suretyId: any): Observable<void> {
        return this.httpService.delete(`sureties/${suretyId}`)
    }

    restore(suretyId: any): Observable<void> {
        return this.httpService.delete(`sureties/restore/${suretyId}`)
    }

}
