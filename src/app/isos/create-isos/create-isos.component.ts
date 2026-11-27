import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { Router, RouterModule } from '@angular/router'
import { NavigationService } from '../../navigation/navigation.service'
import { lastValueFrom, Subscription } from 'rxjs'
import { IsosService } from '../isos.service'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { MatDialog } from '@angular/material/dialog'
import { DialogSearchCustomersComponent } from '../../customers/dialog-search-customers/dialog-search-customers.component'
import { UsersService } from '../../users/users.service'
import { UserModel } from '../../users/user.model'
import { IsoNodeModel, IsoFileType } from '../iso-node.model'
import { FileModel } from '../../file.model'
import { DialogAttachLocalIsosComponent, DialogAttachLocalIsosData } from '../dialog-attach-local-isos/dialog-attach-local-isos.component'

@Component({
    selector: 'app-create-isos',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './create-isos.component.html',
    styleUrl: './create-isos.component.sass'
})
export class CreateIsosComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly isosService = inject(IsosService)
    private readonly usersService = inject(UsersService)
    private readonly matDialog = inject(MatDialog)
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
    isoFileType = IsoFileType
    $isLoading = signal<boolean>(false)
    $users = signal<UserModel[]>([])
    fileObject: any = {
        '01': [],
        '02': [],
    }

    private handleUsers$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleUsers$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Nuevo ISOS')

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })
    }

    onAttachFileLocal(fileType: string) {
        const data: DialogAttachLocalIsosData = {
            fileType,
            files: this.fileObject[fileType]
        }

        this.matDialog.open(DialogAttachLocalIsosComponent, {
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
            this.isosService.create(iso).subscribe({
                next: async iso => {

                    let files: FileModel[] = []

                    files = this.fileObject[this.isoFileType.ISO]
                    for (const file of files) {
                        const isoNode: IsoNodeModel = {
                            id: 0,
                            name: file.file.name,
                            mimeType: file.file.type,
                            fileType: this.isoFileType.ISO,
                            size: file.file.size,
                            isLoding: true,
                            uploadProgress: 0
                        }

                        const observable = this.isosService.createSignedUrl(isoNode, iso.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.isosService.uploadFile(signedUrl, file.file))
                    }

                    files = this.fileObject[this.isoFileType.CERTIFICATE]
                    for (const file of files) {
                        const isoNode: IsoNodeModel = {
                            id: 0,
                            name: file.file.name,
                            mimeType: file.file.type,
                            fileType: this.isoFileType.CERTIFICATE,
                            size: file.file.size,
                            isLoding: true,
                            uploadProgress: 0
                        }

                        const observable = this.isosService.createSignedUrl(isoNode, iso.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.isosService.uploadFile(signedUrl, file.file))
                    }

                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/isos'])
                    this.navigationService.showMessage('Registrado correctamente')
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
