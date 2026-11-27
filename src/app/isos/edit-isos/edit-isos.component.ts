import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { NavigationService } from '../../navigation/navigation.service'
import { Subscription } from 'rxjs'
import { IsosService } from '../isos.service'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { MatDialog } from '@angular/material/dialog'
import { DialogSearchCustomersComponent } from '../../customers/dialog-search-customers/dialog-search-customers.component'
import { DialogAttachIsosComponent, DialogAttachIsosData } from '../dialog-attach-isos/dialog-attach-isos.component'
import { UsersService } from '../../users/users.service'
import { UserModel } from '../../users/user.model'
import { IsoFileType } from '../iso-node.model'

@Component({
    selector: 'app-edit-isos',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './edit-isos.component.html',
    styleUrl: './edit-isos.component.sass'
})
export class EditIsosComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly isosService = inject(IsosService)
    private readonly usersService = inject(UsersService)
    private readonly matDialog = inject(MatDialog)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly router = inject(Router)

    isoTypes = [
        'ISO9001',
        'ISO14001',
        'ISO45001',
        'ISO37001',
        'ISO27001',
        'ISO22000',
        'ISOSCUATRINORMA'
    ]

    formGroup: FormGroup = this.formBuilder.group({
        assignedUserId: null,
        isoType: ['', Validators.required],
        expirationAt: ['', Validators.required],
        observation: '',
        customer: this.formBuilder.group({
            id: [null, Validators.required],
            name: ['', Validators.required],
        }),
    })
    $isLoading = signal<boolean>(false)
    $users = signal<UserModel[]>([])
    isoFileType = IsoFileType
    private isoId: number = 0

    private handleUsers$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleUsers$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Editar ISO')
        this.isoId = this.activatedRoute.snapshot.params['isoId']

        this.isosService.getIsoById(this.isoId).subscribe(iso => {
            this.formGroup.patchValue(iso)
        })

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })
    }

    onAttachFile(fileType: IsoFileType) {
        const data: DialogAttachIsosData = {
            fileType,
            isoId: this.isoId
        }

        this.matDialog.open(DialogAttachIsosComponent, {
            position: { top: '20px' },
            maxWidth: '80vw',
            data
        })
    }

    onDialogSearchCustomers() {
        const dialogRef = this.matDialog.open(DialogSearchCustomersComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(customer => {
            this.formGroup.patchValue({ customer })
        })
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            const { customer, ...iso } = this.formGroup.value
            iso.customerId = customer.id
            this.isosService.update(iso, this.isoId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/isos'])
                    this.navigationService.showMessage('Se han guardado los cambios')
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
