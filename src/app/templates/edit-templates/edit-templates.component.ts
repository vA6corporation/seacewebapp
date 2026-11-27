import { Component, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { DialogSearchBeneficiariesComponent } from '../../beneficiaries/dialog-search-beneficiaries/dialog-search-beneficiaries.component'
import { DialogSearchBusinessesComponent } from '../../businesses/dialog-search-businesses/dialog-search-businesses.component'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { TemplatesService } from '../templates.service'
import { DialogCreateGuarantiesComponent } from '../dialog-create-guaranties/dialog-create-guaranties.component'
import { GuaranteeModel } from '../guarantee.model'
import { DialogEditGuarantiesComponent } from '../dialog-edit-guaranties/dialog-edit-guaranties.component'
import { PartnershipItemModel } from '../../partnerships/partnership-item.model'
import { DialogSearchPartnershipsComponent } from '../../partnerships/dialog-search-partnerships/dialog-search-partnerships.component'

@Component({
    selector: 'app-edit-templates',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './edit-templates.component.html',
    styleUrls: ['./edit-templates.component.sass']
})
export class EditTemplatesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly templatesService = inject(TemplatesService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        nomenclature: ['', Validators.required],
        objectDescription: ['', Validators.required],
        startAt: ['', Validators.required],
        executionPlace: ['', Validators.required],
        baseBudget: ['', Validators.required],
        awardedAmount: ['', Validators.required],
        daysLimit: ['', Validators.required],
        partnership: this.formBuilder.group({
            id: null,
            name: '',
        }),
        business: this.formBuilder.group({
            id: [null, Validators.required],
            name: ['', Validators.required],
        }),
        beneficiary: this.formBuilder.group({
            id: [null, Validators.required],
            name: ['', Validators.required],
        }),
    })
    $guaranties = signal<GuaranteeModel[]>([])
    $partnershipItems = signal<PartnershipItemModel[]>([])
    $isLoading = signal<boolean>(false)
    private templateId: number = 0

    ngOnInit() {
        this.navigationService.setTitle('Editar formato')

        this.templateId = this.activatedRoute.snapshot.params['templateId']
        this.navigationService.loadBarStart()
        this.templatesService.getTemplateById(this.templateId).subscribe(template => {
            this.navigationService.loadBarFinish()
            this.formGroup.patchValue(template)
            this.$guaranties.set(template.guaranties)
            this.$partnershipItems.set(template.partnership?.partnershipItems || [])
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
            if (beneficiary) {
                this.formGroup.patchValue({ beneficiary })
            }
        })
    }

    onDialogCreateGuaranties() {
        const dialogRef = this.matDialog.open(DialogCreateGuarantiesComponent, {
            width: '600px',
            position: { top: '20px' },
        })

        dialogRef.afterClosed().subscribe(guarantee => {
            if (guarantee) {
                this.$guaranties.update(values => [...values, guarantee])
            }
        })
    }

    onRemoveGuarantee(index: number) {
        this.$guaranties.update(values => {
            values.splice(index, 1)
            return values
        })
    }

    onDialogEditGuarantee(guarantee: GuaranteeModel, index: number) {
        const dialogRef = this.matDialog.open(DialogEditGuarantiesComponent, {
            width: '600px',
            position: { top: '20px' },
            data: guarantee
        })

        dialogRef.afterClosed().subscribe(guarantee => {
            if (guarantee) {
                this.$guaranties.update(values => values.map((item, i) => index === i ? guarantee : item))
            }
        })
    }

    onDialogSearchPartnerships() {
        const dialogRef = this.matDialog.open(DialogSearchPartnershipsComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(partnership => {
            if (partnership) {
                const { business, partnershipItems } = partnership
                this.$partnershipItems.set(partnershipItems)
                this.formGroup.patchValue({ business })
                this.formGroup.patchValue({ partnership })
            }
        })
    }

    async onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            const { business, partnership, beneficiary, ...template } = this.formGroup.value
            template.businessId = business.id
            template.partnershipId = partnership.id
            template.beneficiaryId = beneficiary.id
            if (partnership.id && !this.$partnershipItems().length) {
                this.navigationService.showMessage('El consorcio debe tener almenos 1 consorciado')
                this.navigationService.loadBarFinish()
                this.$isLoading.set(false)
                return
            }
            this.templatesService.update(template, this.$guaranties(), this.templateId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/templates'])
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
