import { Component, inject, signal } from '@angular/core'
import { CommonModule, formatDate } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { PageEvent } from '@angular/material/paginator'
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router'
import { Subscription } from 'rxjs'
import { buildExcel } from '../../build-excel'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { SuretiesService } from '../sureties.service'
import { SuretyModel } from '../surety.model'
import { SuretyStatus } from '../surety-status.enum'
import { MatDialog } from '@angular/material/dialog'
import { DialogDetailSuretiesComponent } from '../dialog-detail-sureties/dialog-detail-sureties.component'

@Component({
    selector: 'app-renovation-sureties',
    imports: [MaterialModule, RouterModule, ReactiveFormsModule, CommonModule],
    templateUrl: './renovation-sureties.component.html',
    styleUrl: './renovation-sureties.component.sass',
})
export class RenovationSuretiesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly suretiesService = inject(SuretiesService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    displayedColumns: string[] = ['suretyTypeLabel', 'partnership', 'business', 'financier', 'policyNumber', 'startDate', 'endDate', 'price', 'observation', 'actions']
    $dataSource = signal<SuretyModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 30, 50]
    pageIndex: number = 0
    formGroup: FormGroup = this.formBuilder.group({
        suretyType: '',
    })
    suretyStatus = SuretyStatus
    params: Params = {}

    private handleSearch$: Subscription = new Subscription()
    private handleClickMenu$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleSearch$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Renovacion de fianzas')
        this.navigationService.setMenu([
            // { id: 'search', label: 'search', icon: 'search', show: true },
            { id: 'export_excel', label: 'Exportar excel', icon: 'download', show: false }
        ])

        this.fetchData()
        this.fetchCount()

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.suretiesService.getSuretiesByKey(key).subscribe({
                next: sureties => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(sureties)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        })

        this.handleClickMenu$ = this.navigationService.handleClickMenu().subscribe(id => {
            if (id == 'export_excel') {
                this.navigationService.loadBarStart()
                this.suretiesService.getRenovationSuretiesByPage(1, 100, {}).subscribe(sureties => {
                    this.navigationService.loadBarFinish()
                    const wscols = [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20]
                    let body = []
                    body.push([
                        'EMPRESA',
                        'CONSORCIO',
                        'ASEGURADORA',
                        'TIPO DE FIANZA',
                        'N° POLIZA',
                        'F. DE INICIO',
                        'F. DE CUMPLIMIENTO',
                        'SUMA ASEGURADA',
                        'GARANTIA',
                        'PRIMA',
                        'COMISION',
                        'OBSERVACIONES',
                    ])

                    for (const surety of sureties) {
                        const { business, partnership } = surety
                        body.push([
                            business.name,
                            partnership ? partnership.name : 'NINGUNO',
                            surety.financier.name,
                            surety.suretyTypeLabel,
                            surety.policyNumber,
                            formatDate(surety.startAt, 'dd/MM/yyyy', 'en-US'),
                            formatDate(surety.endAt, 'dd/MM/yyyy', 'en-US'),
                            surety.price,
                            surety.guarantee,
                            surety.prima,
                            surety.commission,
                            surety.observation,
                        ])
                    }

                    const name = `FIANZAS_POR_RENOVAR_${formatDate(new Date(), 'dd/MM/yyyy', 'en-US')}`
                    buildExcel(body, name, wscols, [], [])
                })
            }
        })
    }

    onDetail(suretyId: number) {
        const dialogRef = this.matDialog.open(DialogDetailSuretiesComponent, {
            data: suretyId,
            width: '600px',
            position: { top: '20px' }
        })
    }

    onSuretyChange() {
        const { suretyType } = this.formGroup.value
        Object.assign(this.params, { suretyType })
        this.pageIndex = 0

        const queryParams: Params = { pageIndex: 0, suretyType }

        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        this.fetchData()
        this.fetchCount()
    }

    handlePageEvent(event: PageEvent) {
        this.pageIndex = event.pageIndex
        this.pageSize = event.pageSize
        const queryParams = { pageIndex: this.pageIndex, pageSize: this.pageSize }
        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })
        this.fetchData()
    }

    onDelete(suretyId: string) {
        const ok = confirm('Esta seguro de archivar?...')
        if (ok) {
            this.suretiesService.delete(suretyId).subscribe(() => {
                this.navigationService.showMessage('Se han guardado los cambios')
                this.fetchData()
            })
        }
    }

    fetchCount() {
        this.suretiesService.getCountRenovationSureties(this.params).subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.suretiesService.getRenovationSuretiesByPage(this.pageIndex + 1, this.pageSize, this.params).subscribe(sureties => {
            console.log(sureties)
            this.navigationService.loadBarFinish()
            this.$dataSource.set(sureties)
        })
    }

}
