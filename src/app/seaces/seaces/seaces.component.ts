import { Component, inject, signal } from '@angular/core'
import { CommonModule, formatDate } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { PageEvent } from '@angular/material/paginator'
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router'
import { Subscription } from 'rxjs'
import { DialogCreateFollowupsComponent } from '../../followups/dialog-create-followups/dialog-create-followups.component'
import { DialogEditFollowupsComponent } from '../../followups/dialog-edit-followups/dialog-edit-followups.component'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { DialogDetailSeacesComponent } from '../dialog-detail-seaces/dialog-detail-seaces.component'
import { SeaceModel } from '../seace.model'
import { SeacesService } from '../seaces.service'
import { AuthService } from '../../auth/auth.service'
import { UserModel } from '../../users/user.model'
import { UsersService } from '../../users/users.service'
import { buildExcel } from '../../buildExcel'

@Component({
    selector: 'app-seaces',
    imports: [MaterialModule, RouterModule, ReactiveFormsModule, CommonModule],
    templateUrl: './seaces.component.html',
    styleUrl: './seaces.component.sass'
})
export class SeacesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly usersService = inject(UsersService)
    private readonly authService = inject(AuthService)
    private readonly seacesService = inject(SeacesService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    displayedColumns: string[] = ['adjudicatedAt', 'nomenclature', 'objectContract', 'state', 'department', 'referenceValue', 'assignedUser', 'observation', 'actions']
    $dataSource = signal<SeaceModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0
    params: Params = {}
    formGroup: FormGroup = this.formBuilder.group({
        startDate: ['', Validators.required],
        endDate: ['', Validators.required],
        state: '',
        objectContracts: [],
        colors: [],
        department: '',
        assignedUserId: '',
    })
    $users = signal<UserModel[]>([])

    private handleSearch$: Subscription = new Subscription()
    private handleIsAuth$: Subscription = new Subscription()
    private handleAuth$: Subscription = new Subscription()
    private handleUsers$: Subscription = new Subscription()
    private handleClickMenu$: Subscription = new Subscription()

    departments: string[] = [
        'AMAZONAS',
        'ANCASH',
        'APURIMAC',
        'AREQUIPA',
        'AYACUCHO',
        'CAJAMARCA',
        'CALLAO',
        'CUSCO',
        'EXTERIOR',
        'HUANCAVELICA',
        'HUANUCO',
        'ICA',
        'JUNIN',
        'LA LIBERTAD',
        'LAMBAYEQUE',
        'LIMA',
        'LORETO',
        'MADRE DE DIOS',
        'MOQUEGUA',
        'MULTIDEPARTAMENTAL',
        'PASCO',
        'PIURA',
        'PUNO',
        'SAN MARTIN',
        'TACNA',
        'TUMBES',
        'UCAYALI'
    ]

    ngOnDestroy() {
        this.handleSearch$.unsubscribe()
        this.handleIsAuth$.unsubscribe()
        this.handleAuth$.unsubscribe()
        this.handleUsers$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Busqueda')
        this.navigationService.showSearch()

        this.handleIsAuth$ = this.authService.handleIsAuth().subscribe(isAuth => {
            if (isAuth && this.authService.isDebtorCancel()) {
                this.router.navigate(['/subscription'])
            }
        })

        this.navigationService.setMenu([
            { id: 'search', label: 'Buscar', icon: 'search', show: true },
            { id: 'excel_simple', label: 'Exportar Excel', icon: 'file_download', show: false },
        ])

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.seacesService.getSeacesByKey(key, this.params).subscribe({
                next: seaces => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(seaces)
                    this.$length.set(0)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        })

        this.handleClickMenu$ = this.navigationService.handleClickMenu().subscribe(async id => {
            this.navigationService.loadBarStart()
            this.seacesService.getSeacesByPage(this.pageIndex + 1, 1000, this.params).subscribe(seaces => {
                this.navigationService.loadBarFinish()

                const wscols = [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20]
                let body = []

                body.push([
                    'F. ADJUDICADO',
                    'NOMENCLATURA',
                    'CODIGO',
                    'OBJ CONTRATACION',
                    'ESTADO',
                    'DEPARTAMENTO',
                    'VALOR REFERENCIAL',
                    'ETAPA COMERCIAL',
                    'USUARIO ASIGNADO',
                    'OBSERVACIONES',
                ])

                for (const seace of seaces) {
                    body.push([
                        seace.adjudicatedAt ? formatDate(seace.adjudicatedAt, 'dd/MM/yyyy', 'en-US') : '',
                        seace.nomenclature,
                        seace.idProcess,
                        seace.objectContract,
                        seace.state,
                        seace.department,
                        seace.referenceValue,
                        seace.followup ? seace.followup.colorName : '',
                        seace.followup ? seace.followup?.assignedUser?.firstName : '',
                        seace.followup ? seace.followup.observation : '',
                    ])
                }
                const name = `ADJUDICADOS_LICITAMAS_${formatDate(new Date(), 'dd_MM_yyyy', 'en-US')}`
                buildExcel(body, name, wscols, [], [])
            })
        })

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })

        this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
            const queryParams = this.activatedRoute.snapshot.queryParams
            const { objectContract, department, pageIndex, pageSize } = queryParams

            if (objectContract) {
                this.formGroup.patchValue({ objectContract })
                Object.assign(this.params, { objectContract })
            }

            if (department) {
                this.formGroup.patchValue({ department })
                Object.assign(this.params, { department })
            }

            if (pageIndex && pageSize) {
                this.pageIndex = Number(pageIndex)
                this.pageSize = Number(pageSize)
            }

            this.fetchData()
            this.fetchCount()
        })
    }

    onUserChange() {
        const { assignedUserId } = this.formGroup.value
        Object.assign(this.params, { assignedUserId })

        this.pageIndex = 0

        const queryParams: Params = { pageIndex: 0, assignedUserId }

        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        this.fetchData()
        this.fetchCount()
    }

    onRangeChange() {
        if (this.formGroup.valid) {
            this.pageIndex = 0
            const { startDate, endDate } = this.formGroup.value
            const queryParams: Params = { startDate, endDate, pageIndex: 0 }
            this.router.navigate([], {
                relativeTo: this.activatedRoute,
                queryParams: queryParams,
                queryParamsHandling: 'merge', // remove to replace all query params by provided
            })
            Object.assign(this.params, queryParams)
            this.fetchCount()
            this.fetchData()
        }
    }

    onColorChange() {
        const { colors } = this.formGroup.value
        Object.assign(this.params, { colors })

        this.pageIndex = 0

        const queryParams: Params = { pageIndex: 0, colors }

        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        this.fetchData()
        this.fetchCount()
    }

    onClickCopy() {
        this.navigationService.showMessage('Copiado al portapapeles')
    }

    onFollowup(seace: SeaceModel) {
        if (seace.followup) {
            const dialogRef = this.matDialog.open(DialogEditFollowupsComponent, {
                width: '600px',
                position: { top: '20px' },
                data: seace.followup.id,
            })

            dialogRef.afterClosed().subscribe(ok => {
                if (ok) {
                    this.fetchData()
                }
            })
        } else {
            const dialogRef = this.matDialog.open(DialogCreateFollowupsComponent, {
                width: '600px',
                position: { top: '20px' },
                data: seace,
            })

            dialogRef.afterClosed().subscribe(ok => {
                if (ok) {
                    this.fetchData()
                }
            })
        }
    }

    onDialogDetailSeaces(seaceId: number) {
        this.matDialog.open(DialogDetailSeacesComponent, {
            width: '600px',
            position: { top: '20px' },
            data: seaceId,
        })
    }

    onOrderByChange() {
        const { orderBy } = this.formGroup.value
        Object.assign(this.params, { orderBy })

        this.pageIndex = 0

        const queryParams: Params = { pageIndex: 0, orderBy }

        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        if (orderBy === '-publishedAt') {
            const indexOf = this.displayedColumns.indexOf('adjudicatedAt')
            this.displayedColumns.splice(indexOf, 1, 'publishedAt')
        } else {
            const indexOf = this.displayedColumns.indexOf('publishedAt')
            this.displayedColumns.splice(indexOf, 1, 'adjudicatedAt')
        }

        this.fetchData()
    }

    onStateChange() {
        this.pageIndex = 0

        const { state } = this.formGroup.value
        const queryParams: Params = { state, pageIndex: 0 }

        Object.assign(this.params, queryParams)
        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        this.fetchCount()
        this.fetchData()
    }

    onObjectContractChange() {
        const { objectContracts } = this.formGroup.value
        Object.assign(this.params, { objectContracts })

        this.pageIndex = 0

        const queryParams: Params = { pageIndex: 0, objectContracts }

        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        this.fetchData()
        this.fetchCount()
    }

    onDepartmentChange() {
        const { department } = this.formGroup.value
        Object.assign(this.params, { department })

        this.pageIndex = 0

        const queryParams: Params = { pageIndex: 0, department }

        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        this.fetchData()
    }

    handlePageEvent(event: PageEvent) {
        this.pageIndex = event.pageIndex
        this.pageSize = event.pageSize

        const queryParams: Params = { pageIndex: this.pageIndex, pageSize: this.pageSize }

        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        this.fetchData()
    }

    fetchCount() {
        this.seacesService.getCountSeaces(this.params).subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.seacesService.getSeacesByPage(this.pageIndex + 1, this.pageSize, this.params).subscribe(seaces => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(seaces)
        })
    }

}
