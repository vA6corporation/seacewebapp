import { Component, inject, signal } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { NotificationsService } from '../notifications.service'
import { NavigationService } from '../../navigation/navigation.service'
import { NotificationModel } from '../notification.model'
import { Subscription } from 'rxjs'
import { PageEvent } from '@angular/material/paginator'
import { CommonModule, formatDate } from '@angular/common'
import { MatDialog } from '@angular/material/dialog'
import { DialogDetailSeacesComponent } from '../../seaces/dialog-detail-seaces/dialog-detail-seaces.component'
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { ActivatedRoute, Params, Router } from '@angular/router'
import { HttpErrorResponse } from '@angular/common/http'
import { UserModel } from '../../users/user.model'
import { UsersService } from '../../users/users.service'
import { AuthService } from '../../auth/auth.service'
import { SeaceModel } from '../../seaces/seace.model'
import { DialogEditFollowupsComponent } from '../../followups/dialog-edit-followups/dialog-edit-followups.component'
import { DialogCreateFollowupsComponent } from '../../followups/dialog-create-followups/dialog-create-followups.component'
import { buildExcel } from '../../buildExcel'

@Component({
    selector: 'app-notifications',
    imports: [MaterialModule, ReactiveFormsModule, CommonModule],
    templateUrl: './notifications.component.html',
    styleUrl: './notifications.component.sass'
})
export class NotificationsComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly notificationsService = inject(NotificationsService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly usersService = inject(UsersService)
    private readonly authService = inject(AuthService)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    displayedColumns: string[] = ['adjudicatedAt', 'nomenclature', 'objectContract', 'state', 'department', 'referenceValue', 'assignedUser', 'observation', 'actions']
    $dataSource = signal<NotificationModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20, 30]
    pageIndex: number = 0
    formGroup: FormGroup = this.formBuilder.group({
        objectContract: '',
        assignedUserId: ''
    })
    $users = signal<UserModel[]>([])
    private params: Params = {}

    private handleIsAuth$: Subscription = new Subscription()
    private handleAuth$: Subscription = new Subscription()
    private handleClickMenu$: Subscription = new Subscription()
    private handleSearch$: Subscription = new Subscription()
    private handleUsers$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleIsAuth$.unsubscribe()
        this.handleAuth$.unsubscribe()
        this.handleClickMenu$.unsubscribe()
        this.handleSearch$.unsubscribe()
        this.handleUsers$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Notificaciones')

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
            this.notificationsService.getNotificationsByKey(key).subscribe({
                next: notifications => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(notifications)
                }, error: (error: HttpErrorResponse) => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        })

        this.handleClickMenu$ = this.navigationService.handleClickMenu().subscribe(id => {
            switch (id) {
                case 'excel_simple':
                    this.navigationService.loadBarStart()
                    this.notificationsService.getNotificationsByPage(1, 50, {}).subscribe(notifications => {
                    this.navigationService.loadBarFinish()
                    const wscols = [20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20, 20]
                    let body = []
                    body.push([
                        'F. ADJUDICADO',
                        'NOMENCLATURA',
                        'OBJ CONTRATACION',
                        'ESTADO',
                        'DEPARTAMENTO',
                        'VALOR REFERENCIAL',
                        'EJECUTIVA',
                        'ETAPA COMERCIAL',
                        //'RESUMEN',
                        'OBSERVACIONES',
                    ])
                    for (const notification of notifications) {
                        body.push([
                            notification.seace.adjudicatedAt ? formatDate(notification.seace.adjudicatedAt, 'dd/MM/yyyy', 'en-US') : '',
                            notification.seace.nomenclature,
                            notification.seace.objectContract,
                            notification.seace.state,
                            notification.seace.department,
                            notification.seace.referenceValue?.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
                            notification.assignedUser.firstName,
                            notification.seace.followup?.colorName,
                            //notification.seace.followup?.observationTwo,
                            notification.seace.followup?.observation,
                        ])
                    }
                    const name = `NOTIFICACIONES`
                    buildExcel(body, name, wscols, [], [])
                })
                break

                default:
                    break
            }
        })

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)


            this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
                const queryParams = this.activatedRoute.snapshot.queryParams
                const { objectContract, pageIndex, pageSize } = queryParams

                if (pageIndex && pageSize) {
                    this.pageIndex = Number(pageIndex)
                    this.pageSize = Number(pageSize)
                }

                this.fetchData()
                this.fetchCount()
            })
        })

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

    onClickCopy() {
        this.navigationService.showMessage('Copiado al portapapeles');
    }

    fetchCount() {
        this.notificationsService.getCountNotifications(this.params).subscribe(count => {
            this.$length.set(count)
        })
    }

    fetchData() {
        this.navigationService.loadBarStart()
        this.notificationsService.getNotificationsByPage(this.pageIndex + 1, this.pageSize, this.params).subscribe(notifications => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(notifications)
        })
    }

    onDialogDetails(seaceId: number) {
        this.matDialog.open(DialogDetailSeacesComponent, {
            width: '600px',
            position: { top: '20px' },
            data: seaceId,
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

    onObjectContractChange() {
        const { objectContract } = this.formGroup.value
        Object.assign(this.params, { objectContract })

        this.pageIndex = 0

        const queryParams: Params = { pageIndex: 0, objectContract }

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

        const queryParams: Params = { pageIndex: this.pageIndex, pageSize: this.pageSize }

        this.router.navigate([], {
            relativeTo: this.activatedRoute,
            queryParams: queryParams,
            queryParamsHandling: 'merge', // remove to replace all query params by provided
        })

        this.fetchData()
    }

}
