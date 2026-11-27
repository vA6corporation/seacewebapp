import { Component, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { HttpErrorResponse } from '@angular/common/http'
import { FormGroup, FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { IncomeModel } from '../income.model'
import { ShareholdersService } from '../shareholders.service'
import { MatDialog } from '@angular/material/dialog'
import { DialogCreateShareholderImmovablesComponent } from '../../shareholders/dialog-create-shareholder-immovables/dialog-create-shareholder-immovables.component'
import { DialogCreateShareholderMovablesComponent } from '../../shareholders/dialog-create-shareholder-movables/dialog-create-shareholder-movables.component'
import { DialogCreateShareholderIncomesComponent } from '../../shareholders/dialog-create-shareholder-incomes/dialog-create-shareholder-incomes.component'

@Component({
    selector: 'app-edit-shareholders',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './edit-shareholders.component.html',
    styleUrls: ['./edit-shareholders.component.sass']
})
export class EditShareholdersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly shareholdersService = inject(ShareholdersService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    formGroup: FormGroup = this.formBuilder.group({
        documentType: ['', Validators.required],
        document: ['', Validators.required],
        name: ['', Validators.required],
        email: '',
        nationality: ['', Validators.required],
        gender: '',
        maritalStatus: '',
        separateProperty: false,
        academicDegree: '',
        percent: ['', Validators.required],
        phone: '',
        birthDate: null,

        countryOrigin: '',
        addressResidence: '',
        countryResidence: '',
        districtResidence: '',
        provinceResidence: '',
        departmentResidence: '',
        rentalPriceResidence: null,

        isPep: false,
        isFamilyPep: false,
        pepInstitution: '',
        pepPosition: '',

        // Spouse
        spouseDocumentType: '',
        spouseDocument: '',
        spouseName: '',
        spouseNationality: '',
        spouseMaritalStatus: '',
        spouseBirthDate: null,
        spouseProfessionOccupation: '',
        spouseGender: '',
    })
    $isLoading = signal<boolean>(false)
    maxlength: number = 11

    shareholderImmovables: any[] = []
    shareholderMovables: any[] = []
    shareholderIncomes: any[] = []
    private shareholderId: number = 0

    ngOnInit() {
        this.navigationService.setTitle('Editar accionista')

        this.formGroup.get('documentType')?.valueChanges.subscribe(value => {
            switch (value) {
                case 'RUC':
                    this.formGroup.get('documento')?.setValidators([Validators.required, Validators.minLength(11), Validators.maxLength(11)])
                    this.maxlength = 11
                    break
                case 'DNI':
                    this.formGroup.get('documento')?.setValidators([Validators.required, Validators.minLength(8), Validators.maxLength(8)])
                    this.maxlength = 8
                    break
            }
            this.formGroup.get('documento')?.updateValueAndValidity()
        })

        this.formGroup.get('documentTypeSpouse')?.valueChanges.subscribe(value => {
            switch (value) {
                case 'RUC':
                    this.formGroup.get('documentoSpouse')?.setValidators([Validators.required, Validators.minLength(11), Validators.maxLength(11)])
                    this.maxlength = 11
                    break
                case 'DNI':
                    this.formGroup.get('documentoSpouse')?.setValidators([Validators.required, Validators.minLength(8), Validators.maxLength(8)])
                    this.maxlength = 8
                    break
            }
            this.formGroup.get('documentoSpouse')?.updateValueAndValidity()
        })

        this.shareholderId = this.activatedRoute.snapshot.params['shareholderId']
        this.shareholdersService.getShareholdersById(this.shareholderId).subscribe(shareholder => {
            this.formGroup.patchValue(shareholder)
            this.shareholderImmovables = shareholder.shareholderImmovables
            this.shareholderMovables = shareholder.shareholderMovables
            this.shareholderIncomes = shareholder.shareholderIncomes
        })

    }

    onRemoveShareholderImmovable(index: number) {
        this.shareholderImmovables.splice(index, 1)
    }

    onRemoveShareholderMovable(index: number) {
        this.shareholderMovables.splice(index, 1)
    }

    onRemoveShareholderIncome(index: number) {
        this.shareholderIncomes.splice(index, 1)
    }

    onDialogCreateShareholderImmovables() {
        const dialogRef = this.matDialog.open(DialogCreateShareholderImmovablesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(shareholderImmovable => {
            if (shareholderImmovable) {
                this.shareholderImmovables.push(shareholderImmovable)
            }
        })
    }

    onDialogCreateShareholderMovables() {
        const dialogRef = this.matDialog.open(DialogCreateShareholderMovablesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(shareholderMovable => {
            if (shareholderMovable) {
                this.shareholderMovables.push(shareholderMovable)
            }
        })
    }

    onDialogCreateShareholderIncomes() {
        const dialogRef = this.matDialog.open(DialogCreateShareholderIncomesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(shareholderIncome => {
            if (shareholderIncome) {
                this.shareholderIncomes.push(shareholderIncome)
            }
        })
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.shareholdersService.update(this.formGroup.value, this.shareholderImmovables, this.shareholderMovables, this.shareholderIncomes, this.shareholderId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/shareholders'])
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
