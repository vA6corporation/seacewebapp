import { Component, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { ActivatedRoute, RouterModule, Router } from '@angular/router'
import { Subscription } from 'rxjs'
import { BeneficiaryModel } from '../../beneficiaries/beneficiary.model'
import { DialogSearchBeneficiariesComponent } from '../../beneficiaries/dialog-search-beneficiaries/dialog-search-beneficiaries.component'
import { BusinessModel } from '../../businesses/business.model'
import { DialogSearchBusinessesComponent } from '../../businesses/dialog-search-businesses/dialog-search-businesses.component'
import { ChequeModel } from '../../cheques/cheque.model'
import { ChequesService } from '../../cheques/cheques.service'
import { DialogCreateChequesComponent } from '../../cheques/dialog-create-cheques/dialog-create-cheques.component'
import { DepositModel } from '../../deposits/deposit.model'
import { DepositsService } from '../../deposits/deposits.service'
import { DialogCreateDepositsComponent } from '../../deposits/dialog-create-deposits/dialog-create-deposits.component'
import { DialogSearchFinanciersComponent } from '../../financiers/dialog-search-financiers/dialog-search-financiers.component'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { DialogSearchPartnershipsComponent } from '../../partnerships/dialog-search-partnerships/dialog-search-partnerships.component'
import { PartnershipModel } from '../../partnerships/partnership.model'
import { TenderModel } from '../../tenders/tender.model'
import { TendersService } from '../../tenders/tenders.service'
import { DialogAttachSuretiesComponent, DialogAttachSuretiesData } from '../dialog-attach-sureties/dialog-attach-sureties.component'
import { SuretiesService } from '../sureties.service'
import { SuretyType } from '../surety-type.enum'
import { UserModel } from '../../users/user.model'
import { SuretyFileType } from '../surety-node.model'

@Component({
    selector: 'app-edit-sureties',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './edit-sureties.component.html',
    styleUrl: './edit-sureties.component.sass'
})
export class EditSuretiesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly suretiesService = inject(SuretiesService)
    private readonly chequesService = inject(ChequesService)
    private readonly depositsService = inject(DepositsService)
    private readonly navigationService = inject(NavigationService)
    private readonly tendersService = inject(TendersService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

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
    $cheques = signal<ChequeModel[]>([])
    $deposits = signal<DepositModel[]>([])
    suretyFileType = SuretyFileType
    suretyId: string = ''

    ngOnInit() {
        this.suretyId = this.activatedRoute.snapshot.params['suretyId']
        this.suretiesService.getSuretyById(this.suretyId).subscribe(surety => {
            this.$cheques.set(surety.cheques)
            this.$deposits.set(surety.deposits)

            if (surety.suretyType === SuretyType.MATERIAL) {
                this.navigationService.setTitle('Editar fianza - Adelato de materiales')
            }

            if (surety.suretyType === SuretyType.DIRECT) {
                this.navigationService.setTitle('Editar fianza - Adelato directo')
            }

            if (surety.suretyType === SuretyType.COMPLIANCE) {
                this.navigationService.setTitle('Editar fianza - Fiel cumplimiento')
            }

            this.formGroup.patchValue(surety)

            this.tendersService.getTenderById(surety.tenderId).subscribe(tender => {
                this.$tender.set(tender)
                this.$business.set(tender.business)
                this.$partnership.set(tender.partnership)
                this.$beneficiary.set(tender.beneficiary)
                this.$assignedUser.set(tender.assignedUser)
                this.formGroup.patchValue({ suretyType: surety.suretyType })
            })
        })
    }

    onDialogCreateCheques() {
        const dialogRef = this.matDialog.open(DialogCreateChequesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(cheque => {
            if (cheque) {
                cheque.suretyId = this.suretyId
                this.navigationService.loadBarStart()
                this.chequesService.create(cheque).subscribe(cheque => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage('Se han guardado los cambios')
                    this.$cheques.update(values => [...values, cheque])
                })
            }
        })
    }

    onRemoveCheque(index: number) {
        const ok = confirm('Estas seguro de eliminar?...')
        if (ok) {
            const cheque = this.$cheques()[index]
            this.navigationService.loadBarStart()
            this.chequesService.delete(cheque.id).subscribe(() => {
                this.navigationService.loadBarFinish()
                this.navigationService.showMessage('Se han guardado los cambios')
                this.$cheques.update(values => {
                    values.splice(index, 1)
                    return values
                })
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
                deposit.suretyId = this.suretyId
                this.navigationService.loadBarStart()
                this.depositsService.create(deposit).subscribe(deposit => {
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage('Se han guardado los cambios')
                    this.$deposits.update(values => [...values, deposit])
                })
            }
        })
    }

    onRemoveDeposit(index: number) {
        const ok = confirm('Estas seguro de eliminar?...')
        if (ok) {
            const deposit = this.$deposits()[index]
            this.navigationService.loadBarStart()
            this.depositsService.delete(deposit.id).subscribe(() => {
                this.navigationService.loadBarFinish()
                this.navigationService.showMessage('Se han guardado los cambios')
                this.$deposits.update(values => {
                    values.splice(index, 1)
                    return values
                })
            })
        }
    }

    onAttachFile(fileType: SuretyFileType) {
        const data: DialogAttachSuretiesData = {
            fileType,
            suretyId: this.suretyId
        }

        this.matDialog.open(DialogAttachSuretiesComponent, {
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
            surety.financierId = financier.id
            surety.tenderId = tender.id
            surety.assignedUserId = assignedUser?.id
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.suretiesService.update(surety, this.suretyId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage('Se han guardado los cambios')
                    this.router.navigate(['/sureties'])
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
