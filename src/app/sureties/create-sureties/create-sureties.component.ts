import { Component, inject, signal } from '@angular/core'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { SuretiesService } from '../sureties.service'
import { NavigationService } from '../../navigation/navigation.service'
import { TendersService } from '../../tenders/tenders.service'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { BeneficiaryModel } from '../../beneficiaries/beneficiary.model'
import { PartnershipModel } from '../../partnerships/partnership.model'
import { BusinessModel } from '../../businesses/business.model'
import { TenderModel } from '../../tenders/tender.model'
import { lastValueFrom, Subscription } from 'rxjs'
import { CommonModule } from '@angular/common'
import { MatDialog } from '@angular/material/dialog'
import { MaterialModule } from '../../material.module'
import { HttpErrorResponse } from '@angular/common/http'
import { DialogSearchFinanciersComponent } from '../../financiers/dialog-search-financiers/dialog-search-financiers.component'
import { DialogSearchBeneficiariesComponent } from '../../beneficiaries/dialog-search-beneficiaries/dialog-search-beneficiaries.component'
import { DialogSearchBusinessesComponent } from '../../businesses/dialog-search-businesses/dialog-search-businesses.component'
import { DialogSearchPartnershipsComponent } from '../../partnerships/dialog-search-partnerships/dialog-search-partnerships.component'
import { DialogCreateChequesComponent } from '../../cheques/dialog-create-cheques/dialog-create-cheques.component'
import { DialogCreateDepositsComponent } from '../../deposits/dialog-create-deposits/dialog-create-deposits.component'
import { DepositModel } from '../../deposits/deposit.model'
import { ChequeModel } from '../../cheques/cheque.model'
import { FileModel } from '../../file.model'
import { SuretyType } from '../surety-type.enum'
import { DialogAttachLocalSuretiesComponent, DialogAttachLocalSuretiesData } from '../dialog-attach-local-sureties/dialog-attach-local-sureties.component'
import { UserModel } from '../../users/user.model'
import { SuretyNodeModel, SuretyFileType } from '../surety-node.model'

