import { Component, inject, signal } from '@angular/core'
import { TendersService } from '../tenders.service'
import { NavigationService } from '../../navigation/navigation.service'
import { UsersService } from '../../users/users.service'
import { AuthService } from '../../auth/auth.service'
import { TemplatesService } from '../../templates/templates.service'
import { ActivatedRoute, Router, RouterModule, Params } from '@angular/router'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { lastValueFrom, Subscription } from 'rxjs'
import { UserModel } from '../../users/user.model'
import { MatDialog } from '@angular/material/dialog'
import { HttpErrorResponse } from '@angular/common/http'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { DialogSearchBusinessesComponent } from '../../businesses/dialog-search-businesses/dialog-search-businesses.component'
import { DialogSearchBeneficiariesComponent } from '../../beneficiaries/dialog-search-beneficiaries/dialog-search-beneficiaries.component'
import { DialogSearchPartnershipsComponent } from '../../partnerships/dialog-search-partnerships/dialog-search-partnerships.component'
import { FileModel } from '../../file.model'
import { DialogAttachLocalTendersComponent, DialogAttachLocalTendersData } from '../dialog-attach-local-tenders/dialog-attach-local-tenders.component'

@Component({
    selector: 'app-create-tenders',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './create-tenders.component.html',
    styleUrl: './create-tenders.component.sass'
})
export class CreateTendersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly usersService = inject(UsersService)
    private readonly tendersService = inject(TendersService)
    private readonly templatesService = inject(TemplatesService)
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
        startAt: [new Date(), Validators.required],
        assignedUserId: ['', Validators.required],
        partnership: this.formBuilder.group({
            id: null,
            name: null,
        }),
        business: this.formBuilder.group({
            name: ['', Validators.required],
            id: ['', Validators.required],
        }),
        beneficiary: this.formBuilder.group({
            name: ['', Validators.required],
            id: ['', Validators.required],
        }),
    })
    $isLoading = signal<boolean>(false)
    $users = signal<UserModel[]>([])
    params: Params = {}
    user: UserModel | null = null
    fileObject: any = {
        ADVANCE: [],
        PARTNERSHIP: [],
        TENDER: [],
        LEGAL: [],
        BUENAPRO: [],
        NOMBRAMIENTO: [],
        DOCUMENT: []
    }

    months: string[] = [
        'ENERO',
        'FEBRERO',
        'MARZO',
        'ABRIL',
        'MAYO',
        'JUNIO',
        'JULIO',
        'AGOSTO',
        'SEPTIEMBRE',
        'OCTUBRE',
        'NOVIEMBRE',
        'DICIEMBRE',
    ]

    private handleAuth$: Subscription = new Subscription()
    private handleUsers$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleAuth$.unsubscribe()
        this.handleUsers$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Nueva obra')

        this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
            this.user = auth.user
        })

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })

        const templateId = this.activatedRoute.snapshot.queryParams['templateId']
        if (templateId) {
            Object.assign(this.params, { templateId })
            this.navigationService.loadBarStart()
            this.templatesService.getTemplateById(templateId).subscribe(template => {
                this.navigationService.loadBarFinish()
                this.formGroup.patchValue(template)
            })
        }
    }

    onAttachFileLocal(fileType: string) {
        const data: DialogAttachLocalTendersData = {
            fileType,
            files: this.fileObject[fileType]
        }

        this.matDialog.open(DialogAttachLocalTendersComponent, {
            position: { top: '20px' },
            maxWidth: '80vw',
            data
        })
    }

    onDialogSearchBusinesses() {
        const dialogRef = this.matDialog.open(DialogSearchBusinessesComponent, {
            width: '600px',
            position: { top: '20px' }
        });

        dialogRef.afterClosed().subscribe(business => {
            if (business) {
                this.formGroup.patchValue({ business });
            }
        });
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
        })

        dialogRef.afterClosed().subscribe(partnership => {
            if (partnership) {
                const { business } = partnership;
                this.formGroup.patchValue({ business: business || {} });
                this.formGroup.patchValue({ partnership: partnership || {} });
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
            this.tendersService.create(construction, this.params).subscribe({
                next: async tender => {
                    let files: FileModel[] = []

                    files = this.fileObject['ADVANCE']
                    for (const file of files) {
                        const formData = new FormData()
                        formData.append('file', file.file)
                        await lastValueFrom(this.tendersService.uploadFile(formData, 'ADVANCE', tender.id))
                    }

                    files = this.fileObject['PARTNERSHIP']
                    for (const file of files) {
                        const formData = new FormData()
                        formData.append('file', file.file)
                        await lastValueFrom(this.tendersService.uploadFile(formData, 'PARTNERSHIP', tender.id))
                    }

                    files = this.fileObject['TENDER']
                    for (const file of files) {
                        const formData = new FormData()
                        formData.append('file', file.file)
                        await lastValueFrom(this.tendersService.uploadFile(formData, 'TENDER', tender.id))
                    }

                    files = this.fileObject['LEGAL']
                    for (const file of files) {
                        const formData = new FormData()
                        formData.append('file', file.file)
                        await lastValueFrom(this.tendersService.uploadFile(formData, 'LEGAL', tender.id))
                    }

                    files = this.fileObject['BUENAPRO']
                    for (const file of files) {
                        const formData = new FormData()
                        formData.append('file', file.file)
                        await lastValueFrom(this.tendersService.uploadFile(formData, 'BUENAPRO', tender.id))
                    }

                    files = this.fileObject['NOMBRAMIENTO']
                    for (const file of files) {
                        const formData = new FormData()
                        formData.append('file', file.file)
                        await lastValueFrom(this.tendersService.uploadFile(formData, 'NOMBRAMIENTO', tender.id))
                    }

                    files = this.fileObject['DOCUMENT']
                    for (const file of files) {
                        const formData = new FormData()
                        formData.append('file', file.file)
                        await lastValueFrom(this.tendersService.uploadFile(formData, 'DOCUMENT', tender.id))
                    }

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
