import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms'
import { MatDialog } from '@angular/material/dialog'
import { Router, RouterModule } from '@angular/router'
import { DialogIncomesComponent } from '../dialog-incomes/dialog-incomes.component'
import { IncomeModel } from '../income.model'
import { ShareholdersService } from '../shareholders.service'
import { NavigationService } from '../../navigation/navigation.service'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-create-shareholders',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
    templateUrl: './create-shareholders.component.html',
    styleUrls: ['./create-shareholders.component.sass']
})
export class CreateShareholdersComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly shareholdersService = inject(ShareholdersService)
    private readonly navigationService = inject(NavigationService)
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

    incomes: IncomeModel[] = []

    ngOnInit() {
        this.navigationService.setTitle('Nuevo accionista')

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
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.shareholdersService.create(this.formGroup.value).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/shareholders'])
                    this.navigationService.showMessage('Registrador correctamente')
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

    onRemoveProperty(index: number) {
        // this.properties.splice(index, 1)
    }

    onRemoveMovableProperty(index: number) {
        // this.movableProperties.splice(index, 1)
    }

    onDialogProperties() {
        // const dialogRef = this.matDialog.open(DialogPropertiesComponent, {
        //     width: '600px',
        //     position: { top: '20px' }
        // })

        // dialogRef.afterClosed().subscribe(property => {
        //     if (property) {
        //         this.properties.push(property)
        //     }
        // })
    }

    onDialogIncomes() {
        const dialogRef = this.matDialog.open(DialogIncomesComponent, {
            width: '600px',
            position: { top: '20px' }
        })

        dialogRef.afterClosed().subscribe(income => {
            if (income) {
                this.incomes.push(income)
            }
        })
    }

    onRemoveIncome(index: number) {
        this.incomes.splice(index, 1)
    }

    onDialogMovableProperties() {
        // const dialogRef = this.matDialog.open(DialogMovablePropertiesComponent, {
        //     width: '600px',
        //     position: { top: '20px' }
        // })

        // dialogRef.afterClosed().subscribe(movableProperty => {
        //     if (movableProperty) {
        //         this.movableProperties.push(movableProperty)
        //     }
        // })
    }

    onRemoveInvestment(index: number) {
        // this.investments.splice(index, 1)
    }

    onDialogInvestments() {
        // const dialogRef = this.matDialog.open(DialogInvestmentsComponent, {
        //     width: '600px',
        //     position: { top: '20px' }
        // })

        // dialogRef.afterClosed().subscribe(investment => {
        //     if (investment) {
        //         this.investments.push(investment)
        //     }
        // })
    }

}
