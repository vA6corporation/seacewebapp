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
import { DialogSearchFinanciersComponent } from '../../financiers/dialog-search-financiers/dialog-search-financiers.component'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { DialogSearchPartnershipsComponent } from '../../partnerships/dialog-search-partnerships/dialog-search-partnerships.component'
import { PartnershipModel } from '../../partnerships/partnership.model'
import { TenderModel } from '../../tenders/tender.model'
import { TendersService } from '../../tenders/tenders.service'
import { FideicomisosService } from '../fideicomisos.service'
import { UserModel } from '../../users/user.model'
import { FideicomisoFileType } from '../fideicomiso-node.model'
import { DialogAttachFideicomisosComponent, DialogAttachFideicomisosData } from '../dialog-attach-fideicomisos/dialog-attach-fideicomisos.component'

@Component({
    selector: 'app-edit-fideicomisos',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './edit-fideicomisos.component.html',
    styleUrl: './edit-fideicomisos.component.sass'
})
export class EditFideicomisosComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly fideicomisosService = inject(FideicomisosService)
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
    })
    $assignedUser = signal<UserModel | null>(null)
    $tender = signal<TenderModel | null>(null)
    $business = signal<BusinessModel | null>(null)
    $partnership = signal<PartnershipModel | null>(null)
    $beneficiary = signal<BeneficiaryModel | null>(null)
    $isLoading = signal<boolean>(false)
    fideicomisoFileType = FideicomisoFileType
    fideicomisoId: string = ''

    ngOnInit() {
        this.fideicomisoId = this.activatedRoute.snapshot.params['fideicomisoId']
        this.fideicomisosService.getFideicomisoById(this.fideicomisoId).subscribe(fideicomiso => {
            this.navigationService.setTitle('Editar fideicomiso')

            this.formGroup.patchValue(fideicomiso)

            this.tendersService.getTenderById(fideicomiso.tenderId).subscribe(tender => {
                this.$tender.set(tender)
                this.$business.set(tender.business)
                this.$partnership.set(tender.partnership)
                this.$beneficiary.set(tender.beneficiary)
                this.$assignedUser.set(tender.assignedUser)
            })
        })
    }

    onAttachFileLocal(fileType: FideicomisoFileType) {
        const data: DialogAttachFideicomisosData = {
            fileType,
            fideicomisoId: this.fideicomisoId
        }

        this.matDialog.open(DialogAttachFideicomisosComponent, {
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
            const { financier, ...fideicomiso } = this.formGroup.value
            fideicomiso.partnershipId = partnership?.id
            fideicomiso.businessId = business?.id
            fideicomiso.beneficiaryId = beneficiary?.id
            fideicomiso.financierId = financier.id
            fideicomiso.tenderId = tender.id
            fideicomiso.assignedUserId = assignedUser?.id
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.fideicomisosService.update(fideicomiso, this.fideicomisoId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage('Se han guardado los cambios')
                    this.router.navigate(['/fideicomisos'])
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
