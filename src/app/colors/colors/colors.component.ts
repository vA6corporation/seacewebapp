import { Component, inject, signal } from '@angular/core'
import { PageEvent } from '@angular/material/paginator'
import { Subscription } from 'rxjs'
import { NavigationService } from '../../navigation/navigation.service'
import { ColorModel } from '../color.model'
import { ColorsService } from '../colors.service'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'

@Component({
    selector: 'app-colors',
    imports: [MaterialModule, RouterModule],
    templateUrl: './colors.component.html',
    styleUrl: './colors.component.sass'
})
export class ColorsComponent {

    private readonly colorsService = inject(ColorsService)
    private readonly navigationService = inject(NavigationService)

    displayedColumns: string[] = ['name', 'actions']
    $dataSource = signal<ColorModel[]>([])
    length: number = 0
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0

    ngOnInit() {
        this.navigationService.setTitle('Colores')
        this.fetchData()
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.colorsService.getColors().subscribe(colors => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(colors)
        })
    }

    onDelete(userId: number) {
       // const ok = confirm('Estas seguro de desactivar?...')
       // if (ok) {
       //     this.navigationService.loadBarStart()
       //     this.colorsService.delete(userId).subscribe(() => {
       //         this.navigationService.loadBarFinish()
       //         this.dataSource = this.dataSource.filter(e => e.id !== userId)
       //     })
       // }
    }

}
