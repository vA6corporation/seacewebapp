import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpService } from '../http.service';
import { TemplateModel } from './template.model';

@Injectable({
    providedIn: 'root'
})
export class TemplatesService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    getTemplatesCount(): Observable<number> {
        return this.httpService.get('templates/countTemplates')
    }

    getDeletedTemplatesCount(): Observable<number> {
        return this.httpService.get('templates/countDeletedTemplates')
    }

    getTemplateById(templateId: any): Observable<TemplateModel> {
        return this.httpService.get(`templates/byId/${templateId}`)
    }

    getTemplatesByKey(key: string): Observable<TemplateModel[]> {
        return this.httpService.get(`templates/byKey/${key}`)
    }

    getTemplatesByPage(pageIndex: number, pageSize: number): Observable<TemplateModel[]> {
        return this.httpService.get(`templates/byPage/${pageIndex}/${pageSize}`)
    }

    getDeletedTemplatesByPage(pageIndex: number, pageSize: number): Observable<TemplateModel[]> {
        return this.httpService.get(`templates/deletedByPage/${pageIndex}/${pageSize}`)
    }

    getTemplate() {
        return this.httpService.get('templates')
    }

    create(
        template: any,
        guaranties: any[],
    ): Observable<TemplateModel> {
        return this.httpService.post('templates', { template, guaranties })
    }

    update(
        template: any,
        guaranties: any[],
        templateId: number
    ): Observable<void> {
        return this.httpService.put(`templates/${templateId}`, { template, guaranties })
    }

    delete(templateId: number): Observable<void> {
        return this.httpService.delete(`templates/${templateId}`)
    }

    restore(templateId: number): Observable<void> {
        return this.httpService.delete(`templates/restore/${templateId}`)
    }

}
