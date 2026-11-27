import { Component, inject, signal } from '@angular/core'
import { CommonModule, formatDate } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { PageEvent } from '@angular/material/paginator'
import { Params, RouterLink } from '@angular/router'
import { Subscription } from 'rxjs'
import { MatDialog } from '@angular/material/dialog'
import { PartnershipModel } from '../partnership.model'
import { PartnershipsService } from '../partnerships.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'
import { buildExcel } from '../../build-excel'
import { DialogDetailPartnershipsComponent } from '../dialog-detail-partnerships/dialog-detail-partnerships.component'

@Component({
    selector: 'app-partnerships',
    imports: [MaterialModule, RouterLink, CommonModule],
    templateUrl: './partnerships.component.html',
    styleUrls: ['./partnerships.component.sass']
})
export class PartnershipsComponent {

    private readonly partnershipsService = inject(PartnershipsService)
    private readonly navigationService = inject(NavigationService)
    private readonly matDialog = inject(MatDialog)

    displayedColumns: string[] = ['createdAt', 'document', 'name', 'business', 'actions']
    $dataSource = signal<PartnershipModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0
    private params: Params = {}

    private handleSearch$: Subscription = new Subscription()
    private handleClickMenu$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleSearch$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Consorcios')

        this.navigationService.setMenu([
            { id: 'search', label: 'search', icon: 'search', show: true },
            { id: 'export_excel', label: 'Exportar excel', icon: 'download', show: false }
        ])

        this.fetchData()
        this.fetchCount()

        this.handleSearch$ = this.navigationService.handleSearch().subscribe((key: string) => {
            this.navigationService.loadBarStart()
            this.partnershipsService.getPartnershipsByKey(key).subscribe(partnerships => {
                this.navigationService.loadBarFinish()
                this.$dataSource.set(partnerships)
            }, (error: HttpErrorResponse) => {
                this.navigationService.loadBarFinish()
                this.navigationService.showMessage(error.error.message)
            })
        })

        this.handleClickMenu$ = this.navigationService.handleClickMenu().subscribe(id => {
            if (id === 'export_excel') {
                this.navigationService.loadBarStart()
                this.partnershipsService.getPartnerships().subscribe(partnerships => {
                    this.navigationService.loadBarFinish()
                    const wscols = [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20]
                    let body = []
                    body.push([
                        'RUC',
                        'RAZON SOCIAL',
                        'OPERADOR TRIBUTARIO',
                        'REPRESENTANTE LEGAL',
                    ])

                    for (const partnership of partnerships) {
                        body.push([
                            partnership.document,
                            partnership.name,
                            partnership.business?.name,
                            partnership.representativeName,
                        ])
                    }

                    const name = `CONSORCIOS_${formatDate(new Date(), 'dd/MM/yyyy', 'en-US')}`
                    buildExcel(body, name, wscols, [], [])
                })
            }
        })
    }

    onDialogDetailPartnerships(partnershipId: number) {
        this.matDialog.open(DialogDetailPartnershipsComponent, {
            width: '600px',
            position: { top: '20px' },
            data: partnershipId,
        })
    }

    fetchCount() {
        this.partnershipsService.getCountPartnerships(this.params).subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.partnershipsService.getPartnershipsByPage(this.pageIndex + 1, this.pageSize, this.params).subscribe(partnerships => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(partnerships)
        })
    }

    onDelete(partnershipId: number) {
        const ok = confirm('Estas seguro de eliminar?...')
        if (ok) {
            this.navigationService.loadBarStart()
            this.partnershipsService.delete(partnershipId).subscribe(() => {
                this.navigationService.loadBarFinish()
                this.navigationService.showMessage('Eliminado correctamente')
                this.fetchData()
            })
        }
    }

    handlePageEvent(event: PageEvent) {
        this.pageIndex = event.pageIndex
        this.pageSize = event.pageSize
        this.fetchData()
    }

}
