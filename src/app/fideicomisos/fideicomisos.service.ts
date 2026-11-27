import { Injectable } from '@angular/core'
import { HttpService } from '../http.service'
import { BehaviorSubject, Observable } from 'rxjs'
import { FideicomisoModel } from './fideicomiso.model'
import { Params } from '@angular/router'
import { FideicomisoNodeModel } from './fideicomiso-node.model'

@Injectable({
  providedIn: 'root'
})
export class FideicomisosService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    getFideicomisosByKey(key: string): Observable<FideicomisoModel[]> {
        return this.httpService.get(`fideicomisos/byKey/${key}`)
    }

    getCountFideicomisos(params: Params): Observable<number> {
        return this.httpService.get('fideicomisos/countFideicomisos', params)
    }

    getFideicomisosByPage(
        pageIndex: number,
        pageSize: number,
        params: Params
    ): Observable<FideicomisoModel[]> {
        return this.httpService.get(`fideicomisos/byPage/${pageIndex}/${pageSize}`, params)
    }

    getFideicomisosByTender(tenderId: any): Observable<FideicomisoModel[]> {
        return this.httpService.get(`fideicomisos/byTender/${tenderId}`)
    }

    getFideicomisoById(fideicomisoId: any): Observable<FideicomisoModel> {
        return this.httpService.get(`fideicomisos/byId/${fideicomisoId}`)
    }

    getFideicomisoNodes(
        fileType: string,
        fideicomisoId: any
    ): Observable<FideicomisoNodeModel[]> {
        return this.httpService.get(`fideicomisoNodes/byFideicomiso/${fileType}/${fideicomisoId}`)
    }

    getFile(url: string) {
        return this.httpService.getFile(url)
    }

    uploadFile(url: any, file: any): Observable<any> {
        return this.httpService.postProgressFileWithUrl(url, file)
    }

    deleteFile(fideicomisoNodeId: any): Observable<string> {
        return this.httpService.delete(`fideicomisoNodes/${fideicomisoNodeId}`)
    }

    createSignedUrl(fideicomisoNode: any, fideicomisoId: any): Observable<any> {
        return this.httpService.post(`fideicomisoNodes/signedUrl/${fideicomisoId}`, { fideicomisoNode })
    }

    create(
        fideicomiso: any,
    ): Observable<FideicomisoModel> {
        return this.httpService.post('fideicomisos', { fideicomiso })
    }

    update(
        fideicomiso: any,
        fideicomisoId: any
    ): Observable<FideicomisoModel> {
        return this.httpService.put(`fideicomisos/${fideicomisoId}`, { fideicomiso })
    }

    delete(fideicomisoId: any): Observable<any> {
        return this.httpService.delete(`fideicomisos/${fideicomisoId}`)
    }

}
