import { Component, inject, signal } from '@angular/core'
import { CommonModule, formatDate } from '@angular/common'
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { PageEvent } from '@angular/material/paginator'
import { Params, Router, RouterModule } from '@angular/router'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { BusinessModel } from '../business.model'
import { BusinessesService } from '../businesses.service'
import { UserModel } from '../../users/user.model'
import { Subscription, lastValueFrom } from 'rxjs'
import { UsersService } from '../../users/users.service'
import { HttpErrorResponse } from '@angular/common/http'
import { AuthService } from '../../auth/auth.service'
import { buildExcel } from '../../build-excel'

@Component({
    selector: 'app-businesses',
    imports: [MaterialModule, RouterModule, ReactiveFormsModule, CommonModule],
    templateUrl: './businesses.component.html',
    styleUrl: './businesses.component.sass'
})
export class BusinessesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly businessesService = inject(BusinessesService)
    private readonly authService = inject(AuthService)
    private readonly usersService = inject(UsersService)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        assignedUserId: ''
    })
    displayedColumns: string[] = ['createdAt', 'document', 'name', 'email', 'assignedUser', 'observation', 'actions']
    $dataSource = signal<BusinessModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0
    $users = signal<UserModel[]>([])
    user: UserModel | null = null
    private params: Params = {}

    private handleUsers$: Subscription = new Subscription()
    private handleSearch$: Subscription = new Subscription()
    private handleIsAuth$: Subscription = new Subscription()
    private handleClickMenu$: Subscription = new Subscription()
    private handleAuth$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleUsers$.unsubscribe()
        this.handleSearch$.unsubscribe()
        this.handleIsAuth$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
        this.handleAuth$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Empresas')

        this.handleIsAuth$ = this.authService.handleIsAuth().subscribe(isAuth => {
            if (isAuth && this.authService.isDebtorCancel()) {
                this.router.navigate(['/subscription'])
            }
        })

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })

        this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
            this.user = auth.user
        })

        this.handleClickMenu$ = this.navigationService.handleClickMenu().subscribe(async id => {
            if (this.user && this.user.isAdmin) {
                const chunk = 500
                const businesses: BusinessModel[] = []

                for (let index = 0; index < this.$length() / chunk; index++) {
                    const values = await lastValueFrom(this.businessesService.getBusinessesByPage(index + 1, chunk, this.params))
                    businesses.push(...values)
                }

                const wscols = [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20]
                let body = []
                body.push([
                    'RUC',
                    'RAZON SOCIAL',
                    'EMAIL',
                    'CELULAR',
                    'PERSONAL A CARGO',
                    'REPRESENTANTE LEGAL',
                    'DIRECCION',
                    'DEPARTAMENTO O.',
                    'PROVINCIA O.',
                    'DISTRITO O.',
                    'DEPARTAMENTO R.',
                    'PROVINCIA R.',
                    'DISTRITO R.',
                ])
                for (const business of businesses) {
                    body.push([
                        business.document,
                        business.name,
                        business.email,
                        business.phone,
                        (business.assignedUser?.name || '').toUpperCase(),
                        business.representativeName,
                        business.representativeAddressResidence,
                        (business.departmentOrigin || '').toUpperCase(),
                        (business.provinceOrigin || '').toUpperCase(),
                        (business.districtOrigin || '').toUpperCase(),
                        (business.departmentResidence || '').toUpperCase(),
                        (business.provinceResidence || '').toUpperCase(),
                        (business.districtResidence || '').toUpperCase(),
                    ])
                }
                const name = `EMPRESAS_${formatDate(new Date(), 'dd/MM/yyyy', 'en-US')}`
                buildExcel(body, name, wscols, [])
            } else {
                this.navigationService.showMessage('Solo el administrador puede usar esta opcion')
            }
        })

        this.navigationService.setMenu([
            { id: 'excel_simple', label: 'Exportar excel', icon: 'file_download', show: false },
            { id: 'search', icon: 'search', show: true, label: '' },
        ])

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.businessesService.getBusinessesByKey(key).subscribe({
                next: businesses => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(businesses)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        })

        this.fetchData()
        this.fetchCount()
    }

    onUserChange() {
        const { assignedUserId } = this.formGroup.value
        Object.assign(this.params, { assignedUserId })
        this.fetchData()
        this.fetchCount()
    }

    onDeleteBusiness(businessId: number) {
        const ok = confirm('Esta seguro de archivar?...')
        if (ok) {
            this.businessesService.delete(businessId).subscribe(() => {
                this.fetchData()
                this.fetchCount()
                this.navigationService.showMessage('Se han guardado los cambios')
            })
        }
    }

    handlePageEvent(event: PageEvent) {
        this.pageIndex = event.pageIndex
        this.pageSize = event.pageSize
        this.fetchData()
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.businessesService.getBusinessesByPage(this.pageIndex + 1, this.pageSize, this.params).subscribe(businesses => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(businesses)
        })
    }

    fetchCount() {
        this.businessesService.getCountBusinesses(this.params).subscribe(count => {
            this.$length.set(count)
        })
    }

}
