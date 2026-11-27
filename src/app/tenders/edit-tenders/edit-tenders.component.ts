import { Component, inject, signal } from '@angular/core'
import { TendersService } from '../tenders.service'
import { NavigationService } from '../../navigation/navigation.service'
import { AuthService } from '../../auth/auth.service'
import { UsersService } from '../../users/users.service'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { UserModel } from '../../users/user.model'
import { Subscription } from 'rxjs'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { DialogSearchBeneficiariesComponent } from '../../beneficiaries/dialog-search-beneficiaries/dialog-search-beneficiaries.component'
import { DialogSearchBusinessesComponent } from '../../businesses/dialog-search-businesses/dialog-search-businesses.component'
import { DialogSearchPartnershipsComponent } from '../../partnerships/dialog-search-partnerships/dialog-search-partnerships.component'
import { DialogAttachTendersComponent, DialogAttachTendersData } from '../dialog-attach-tenders/dialog-attach-tenders.component'

@Component({
    selector: 'app-edit-tenders',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './edit-tenders.component.html',
    styleUrl: './edit-tenders.component.sass'
})
export class EditTendersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly usersService = inject(UsersService)
    private readonly tendersService = inject(TendersService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly authService = inject(AuthService)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        nomenclature: ['', Validators.required],
        objectDescription: ['', Validators.required],
        awardedAmount: ['', Validators.required],
        observation: '',
        startAt: [null, Validators.required],
        assignedUserId: [null, Validators.required],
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
    $isLoading = signal<boolean>(false)
    $users = signal<UserModel[]>([])
    user: UserModel | null = null
    tenderId: any = ''
    code: string = ''

    private handleAuth$: Subscription = new Subscription()
    private handleUsers$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleAuth$.unsubscribe()
        this.handleUsers$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Editar obra')

        this.tenderId = this.activatedRoute.snapshot.params['tenderId']

        this.navigationService.loadBarStart()
        this.tendersService.getTenderById(this.tenderId).subscribe(tender => {
            this.code = tender.code
            this.navigationService.loadBarFinish()
            this.formGroup.patchValue(tender)
        })

        this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
            this.user = auth.user
        })

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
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

    onAttachFile(fileType: string) {
        const data: DialogAttachTendersData = {
            fileType,
            tenderId: this.tenderId
        }

        this.matDialog.open(DialogAttachTendersComponent, {
            position: { top: '20px' },
            maxWidth: '80vw',
            data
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

    onDialogSearchPartnerships() {
        const dialogRef = this.matDialog.open(DialogSearchPartnershipsComponent, {
            width: '600px',
            position: { top: '20px' }
        });

        dialogRef.afterClosed().subscribe(partnership => {
            if (partnership) {
                const { business } = partnership
                this.formGroup.patchValue({ business: business || {} })
                this.formGroup.patchValue({ partnership: partnership || {} })
            }
        })
    }

    async onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            const { business, partnership, beneficiary, ...construction } = this.formGroup.value
            construction.businessId = business.id
            construction.partnershipId = partnership.id
            construction.beneficiaryId = beneficiary.id
            this.tendersService.update(construction, this.tenderId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/tenders'])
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
