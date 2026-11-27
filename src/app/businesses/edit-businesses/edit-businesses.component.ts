import { Component, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { Subscription } from 'rxjs'
import { DialogCreateExperiencesComponent } from '../../experiences/dialog-create-experiences/dialog-create-experiences.component'
import { DialogEditExperiencesComponent } from '../../experiences/dialog-edit-experiences/dialog-edit-experiences.component'
import { ExperienceModel } from '../../experiences/experience.model'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { DialogSearchShareholdersComponent } from '../../shareholders/dialog-search-shareholders/dialog-search-shareholders.component'
import { ShareholderItemModel } from '../../shareholders/shareholder-item.model'
import { UserModel } from '../../users/user.model'
import { UsersService } from '../../users/users.service'
import { BusinessesService } from '../businesses.service'
import { MovableModel } from '../../movables/movable.model'
import { ImmovableModel } from '../../immovables/immovable.model'
import { DialogCreateMovablesComponent } from '../../movables/dialog-create-movables/dialog-create-movables.component'
import { DialogCreateImmovablesComponent } from '../../immovables/dialog-create-immovables/dialog-create-immovables.component'

@Component({
    selector: 'app-edit-businesses',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './edit-businesses.component.html',
    styleUrl: './edit-businesses.component.sass'
})
export class EditBusinessesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly businessesService = inject(BusinessesService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly usersService = inject(UsersService)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        assignedUserId: ['', Validators.required],
        document: ['', Validators.required],
        name: ['', Validators.required],
        email: ['', [Validators.required, Validators.email]],
        phone: '',
        observation: '',

        countryOrigin: '',
        districtOrigin: '',
        provinceOrigin: '',
        departmentOrigin: '',
        addressOrigin: '',

        countryResidence: '',
        districtResidence: '',
        provinceResidence: '',
        departmentResidence: '',
        addressResidence: '',

        electronicDeparture: '',
        registryArea: '',
        publicDeed: '',

        inscriptionAt: '',
        turnOfBusiness: '',
        sourcesOfIncome: '',
        countrySource: '',
        amountUse: null,
        uif: '',
        hasComplianceOfficer: '',
        managementManualLaft: '',
        codeEthicsConduct: '',
        carryReviewClients: '',
        madeMakeInvestments: '',
        companyEverBeenInvestigated: '',
        osceRegister: '',
        osceHiring: '',
        osceExpiration: '',
        osceCertifiedDate: '',
        osceObservation: '',

        representativeGender: '',
        representativeDocumentType: '',
        representativeDocument: '',
        representativeName: '',
        representativeStudies: '',
        representativeEmail: '',
        representativeCountryOrigin: '',
        representativeNationality: '',
        representativeCountryResidence: '',
        representativeDistrictResidence: '',
        representativeProvinceResidence: '',
        representativeDepartmentResidence: '',
        representativeAddressResidence: '',
        representativeLivingPlaceType: '',
        representativeLivingPlaceTypeIsPay: '',
        representativeLivingPlacePrice: null,
        representativePhone: '',
        representativeMaritalStatus: '',
        representativeProfessionOccupation: '',
        representativePosition: '',
        representativeYearsOfService: null,
        representativeSalary: null,
        representativeIsPep: false,
        representativeIsFamilyPep: false,
        representativePepInstitution: '',
        representativePepPosition: '',
        representativePepCrimeStatus: '',
        representativePepCrime: '',
        representativePepCrimeYear: '',
        representativePropertyRegime: '',
        representativeBirthDate: '',

        representativeSpouseGender: '',
        representativeSpouseDocumentType: '',
        representativeSpouseDocument: '',
        representativeSpouseName: '',
        representativeSpouseNationality: '',
        representativeSpouseMaritalStatus: '',
        representativeSpouseBirthDate: '',
        representativeSpouseProfessionOccupation: '',
    })
    $isLoading = signal<boolean>(false)
    $users = signal<UserModel[]>([])
    $experiences = signal<ExperienceModel[]>([])
    $movables = signal<MovableModel[]>([])
    $immovables = signal<ImmovableModel[]>([])
    $shareholderItems = signal<ShareholderItemModel[]>([])
    private businessId: number = 0

    private handleUsers$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleUsers$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Editar empresa')

        this.businessId = this.activatedRoute.snapshot.params['businessId']
        this.navigationService.loadBarStart()
        this.businessesService.getBusinessById(this.businessId).subscribe(business => {
            this.navigationService.loadBarFinish()
            this.formGroup.patchValue(business)
            this.$shareholderItems.set(business.shareholderItems)
            this.$experiences.set(business.experiences)
            this.$immovables.set(business.immovables)
            this.$movables.set(business.movables)
        })

        this.handleUsers$ = this.usersService.handleUsers().subscribe(users => {
            this.$users.set(users)
        })
    }

    onDialogSearchShareholders() {
        const dialogRef = this.matDialog.open(DialogSearchShareholdersComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(shareholder => {
            if (shareholder) {
                const shareholderItem = {
                    shareholderId: shareholder.id,
                    shareholder
                }
                this.$shareholderItems.update(values => [...values, shareholderItem])
            }
        })
    }

    onRemoveShareholder(index: number) {
        this.$shareholderItems.update(values => {
            values.splice(index, 1)
            return values
        })
    }

    onRemoveMovable(index: number) {
        this.$movables.update(values => {
            values.splice(index, 1)
            return values
        })
    }

    onRemoveImmovable(index: number) {
        this.$immovables.update(values => {
            values.splice(index, 1)
            return values
        })
    }

    onDialogCreateExperiences() {
        const dialogRef = this.matDialog.open(DialogCreateExperiencesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(experience => {
            if (experience) {
                this.$experiences.update(values => [...values, experience])
            }
        })
    }

    onDialogCreateMovables() {
        const dialogRef = this.matDialog.open(DialogCreateMovablesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(movable => {
            if (movable) {
                this.$movables.update(values => [...values, movable])
            }
        })
    }

    onDialogCreateImmovables() {
        const dialogRef = this.matDialog.open(DialogCreateImmovablesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(immovable => {
            if (immovable) {
                this.$immovables.update(values => [...values, immovable])
            }
        })
    }

    onDialogEditExperiences(experience: ExperienceModel, index: number) {
        const dialogRef = this.matDialog.open(DialogEditExperiencesComponent, {
            width: '600px',
            position: { top: '20px' },
            data: experience
        })

        dialogRef.afterClosed().subscribe(experience => {
            if (experience) {
                this.$experiences.update(values => {
                    values.splice(index, 1, experience)
                    return values
                })
            }
        })
    }

    onDeleteExperience(index: number) {
        const ok = confirm('Estas seguro de aliminar?...')
        if (ok) {
            this.$experiences.update(values => {
                values.splice(index, 1)
                return values
            })
        }
    }

    onSubmit() {
        if (this.formGroup.valid) {
            const business = this.formGroup.value
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.businessesService.update(this.formGroup.value, this.$experiences(), this.$shareholderItems(), this.$immovables(), this.$movables(), this.businessId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage('Se han guardado los cambios')
                    this.router.navigate(['/businesses'])
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
