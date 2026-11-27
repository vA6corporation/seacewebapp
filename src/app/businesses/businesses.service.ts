import { Injectable } from '@angular/core'
import { Observable } from 'rxjs'
import { HttpService } from '../http.service'
import { BusinessModel } from './business.model'
import { Params } from '@angular/router'

@Injectable({
    providedIn: 'root'
})
export class BusinessesService {

    constructor(
        private readonly httpService: HttpService
    ) { }

    getBusinessById(businessId: number): Observable<BusinessModel> {
        return this.httpService.get(`businesses/byId/${businessId}`)
    }

    getBusinessesByKey(key: string): Observable<BusinessModel[]> {
        return this.httpService.get(`businesses/bykey/${key}`)
    }

    getCountBusinesses(
        params: Params
    ): Observable<number> {
        return this.httpService.get('businesses/countBusinesses', params)
    }

    getCountDeletedBusinesses(
        params: Params
    ): Observable<number> {
        return this.httpService.get('businesses/countDeletedBusinesses', params)
    }

    getBusinessesByPage(
        pageIndex: number,
        pageSize: number,
        params: Params,
    ): Observable<BusinessModel[]> {
        return this.httpService.get(`businesses/byPage/${pageIndex}/${pageSize}`, params)
    }

    getDeletedBusinessesByPage(
        pageIndex: number,
        pageSize: number,
        params: Params,
    ): Observable<BusinessModel[]> {
        return this.httpService.get(`businesses/deletedByPage/${pageIndex}/${pageSize}`, params)
    }

    create(
        business: any,
        experiences: any[],
        shareholderItems: any[],
        immovables: any[],
        movables: any[],
    ): Observable<BusinessModel> {
        return this.httpService.post('businesses', { business, experiences, shareholderItems, immovables, movables })
    }

    update(
        business: any,
        experiences: any[],
        shareholderItems: any[],
        immovables: any[],
        movables: any[],
        businessId: number
    ): Observable<void> {
        return this.httpService.put(`businesses/${businessId}`, { business, experiences, shareholderItems, immovables, movables })
    }

    delete(businessId: number) {
        return this.httpService.delete(`businesses/${businessId}`)
    }

    restore(businessId: number) {
        return this.httpService.delete(`businesses/restore/${businessId}`)
    }

}