@Component({
    selector: 'app-create-sureties',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './create-sureties.component.html',
    styleUrl: './create-sureties.component.sass'
})
export class CreateSuretiesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly suretiesService = inject(SuretiesService)
    private readonly navigationService = inject(NavigationService)
    private readonly tendersService = inject(TendersService)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)
    private readonly activatedRoute = inject(ActivatedRoute)

    formGroup: FormGroup = this.formBuilder.group({
        financier: this.formBuilder.group({
            name: ['', Validators.required],
            id: [null, Validators.required],
        }),
        observation: '',
        policyNumber: ['', Validators.required],
        price: [null, Validators.required],
        pagare: null,
        startAt: [null, Validators.required],
        endAt: [null, Validators.required],
        guarantee: null,
        prima: null,
        commission: null,
        currencyCode: 'PEN',
        suretyType: ['', Validators.required],
        isEmition: false,
        isPayed: false,
    })
    $assignedUser = signal<UserModel | null>(null)
    $tender = signal<TenderModel | null>(null)
    $business = signal<BusinessModel | null>(null)
    $partnership = signal<PartnershipModel | null>(null)
    $beneficiary = signal<BeneficiaryModel | null>(null)
    $isLoading = signal<boolean>(false)
    $deposits = signal<DepositModel[]>([])
    $cheques = signal<ChequeModel[]>([])
    suretyFileType = SuretyFileType
    fileObject: any = {
        '01': [],
        '02': [],
        '03': [],
        '04': [],
        '05': [],
    }

    ngOnInit() {
        const tenderId = this.activatedRoute.snapshot.queryParams['tenderId']
        const suretyType = this.activatedRoute.snapshot.queryParams['suretyType']

        if (suretyType === SuretyType.MATERIAL) {
            this.navigationService.setTitle('Nueva fianza - Adelanto de materiales')
        }

        if (suretyType === SuretyType.DIRECT) {
            this.navigationService.setTitle('Nueva fianza - Adelanto directo')
        }

        if (suretyType === SuretyType.COMPLIANCE) {
            this.navigationService.setTitle('Nueva fianza - Fiel cumplimiento')
        }

        this.tendersService.getTenderById(tenderId).subscribe(tender => {
            this.$tender.set(tender)
            this.$business.set(tender.business)
            this.$partnership.set(tender.partnership)
            this.$beneficiary.set(tender.beneficiary)
            this.$assignedUser.set(tender.assignedUser)
            this.formGroup.patchValue({ suretyType })
        })
    }

    onAttachFileLocal(fileType: string) {
        const data: DialogAttachLocalSuretiesData = {
            fileType,
            files: this.fileObject[fileType]
        }

        this.matDialog.open(DialogAttachLocalSuretiesComponent, {
            position: { top: '20px' },
            maxWidth: '80vw',
            data
        })
    }

    onDialogSearchFinanciers() {
        const dialogRef = this.matDialog.open(DialogSearchFinanciersComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(financier => {
            this.formGroup.patchValue({ financier: financier || {} });
        })
    }

    onDialogSearchBusinesses() {
        const dialogRef = this.matDialog.open(DialogSearchBusinessesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(business => {
            if (business) {
                this.formGroup.patchValue({ business })
            }
        })
    }

    onDialogSearchBeneficiaries() {
        const dialogRef = this.matDialog.open(DialogSearchBeneficiariesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(beneficiary => {
            this.formGroup.patchValue({ beneficiary: beneficiary || {} })
        })
    }

    onDialogSearchPartnerships() {
        const dialogRef = this.matDialog.open(DialogSearchPartnershipsComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(partnership => {
            if (partnership) {
                const { business } = partnership
                this.formGroup.patchValue({ business: business || {} })
                this.formGroup.patchValue({ partnership: partnership || {} })
            }
        })
    }

    onDialogCreateCheques() {
        const dialogRef = this.matDialog.open(DialogCreateChequesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(cheque => {
            if (cheque) {
                this.$cheques.update(values => [...values, cheque])
            }
        })
    }

    onRemoveCheque(index: number) {
        const ok = confirm('Estas seguro de eliminar?...')
        if (ok) {
            this.$cheques.update(values => {
                values.splice(index, 1)
                return values
            })
        }
    }

    onDialogCreateDeposits() {
        const dialogRef = this.matDialog.open(DialogCreateDepositsComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(deposit => {
            if (deposit) {
                this.$deposits.update(values => [...values, deposit])
            }
        })
    }

    onRemoveDeposit(index: number) {
        const ok = confirm('Estas seguro de eliminar?...')
        if (ok) {
            this.$deposits.update(values => {
                values.splice(index, 1)
                return values
            })
        }
    }

    onSubmit() {
        const tender = this.$tender()
        const business = this.$business()
        const beneficiary = this.$beneficiary()
        const assignedUser = this.$assignedUser()
        const partnership = this.$partnership()
        if (this.formGroup.valid && tender) {
            const { financier, ...surety } = this.formGroup.value
            surety.partnershipId = partnership?.id
            surety.businessId = business?.id
            surety.beneficiaryId = beneficiary?.id
            surety.assignedUserId = assignedUser?.id
            surety.financierId = financier.id
            surety.tenderId = tender.id
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.suretiesService.create(surety, this.$cheques(), this.$deposits()).subscribe({
                next: async surety => {
                    let files: FileModel[] = []

                    files = this.fileObject[this.suretyFileType.INVOICE]
                    for (const file of files) {
                        const suretyNode: SuretyNodeModel = {
                          id: 0,
                          name: file.file.name,
                          mimeType: file.file.type,
                          fileType: this.suretyFileType.INVOICE,
                          size: file.file.size,
                          isLoding: true,
                          uploadProgress: 0
                        }

                        const observable = this.suretiesService.createSignedUrl(suretyNode, surety.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.suretiesService.uploadFile(signedUrl, file.file))
                    }

                    files = this.fileObject[this.suretyFileType.VOUCHER]
                    for (const file of files) {
                        const suretyNode: SuretyNodeModel = {
                          id: 0,
                          name: file.file.name,
                          mimeType: file.file.type,
                          fileType: this.suretyFileType.VOUCHER,
                          size: file.file.size,
                          isLoding: true,
                          uploadProgress: 0
                        }

                        const observable = this.suretiesService.createSignedUrl(suretyNode, surety.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.suretiesService.uploadFile(signedUrl, file.file))
                    }

                    files = this.fileObject[this.suretyFileType.CHEQUE]
                    for (const file of files) {
                        const suretyNode: SuretyNodeModel = {
                          id: 0,
                          name: file.file.name,
                          mimeType: file.file.type,
                          fileType: this.suretyFileType.CHEQUE,
                          size: file.file.size,
                          isLoding: true,
                          uploadProgress: 0
                        }

                        const observable = this.suretiesService.createSignedUrl(suretyNode, surety.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.suretiesService.uploadFile(signedUrl, file.file))
                    }

                    files = this.fileObject[this.suretyFileType.DEPOSIT]
                    for (const file of files) {
                        const suretyNode: SuretyNodeModel = {
                          id: 0,
                          name: file.file.name,
                          mimeType: file.file.type,
                          fileType: this.suretyFileType.DEPOSIT,
                          size: file.file.size,
                          isLoding: true,
                          uploadProgress: 0
                        }

                        const observable = this.suretiesService.createSignedUrl(suretyNode, surety.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.suretiesService.uploadFile(signedUrl, file.file))
                    }

                    files = this.fileObject[this.suretyFileType.SURETY]
                    for (const file of files) {
                        const suretyNode: SuretyNodeModel = {
                          id: 0,
                          name: file.file.name,
                          mimeType: file.file.type,
                          fileType: this.suretyFileType.SURETY,
                          size: file.file.size,
                          isLoding: true,
                          uploadProgress: 0
                        }

                        const observable = this.suretiesService.createSignedUrl(suretyNode, surety.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.suretiesService.uploadFile(signedUrl, file.file))
                    }

                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/sureties'])
                    this.navigationService.showMessage('Registrado correctamente')

                    this.suretiesService.getCountRenovationSureties({}).subscribe(count => {
                        this.suretiesService.setCountRenovationSureties(count)
                    })
                }, error: (error: HttpErrorResponse) => {
                    console.log(error)
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
