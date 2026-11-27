import { Injectable } from '@angular/core'
import { BehaviorSubject, Observable, filter } from 'rxjs'
import { HttpService } from '../http.service'
import { ColorModel } from './color.model'

@Injectable({
    providedIn: 'root'
})
export class ColorsService {

    constructor(
        private readonly httpService: HttpService,
    ) { }

    private colors$: BehaviorSubject<ColorModel[]> | null = null

    getColorById(colorId: any): Observable<ColorModel> {
        return this.httpService.get(`colors/byId/${colorId}`)
    }

    getColors(): Observable<ColorModel[]> {
        return this.httpService.get('colors')
    }

    loadColors() {
        this.getColors().subscribe(colors => {
            if (this.colors$) {
                this.colors$.next(colors)
            }
        })
    }

    handleColors(): Observable<ColorModel[]> {
        if (this.colors$ === null) {
            this.colors$ = new BehaviorSubject<ColorModel[]>([])
            this.loadColors()
        }
        return this.colors$.pipe(filter(e => !!e.length))
    }

    update(color: any, colorId: any) {
        return this.httpService.put(`colors/${colorId}`, { color })
    }

}
