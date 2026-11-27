import { Component, inject, signal } from '@angular/core'
import { NavigationService } from '../../navigation/navigation.service'
import { TendersService } from '../tenders.service'
import { TenderModel } from '../tender.model'
import { PageEvent } from '@angular/material/paginator'
import { MaterialModule } from '../../material.module'
import { ActivatedRoute, Params, Router, RouterModule } from '@angular/router'
import { CommonModule } from '@angular/common'
import { MatDialog } from '@angular/material/dialog'
import { DialogCreateSuretiesComponent } from '../../sureties/dialog-create-sureties/dialog-create-sureties.component'
import { DialogSuretiesComponent } from '../../sureties/dialog-sureties/dialog-sureties.component'
import { DialogFideicomisosComponent } from '../../fideicomisos/dialog-fideicomisos/dialog-fideicomisos.component'
import { Subscription } from 'rxjs'
import { HttpErrorResponse } from '@angular/common/http'
import { UserModel } from '../../users/user.model'
import { UsersService } from '../../users/users.service'
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms'

@Component({
    selector: 'app-tenders',
    imports: [MaterialModule, RouterModule, ReactiveFormsModule, CommonModule],
    templateUrl: './tenders.component.html',
    styleUrl: './tenders.component.sass'
})
export class TendersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly tendersService = inject(TendersService)
    private readonly usersService = inject(UsersService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    displayedColumns: string[] = ['createdAt', 'nomenclature', 'object', 'assignedUser', 'business', 'partnership', 'observation', 'actions']
    $dataSource = signal<TenderModel[]>([])
    $length = signal<number>(0)
    pageSize: number = 10
    pageSizeOptions: number[] = [10, 20]
    pageIndex: number = 0
    $users = signal<UserModel[]>([])
    formGroup: FormGroup = this.formBuilder.group({
        assignedUserId: ''
    })
    private params: Params = {}

    private handleSearch$: Subscription = new Subscription()
    private handleUsers$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleSearch$.unsubscribe()
        this.handleUsers$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Obras')

        this.navigationService.setMenu([
            { id: 'excel_simple', label: 'Exportar excel', icon: 'file_download', show: false },
            { id: 'search', icon: 'search', show: true, label: '' },
        ])

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })

        this.handleSearch$ = this.navigationService.handleSearch().subscribe(key => {
            this.navigationService.loadBarStart()
            this.tendersService.getTendersByPageKey(this.pageIndex + 1, this.pageSize, key).subscribe({
                next: tenders => {
                    this.navigationService.loadBarFinish()
                    this.$dataSource.set(tenders)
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

    onDelete(tenderId: number) {
        const ok = confirm('Se archivaran fianzas y fideicomisos, Estas seguro de archivar?...')
        if (ok) {
            this.tendersService.delete(tenderId).subscribe(() => {
                this.navigationService.showMessage('Se han guardado los cambios')
                this.fetchData()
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
        this.tendersService.getTendersByPage(this.pageIndex + 1, this.pageSize, this.params).subscribe(tenders => {
            this.navigationService.loadBarFinish()
            this.$dataSource.set(tenders)
        })
    }

    fetchCount() {
        this.tendersService.getCountTenders(this.params).subscribe(count => {
            this.$length.set(count)
        })
    }

    onDialogSureties(tenderId: string) {
        const dialogRef = this.matDialog.open(DialogSuretiesComponent, {
            data: tenderId,
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.componentInstance.handleCreateSurety().subscribe(() => {
            this.matDialog.open(DialogCreateSuretiesComponent, {
                data: tenderId,
                width: '600px',
                position: { top: '20px' }
            })
        })
    }

    onDialogFideicomisos(tenderId: string) {
        const dialogRef = this.matDialog.open(DialogFideicomisosComponent, {
            data: tenderId,
            width: '600px',
            position: { top: '20px' }
        })
    }

    onDialogCreateSureties(tenderId: string) {
        this.matDialog.open(DialogCreateSuretiesComponent, {
            data: tenderId,
            width: '600px',
            position: { top: '20px' }
        })
    }

}
