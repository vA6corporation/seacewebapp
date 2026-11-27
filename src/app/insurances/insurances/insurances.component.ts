import { Component, inject, signal } from '@angular/core'
import { CommonModule, formatDate } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { PageEvent } from '@angular/material/paginator'
import { ActivatedRoute, Params, RouterModule } from '@angular/router'
import { Subscription } from 'rxjs'
import { buildExcel } from '../../build-excel'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { InsuranceType } from '../insurance-type.enum'
import { InsuranceModel } from '../insurance.model'
import { InsurancesService } from '../insurances.service'

@Component({
    selector: 'app-insurances',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './insurances.component.html',
    styleUrl: './insurances.component.sass'
})
export class InsurancesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly insurancesService = inject(InsurancesService)
    private readonly activatedRoute = inject(ActivatedRoute)

    formGroup: FormGroup = this.formBuilder.group({
        commercialId: '',
        startDate: '',
        endDate: '',
    })
    displayedColumns: string[] = ['customer', 'financier', 'policyNumber', 'emitionAt', 'expirationAt', 'prima', 'observation', 'actions']
    $dataSource = signal<InsuranceModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 30, 50]
    pageIndex: number = 0
    insuranceType: string = ''
    private params: Params = {}

    private handleSearch$: Subscription = new Subscription()
    private handleClickMenu$: Subscription = new Subscription()
    private handleQueryParams$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleSearch$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
        this.handleQueryParams$.unsubscribe()
    }

    ngOnInit() {
        this.handleQueryParams$ = this.activatedRoute.queryParams.subscribe(queryParams => {
            this.insuranceType = queryParams['insuranceType']
            Object.assign(this.params, { insuranceType: this.insuranceType })
            this.fetchData()
            this.fetchCount()
        })

        switch (this.insuranceType) {
            case InsuranceType.CAR:
                this.navigationService.setTitle('Seguros CAR')
                break
            case InsuranceType.TREC:
                this.navigationService.setTitle('Seguros TREC')
                break
            case InsuranceType.VEHICULAR:
                this.navigationService.setTitle('Seguros VEHICULAR')
                break
            case InsuranceType.SOAT:
                this.navigationService.setTitle('Seguros SOAT')
                break
            case InsuranceType.SCTR:
                this.navigationService.setTitle('Seguros SCTR')
                break
            case InsuranceType.VIDALEY:
                this.navigationService.setTitle('Seguros VIDALEY')
                break
            case InsuranceType.SALUD:
                this.navigationService.setTitle('Seguros SALUD')
                break
            case InsuranceType.RC:
                this.navigationService.setTitle('Seguros RC')
                break
            case InsuranceType.APERSONALES:
                this.navigationService.setTitle('Seguros A. PERSONALES')
                break

            default:
                break
        }

        this.navigationService.setMenu([
            { id: 'search', label: 'search', icon: 'search', show: true },
            { id: 'export_excel', label: 'Exportar excel', icon: 'download', show: false }
        ])

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.insurancesService.getInsurancesByKey(key, this.params).subscribe({
                next: insurances => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(insurances)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        })

        this.handleClickMenu$ = this.navigationService.handleClickMenu().subscribe(id => {

            if (id == 'export_excel') {
                this.navigationService.loadBarStart()

                const chunk = 500
                const promises: Promise<any>[] = []

                for (let index = 0; index < this.$length() / chunk; index++) {
                    const promise = this.insurancesService.getInsurancesByPage(index + 1, chunk, this.params).toPromise()
                    promises.push(promise)
                }

                const wscols = [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20]

                Promise.all(promises).then(values => {
                    this.navigationService.loadBarFinish()
                    const insurances: InsuranceModel[] = values.flat()

                    let body = []
                    body.push([
                        'N° DE POLIZA',
                        'F. DE EMISION',
                        'F. DE VENCIMIENTO',
                        'CONSORCIO',
                        'EMPRESA',
                        'ASEGURADORA',
                        'BROKER',
                        'PRIMA',
                        'COMISION'
                    ])

                    for (const insurance of insurances) {
                        body.push([
                            insurance.policyNumber,
                            formatDate(new Date(insurance.emitionAt), 'dd/MM/yyyy', 'en-US'),
                            formatDate(new Date(insurance.expirationAt), 'dd/MM/yyyy', 'en-US'),
                            insurance.business.name,
                            insurance.financier.name,
                            Number(insurance.prima.toFixed(2)),
                            Number(insurance.commission.toFixed(2))
                        ])
                    }

                    const name = `SEGUROS_${this.insuranceType}_${formatDate(new Date(), 'dd/MM/yyyy', 'en-US')}`
                    buildExcel(body, name, wscols, [], [])
                })
            }
        })
    }

    onDelete(insuranceId: string) {
        const ok = confirm('Esta seguro de eliminar?...')
        if (ok) {
            this.insurancesService.delete(insuranceId).subscribe(() => {
                this.navigationService.showMessage('Eliminado correctamente')
                this.fetchData()
            })
        }
    }

    fetchCount() {
        this.insurancesService.getCountInsurances(this.params).subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.insurancesService.getInsurancesByPage(this.pageIndex + 1, this.pageSize, this.params).subscribe({
            next: insurances => {
                this.navigationService.loadBarFinish()
                this.$dataSource.set(insurances)
            }, error: (error: HttpErrorResponse) => {
                this.navigationService.loadBarFinish()
                this.navigationService.showMessage(error.error.message)
            }
        })
    }

    handlePageEvent(event: PageEvent) {
        this.pageIndex = event.pageIndex
        this.pageSize = event.pageSize
        this.fetchData()
    }

}
