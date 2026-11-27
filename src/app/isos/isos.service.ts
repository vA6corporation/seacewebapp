import { Injectable } from '@angular/core'
import { HttpService } from '../http.service'
import { IsoModel } from './iso.model'
import { IsoNodeModel } from './iso-node.model'
import { Observable } from 'rxjs'
import { Params } from '@angular/router'

@Injectable({
    providedIn: 'root'
})
export class IsosService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    getIsoById(isoId: any): Observable<IsoModel> {
        return this.httpService.get(`isos/byId/${isoId}`)
    }

    getIsosByPage(
        pageIndex: number,
        pageSize: number,
        params: Params
    ): Observable<IsoModel[]> {
        return this.httpService.get(`isos/byPage/${pageIndex}/${pageSize}`, params)
    }

    getCountIsos(
        params: Params
    ): Observable<number> {
        return this.httpService.get('isos/countIsos', params)
    }

    getIsosByKey(
        key: string,
    ): Observable<IsoModel[]> {
        return this.httpService.get(`isos/byKey/${key}`)
    }

    getIsoNodes(
        fileType: string,
        isoId: any
    ): Observable<IsoNodeModel[]> {
        return this.httpService.get(`isoNodes/byIso/${fileType}/${isoId}`)
    }

    getFile(url: string) {
        return this.httpService.getFile(url)
    }

    uploadFile(url: any, file: any): Observable<any> {
        return this.httpService.postProgressFileWithUrl(url, file)
    }

    deleteFile(isoNodeId: any): Observable<string> {
        return this.httpService.delete(`isoNodes/${isoNodeId}`)
    }

    createSignedUrl(isoNode: any, isoId: any): Observable<any> {
        return this.httpService.post(`isoNodes/signedUrl/${isoId}`, { isoNode })
    }

    create(iso: any): Observable<IsoModel> {
        return this.httpService.post('isos', { iso })
    }

    update(iso: any, isoId: any): Observable<void> {
        return this.httpService.put(`isos/${isoId}`, { iso })
    }

}
