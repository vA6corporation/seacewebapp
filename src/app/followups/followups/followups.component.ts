import { Component, inject, signal } from '@angular/core'
import { CommonModule, formatDate } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { PageEvent } from '@angular/material/paginator'
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router'
import { Subscription, lastValueFrom } from 'rxjs'
import { AuthService } from '../../auth/auth.service'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { DialogDetailSeacesComponent } from '../../seaces/dialog-detail-seaces/dialog-detail-seaces.component'
import { UserModel } from '../../users/user.model'
import { UsersService } from '../../users/users.service'
import { DialogEditFollowupsComponent } from '../dialog-edit-followups/dialog-edit-followups.component'
import { FollowupModel } from '../followup.model'
import { FollowupsService } from '../followups.service'
import { buildExcel } from '../../buildExcel'

@Component({
    selector: 'app-followups',
    imports: [MaterialModule, RouterModule, ReactiveFormsModule, CommonModule],
    templateUrl: './followups.component.html',
    styleUrl: './followups.component.sass'
})
export class FollowupsComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly followupsService = inject(FollowupsService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly usersService = inject(UsersService)
    private readonly authService = inject(AuthService)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    displayedColumns: string[] = ['adjudicatedAt', 'nomenclature', 'objectContract', 'state', 'referenceValue', 'assignedUser', 'name', 'phone', 'email', 'observation', 'actions']
    $dataSource = signal<FollowupModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0
    formGroup: FormGroup = this.formBuilder.group({
        assignedUserId: '',
        objectContracts: [],
        colors: [],
    })
    $users = signal<UserModel[]>([])
    private params: Params = {}

    private handleIsAuth$: Subscription = new Subscription()
    private handleUsers$: Subscription = new Subscription()
    private handleAuth$: Subscription = new Subscription()
    private handleClickMenu$: Subscription = new Subscription()
    private handleSearch$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleIsAuth$.unsubscribe()
        this.handleUsers$.unsubscribe()
        this.handleAuth$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
        this.handleSearch$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Seguimientos')

        this.handleIsAuth$ = this.authService.handleIsAuth().subscribe(isAuth => {
            if (isAuth && this.authService.isDebtorCancel()) {
                this.router.navigate(['/subscription'])
            }
        })

        this.navigationService.setMenu([
            { id: 'excel_simple', label: 'Exportar excel', icon: 'file_download', show: false },
            { id: 'search', icon: 'search', show: true, label: '' },
        ])

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.followupsService.getFollowupsByKey(key).subscribe({
                next: followups => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(followups)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        })

        this.handleClickMenu$ = this.navigationService.handleClickMenu().subscribe(async id => {
            this.navigationService.loadBarStart()
            const chunk = 500
            let followups: FollowupModel[] = []

            for (let index = 0; index < this.$length() / chunk; index++) {
                const values = await lastValueFrom(this.followupsService.getFollowupsByPage(index + 1, chunk, {}))
                followups.push(...values)
            }

            this.navigationService.loadBarFinish()

            const wscols = [20, 30, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20]
            let body = []
            body.push([
                'RUC',
                'RAZON SOCIAL',
                'CONTACTO',
                'TELEFONO',
                'CORREO',
                'EJECUTIVA',
                'NOMENCLATURA',
                'MONTO ADJUDICADO',
                'BENEFICIARIO',
                'OBJETO',
                'FECHA SOLICITUD',
                'FECHA ULTIMO CONTACTO',
                'ETAPA COMERCIAL',
                //'RESUMEN',
                'OBSERVACIONES',
            ])
            for (const followup of followups) {
                let business = followup.seace.winners[0]
                if (business == undefined) {
                    business = 'SIN POSTOR - SIN POSTOR'
                }
                const ruc = business.split(' - ')[0]
                const name = business.split(' - ')[1]
                body.push([
                    ruc,
                    name,
                    followup.name,
                    followup.phone,
                    followup.email,
                    followup.assignedUser?.firstName.toUpperCase() || 'NINGUNO',
                    followup.seace.nomenclature,
                    followup.seace.referenceValue ? followup.seace.referenceValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : '',
                    followup.seace.convener,
                    followup.seace.objectContract,
                    formatDate(followup.createdAt, 'dd/MM/yyyy', 'en-US'),
                    formatDate(followup.updatedAt, 'dd/MM/yyyy', 'en-US'),
                    followup.colorName,
                    //followup.observationTwo,
                    followup.observation,
                ])
            }
            const name = `SEGUIMIENTOS_${formatDate(new Date(), 'dd/MM/yyyy', 'en-US')}`
            buildExcel(body, name, wscols, [], [])
        })

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })

        this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
            const queryParams = this.activatedRoute.snapshot.queryParams
            const { pageIndex, pageSize } = queryParams

            if (pageIndex && pageSize) {
                this.pageIndex = Number(pageIndex)
                this.pageSize = Number(pageSize)
            }

            this.fetchData()
            this.fetchCount()
        })
    }

    onClickCopy() {
        this.navigationService.showMessage('Copiado al portapapeles');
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

    fetchCount() {
        this.followupsService.getCountFollowups(this.params).subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.followupsService.getFollowupsByPage(this.pageIndex + 1, this.pageSize, this.params).subscribe(followups => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(followups)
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

    onDialogDetails(seaceId: number) {
        this.matDialog.open(DialogDetailSeacesComponent, {
            width: '600px',
            position: { top: '20px' },
            data: seaceId,
        })
    }

    onDialogEdit(followupId: number) {
        const dialogRef = this.matDialog.open(DialogEditFollowupsComponent, {
            width: '600px',
            position: { top: '20px' },
            data: followupId,
        })

        dialogRef.afterClosed().subscribe(ok => {
            if (ok) {
                this.fetchData()
            }
        })
    }

    onDeleteFollowup(followupId: number) {
        const ok = confirm('Estas seguro de archivar?...')
        if (ok) {
            this.navigationService.loadBarStart()
            this.followupsService.delete(followupId).subscribe(() => {
                this.navigationService.loadBarFinish()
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
