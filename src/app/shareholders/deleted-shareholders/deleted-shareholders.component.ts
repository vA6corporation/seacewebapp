import { Component, inject, signal } from '@angular/core'
import { ReactiveFormsModule } from '@angular/forms'
import { PageEvent } from '@angular/material/paginator'
import { Subscription } from 'rxjs'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { ShareholderModel } from '../shareholder.model'
import { ShareholdersService } from '../shareholders.service'
import { CommonModule } from '@angular/common'
import { RouterModule } from '@angular/router'

@Component({
    selector: 'app-deleted-shareholders',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './deleted-shareholders.component.html',
    styleUrl: './deleted-shareholders.component.sass',
})
export class DeletedShareholdersComponent {

    private readonly shareholdersService = inject(ShareholdersService)
    private readonly navigationService = inject(NavigationService)

    displayedColumns: string[] = ['document', 'name', 'email', 'phone', 'actions']
    $dataSource = signal<ShareholderModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0

    private handleSearch$: Subscription = new Subscription()
    private handleClickMenu$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleSearch$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Accionistas')

        this.navigationService.setMenu([
            { id: 'search', label: 'search', icon: 'search', show: true },
            { id: 'export_businesses', label: 'Exportar excel', icon: 'download', show: false }
        ])

        this.shareholdersService.getCountDeletedShareholders().subscribe(count => {
            this.$length.set(count)
        })

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.shareholdersService.getShareholdersByKey(key).subscribe(shareholders => {
                this.$dataSource.set(shareholders)
            })
        })

        this.fetchData()
    }

    fetchData() {
        this.shareholdersService.getDeletedShareholdersByPage(this.pageIndex + 1, this.pageSize).subscribe(shareholders => {
            this.$dataSource.set(shareholders)
        })
    }

    onRestoreShareholder(shareholderId: number) {
        this.shareholdersService.restore(shareholderId).subscribe(() => {
            this.navigationService.showMessage('Se han guardado los cambios')
            this.fetchData()
        })
    }

    handlePageEvent(event: PageEvent) {
        this.pageIndex = event.pageIndex
        this.pageSize = event.pageSize
        this.fetchData()
    }

}
