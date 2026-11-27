import { Injectable } from '@angular/core';
import { HttpService } from '../http.service';

@Injectable({
    providedIn: 'root'
})
export class ReportsService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    getSummaryAdjudicates(monthIndex: number, year: number) {
        return this.httpService.get(`reports/summaryAdjudicates/${monthIndex}/${year}`)
    }

}
