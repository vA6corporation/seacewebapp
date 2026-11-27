import { Component, inject, signal } from '@angular/core'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { InsurancesService } from '../insurances.service'
import { NavigationService } from '../../navigation/navigation.service'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { MatDialog } from '@angular/material/dialog'
import { TenderModel } from '../../tenders/tender.model'
import { InsuranceModel } from '../insurance.model'
import { Subscription } from 'rxjs'
import { DialogSearchTendersComponent } from '../../tenders/dialog-search-tenders/dialog-search-tenders.component'
import { DialogSearchCustomersComponent } from '../../customers/dialog-search-customers/dialog-search-customers.component'
import { DialogSearchFinanciersComponent } from '../../financiers/dialog-search-financiers/dialog-search-financiers.component'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { InsuranceType } from '../insurance-type.enum'
import { DialogAttachInsurancesComponent, DialogAttachInsurancesData } from '../dialog-attach-insurances/dialog-attach-insurances.component'
import { UsersService } from '../../users/users.service'
import { UserModel } from '../../users/user.model'
import { InsuranceFileType } from '../insurance-node.model'

@Component({
    selector: 'app-edit-insurances',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './edit-insurances.component.html',
    styleUrl: './edit-insurances.component.sass'
})
export class EditInsurancesComponent {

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
    insuranceFileType = InsuranceFileType

    private insuranceId: any = ''
    private insuranceType: string = ''

    private handleUsers$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleUsers$.unsubscribe()
    }

    ngOnInit() {
        this.insuranceId = this.activatedRoute.snapshot.params['insuranceId']
        this.insuranceType = this.activatedRoute.snapshot.queryParams['insuranceType']
        this.formGroup.patchValue({ insuranceType: this.insuranceType })

        this.insurancesService.getInsuranceById(this.insuranceId).subscribe(insurance => {
            this.formGroup.patchValue(insurance)
        })

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })

        switch (this.insuranceType) {
            case InsuranceType.CAR:
                this.navigationService.setTitle('Editar seguro CAR')
                break
            case InsuranceType.TREC:
                this.navigationService.setTitle('Editar seguro TREC')
                break
            case InsuranceType.VEHICULAR:
                this.navigationService.setTitle('Editar seguro VEHICULAR')
                break
            case InsuranceType.SOAT:
                this.navigationService.setTitle('Editar seguro SOAT')
                break
            case InsuranceType.SCTR:
                this.navigationService.setTitle('Editar seguro SCTR')
                break
            case InsuranceType.VIDALEY:
                this.navigationService.setTitle('Editar seguro VIDALEY')
                break
            case InsuranceType.SALUD:
                this.navigationService.setTitle('Editar seguro SALUD')
                break
            case InsuranceType.RC:
                this.navigationService.setTitle('Editar seguro RC')
                break
            case InsuranceType.APERSONALES:
                this.navigationService.setTitle('Editar seguro A. PERSONALES')
                break

            default:
                break
        }
    }

    onAttachFile(fileType: InsuranceFileType) {
        const data: DialogAttachInsurancesData = {
            fileType,
            insuranceId: this.insuranceId
        }

        this.matDialog.open(DialogAttachInsurancesComponent, {
            position: { top: '20px' },
            maxWidth: '80vw',
            data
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
            this.insurancesService.update(insurance, this.insuranceId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage('Se han guardado los cambios')
                    this.navigationService.back()
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
