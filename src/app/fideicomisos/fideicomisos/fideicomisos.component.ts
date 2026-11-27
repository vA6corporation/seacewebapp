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
import { FideicomisosService } from '../fideicomisos.service'
import { FideicomisoModel } from '../fideicomiso.model'

@Component({
    selector: 'app-fideicomisos',
    imports: [MaterialModule, RouterModule, ReactiveFormsModule, CommonModule],
    templateUrl: './fideicomisos.component.html',
    styleUrl: './fideicomisos.component.sass'
})
export class FideicomisosComponent {

    private readonly fideicomisosService = inject(FideicomisosService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly formBuilder = inject(FormBuilder)
    private readonly router = inject(Router)

    displayedColumns: string[] = ['partnership', 'business', 'policyNumber', 'startDate', 'endDate', 'price', 'observation', 'actions']
    $dataSource = signal<FideicomisoModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 30, 50]
    pageIndex: number = 0
    params: Params = {}

    private handleSearch$: Subscription = new Subscription()
    private handleClickMenu$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleSearch$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Fideicomisos')
        this.navigationService.setMenu([
            { id: 'search', label: 'search', icon: 'search', show: true },
            // { id: 'export_excel', label: 'Exportar excel', icon: 'download', show: false }
        ])

        this.fetchData()
        this.fetchCount()

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.fideicomisosService.getFideicomisosByKey(key).subscribe({
                next: fideicomisos => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(fideicomisos)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        })

        this.handleClickMenu$ = this.navigationService.handleClickMenu().subscribe(id => {
            if (id == 'export_excel') {
                this.navigationService.loadBarStart()
                this.navigationService.loadBarFinish()
                const wscols = [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20]
                let body = []
                body.push([
                    'CONSORCIO',
                    'CLIENTE',
                    'N° POLIZA',
                    'OBJETO',
                    'F. DE INICIO',
                    'F. DE CUMPLIMIENTO',
                    'SUMA ASEGURADA',
                    'PRIMA',
                    'GARANTIA',
                    'COMISION',
                    'ESTADO DE TRAMITE',
                    'ESTADO DE OBRA',
                    'P. A CARGO'
                ])

                const name = `ADELANTO_DE_MATERIALES_${formatDate(new Date(), 'dd/MM/yyyy', 'en-US')}`
                buildExcel(body, name, wscols, [], [])
            }
        })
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

    onDelete(fideicomisoId: string) {
        const ok = confirm('Esta seguro de eliminar?...')
        if (ok) {
            this.fideicomisosService.delete(fideicomisoId).subscribe(() => {
                this.navigationService.showMessage('Eliminado correctamente')
                this.fetchData()
            })
        }
    }

    fetchCount() {
        this.fideicomisosService.getCountFideicomisos(this.params).subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.fideicomisosService.getFideicomisosByPage(this.pageIndex + 1, this.pageSize, this.params).subscribe(fideicomisos => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(fideicomisos)
        })
    }


}
