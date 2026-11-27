import { Component, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { lastValueFrom, Subscription } from 'rxjs'
import { MatDialog } from '@angular/material/dialog'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { DialogSearchCustomersComponent } from '../../customers/dialog-search-customers/dialog-search-customers.component'
import { DialogSearchFinanciersComponent } from '../../financiers/dialog-search-financiers/dialog-search-financiers.component'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { DialogSearchTendersComponent } from '../../tenders/dialog-search-tenders/dialog-search-tenders.component'
import { TenderModel } from '../../tenders/tender.model'
import { InsuranceType } from '../insurance-type.enum'
import { InsuranceModel } from '../insurance.model'
import { InsurancesService } from '../insurances.service'
import { UsersService } from '../../users/users.service'
import { UserModel } from '../../users/user.model'
import { InsuranceNodeModel, InsuranceFileType } from '../insurance-node.model'
import { FileModel } from '../../file.model'
import { DialogAttachLocalInsurancesComponent, DialogAttachLocalInsurancesData } from '../dialog-attach-local-insurances/dialog-attach-local-insurances.component'

@Component({
    selector: 'app-create-insurances',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './create-insurances.component.html',
    styleUrl: './create-insurances.component.sass'
})
export class CreateInsurancesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly insurancesService = inject(InsurancesService)
    private readonly navigationService = inject(NavigationService)
    private readonly usersService = inject(UsersService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        observation: '',
        insuranceType: '',
        assignedUserId: null,
        policyNumber: ['', Validators.required],
        expirationAt: ['', Validators.required],
        emitionAt: ['', Validators.required],
        prima: ['', Validators.required],
        commission: ['', Validators.required],
        tender: this.formBuilder.group({
            id: null,
            objectDescription: '',
        }),
        customer: this.formBuilder.group({
            id: [null, Validators.required],
            name: ['', Validators.required],
        }),
        financier: this.formBuilder.group({
            id: ['', Validators.required],
            name: [null, Validators.required],
        }),
        isEmition: false,
    })

    $users = signal<UserModel[]>([])
    tender: TenderModel | null = null
    $isLoading = signal<boolean>(false)
    insurances: InsuranceModel[] = []
    insuranceFileType = InsuranceFileType
    fileObject: any = {
        '01': [],
        '02': [],
        '03': [],
        '04': [],
    }

    private insuranceType: string = ''
    private insuranceGroupId: any = ''

    private handleUsers$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleUsers$.unsubscribe()
    }

    ngOnInit() {
        this.insuranceType = this.activatedRoute.snapshot.queryParams['insuranceType']
        this.insuranceGroupId = this.activatedRoute.snapshot.queryParams['insuranceGroupId'] || null

        if (this.insuranceGroupId) {
            this.insurancesService.getInsurancesByInsuranceGroup(this.insuranceGroupId).subscribe(insurances => {
                this.insurances = insurances
            })
        }

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })

        this.formGroup.patchValue({ insuranceType: this.insuranceType })
        if (this.insuranceGroupId) {
            switch (this.insuranceType) {
                case InsuranceType.CAR:
                    this.navigationService.setTitle('Renovar seguro CAR')
                    break
                case InsuranceType.TREC:
                    this.navigationService.setTitle('Renovar seguro TREC')
                    break
                case InsuranceType.VEHICULAR:
                    this.navigationService.setTitle('Renovar seguro VEHICULAR')
                    break
                case InsuranceType.SOAT:
                    this.navigationService.setTitle('Renovar seguro SOAT')
                    break
                case InsuranceType.SCTR:
                    this.navigationService.setTitle('Renovar seguro SCTR')
                    break
                case InsuranceType.VIDALEY:
                    this.navigationService.setTitle('Renovar seguro VIDALEY')
                    break
                case InsuranceType.SALUD:
                    this.navigationService.setTitle('Renovar seguro SALUD')
                    break
                case InsuranceType.RC:
                    this.navigationService.setTitle('Renovar seguro RC')
                    break
                case InsuranceType.APERSONALES:
                    this.navigationService.setTitle('Renovar seguro A. PERSONALES')
                    break

                default:
                    break
            }
        } else {
            switch (this.insuranceType) {
                case InsuranceType.CAR:
                    this.navigationService.setTitle('Nuevo seguro CAR')
                    break
                case InsuranceType.TREC:
                    this.navigationService.setTitle('Nuevo seguro TREC')
                    break
                case InsuranceType.VEHICULAR:
                    this.navigationService.setTitle('Nuevo seguro VEHICULAR')
                    break
                case InsuranceType.SOAT:
                    this.navigationService.setTitle('Nuevo seguro SOAT')
                    break
                case InsuranceType.SCTR:
                    this.navigationService.setTitle('Nuevo seguro SCTR')
                    break
                case InsuranceType.VIDALEY:
                    this.navigationService.setTitle('Nuevo seguro VIDALEY')
                    break
                case InsuranceType.SALUD:
                    this.navigationService.setTitle('Nuevo seguro SALUD')
                    break
                case InsuranceType.RC:
                    this.navigationService.setTitle('Nuevo seguro RC')
                    break
                case InsuranceType.APERSONALES:
                    this.navigationService.setTitle('Nuevo seguro A. PERSONALES')
                    break

                default:
                    break
            }
        }
    }

    onAttachFileLocal(fileType: string) {
        const data: DialogAttachLocalInsurancesData = {
            fileType,
            files: this.fileObject[fileType]
        }

        const dialogRef = this.matDialog.open(DialogAttachLocalInsurancesComponent, {
            position: { top: '20px' },
            maxWidth: '80vw',
            data
        })

        dialogRef.afterClosed().subscribe(files => {
            console.log(files)
        })
    }

    onDialogSearchTenders() {
        const dialogRef = this.matDialog.open(DialogSearchTendersComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(tender => {
            this.formGroup.patchValue({ tender })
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

    onDialogSearchFinanciers() {
        const dialogRef = this.matDialog.open(DialogSearchFinanciersComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(financier => {
            this.formGroup.patchValue({ financier })
        })
    }

    onSubmit() {
        if (this.formGroup.valid) {
            const { customer, financier, tender, ...insurance } = this.formGroup.value
            insurance.tenderId = tender.id
            insurance.customerId = customer.id
            insurance.financierId = financier.id
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.insurancesService.create(insurance, this.insuranceGroupId).subscribe({
                next: async insurance => {

                    let files: FileModel[] = []

                    files = this.fileObject[this.insuranceFileType.POLIZA]
                    for (const file of files) {
                        const insuranceNode: InsuranceNodeModel = {
                            id: 0,
                            name: file.file.name,
                            mimeType: file.file.type,
                            fileType: this.insuranceFileType.POLIZA,
                            size: file.file.size,
                            isLoding: true,
                            uploadProgress: 0
                        }

                        const observable = this.insurancesService.createSignedUrl(insuranceNode, insurance.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.insurancesService.uploadFile(signedUrl, file.file))
                    }

                    files = this.fileObject[this.insuranceFileType.INVOICE]
                    for (const file of files) {
                        const insuranceNode: InsuranceNodeModel = {
                            id: 0,
                            name: file.file.name,
                            mimeType: file.file.type,
                            fileType: this.insuranceFileType.INVOICE,
                            size: file.file.size,
                            isLoding: true,
                            uploadProgress: 0
                        }

                        const observable = this.insurancesService.createSignedUrl(insuranceNode, insurance.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.insurancesService.uploadFile(signedUrl, file.file))
                    }

                    files = this.fileObject[this.insuranceFileType.VOUCHER]
                    for (const file of files) {
                        const insuranceNode: InsuranceNodeModel = {
                            id: 0,
                            name: file.file.name,
                            mimeType: file.file.type,
                            fileType: this.insuranceFileType.VOUCHER,
                            size: file.file.size,
                            isLoding: true,
                            uploadProgress: 0
                        }

                        const observable = this.insurancesService.createSignedUrl(insuranceNode, insurance.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.insurancesService.uploadFile(signedUrl, file.file))
                    }

                    files = this.fileObject[this.insuranceFileType.DOCUMENT]
                    for (const file of files) {
                        const insuranceNode: InsuranceNodeModel = {
                            id: 0,
                            name: file.file.name,
                            mimeType: file.file.type,
                            fileType: this.insuranceFileType.DOCUMENT,
                            size: file.file.size,
                            isLoding: true,
                            uploadProgress: 0
                        }

                        const observable = this.insurancesService.createSignedUrl(insuranceNode, insurance.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.insurancesService.uploadFile(signedUrl, file.file))
                    }

                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage('Registrado correctamente')
                    this.router.navigate(['/insurances'], { queryParams: { insuranceType: this.insuranceType } })
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
