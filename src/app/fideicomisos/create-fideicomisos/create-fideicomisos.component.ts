import { Component, inject, signal } from '@angular/core'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { FideicomisosService } from '../fideicomisos.service'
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
import { FileModel } from '../../file.model'
import { UserModel } from '../../users/user.model'
import { FideicomisoNodeModel, FideicomisoFileType } from '../fideicomiso-node.model'
import { DialogAttachLocalFideicomisosComponent, DialogAttachLocalFideicomisosData } from '../dialog-attach-local-fideicomisos/dialog-attach-local-fideicomisos.component'

@Component({
    selector: 'app-create-fideicomisos',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './create-fideicomisos.component.html',
    styleUrl: './create-fideicomisos.component.sass'
})
export class CreateFideicomisosComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly fideicomisosService = inject(FideicomisosService)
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
    })
    $assignedUser = signal<UserModel | null>(null)
    $tender = signal<TenderModel | null>(null)
    $business = signal<BusinessModel | null>(null)
    $partnership = signal<PartnershipModel | null>(null)
    $beneficiary = signal<BeneficiaryModel | null>(null)
    $isLoading = signal<boolean>(false)
    fideicomisoFileType = FideicomisoFileType
    fileObject: any = {
        '01': [],
        '02': [],
        '03': [],
    }

    ngOnInit() {
        const tenderId = this.activatedRoute.snapshot.queryParams['tenderId']

        this.navigationService.setTitle('Nuevo fideicomiso')

        this.tendersService.getTenderById(tenderId).subscribe(tender => {
            this.$tender.set(tender)
            this.$business.set(tender.business)
            this.$partnership.set(tender.partnership)
            this.$beneficiary.set(tender.beneficiary)
            this.$assignedUser.set(tender.assignedUser)
        })
    }

    onAttachFileLocal(fileType: string) {
        const data: DialogAttachLocalFideicomisosData = {
            fileType,
            files: this.fileObject[fileType]
        }

        this.matDialog.open(DialogAttachLocalFideicomisosComponent, {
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
            this.formGroup.patchValue({ financier: financier || {} })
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

    onSubmit() {
        const tender = this.$tender()
        const business = this.$business()
        const beneficiary = this.$beneficiary()
        const assignedUser = this.$assignedUser()
        const partnership = this.$partnership()
        if (this.formGroup.valid && tender) {
            const { financier, ...fideicomiso } = this.formGroup.value
            fideicomiso.partnershipId = partnership?.id
            fideicomiso.businessId = business?.id
            fideicomiso.beneficiaryId = beneficiary?.id
            fideicomiso.assignedUserId = assignedUser?.id
            fideicomiso.financierId = financier.id
            fideicomiso.tenderId = tender.id
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.fideicomisosService.create(fideicomiso).subscribe({
                next: async fideicomiso => {
                    let files: FileModel[] = []

                    files = this.fileObject[this.fideicomisoFileType.CONTRATO]
                    for (const file of files) {
                        const fideicomisoNode: FideicomisoNodeModel = {
                          id: 0,
                          name: file.file.name,
                          mimeType: file.file.type,
                          fileType: this.fideicomisoFileType.CONTRATO,
                          size: file.file.size,
                          isLoding: true,
                          uploadProgress: 0
                        }

                        const observable = this.fideicomisosService.createSignedUrl(fideicomisoNode, fideicomiso.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.fideicomisosService.uploadFile(signedUrl, file.file))
                    }

                    files = this.fileObject[this.fideicomisoFileType.PAGO]
                    for (const file of files) {
                        const fideicomisoNode: FideicomisoNodeModel = {
                          id: 0,
                          name: file.file.name,
                          mimeType: file.file.type,
                          fileType: this.fideicomisoFileType.PAGO,
                          size: file.file.size,
                          isLoding: true,
                          uploadProgress: 0
                        }

                        const observable = this.fideicomisosService.createSignedUrl(fideicomisoNode, fideicomiso.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.fideicomisosService.uploadFile(signedUrl, file.file))
                    }

                    files = this.fileObject[this.fideicomisoFileType.CRONOGRAMA]
                    for (const file of files) {
                        const fideicomisoNode: FideicomisoNodeModel = {
                          id: 0,
                          name: file.file.name,
                          mimeType: file.file.type,
                          fileType: this.fideicomisoFileType.CRONOGRAMA,
                          size: file.file.size,
                          isLoding: true,
                          uploadProgress: 0
                        }

                        const observable = this.fideicomisosService.createSignedUrl(fideicomisoNode, fideicomiso.id)
                        const { signedUrl } = await lastValueFrom(observable)

                        await lastValueFrom(this.fideicomisosService.uploadFile(signedUrl, file.file))
                    }

                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/fideicomisos'])
                    this.navigationService.showMessage('Registrado correctamente')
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
