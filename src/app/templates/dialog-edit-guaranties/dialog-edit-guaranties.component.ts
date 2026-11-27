import { Component, Inject, inject } from '@angular/core'
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms'
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog'
import { MaterialModule } from '../../material.module'
import { GuaranteeModel } from '../guarantee.model'

@Component({
    selector: 'app-dialog-edit-guaranties',
    imports: [MaterialModule, ReactiveFormsModule],
    templateUrl: './dialog-edit-guaranties.component.html',
    styleUrls: ['./dialog-edit-guaranties.component.sass']
})
export class DialogEditGuarantiesComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly guarantee: GuaranteeModel = inject(MAT_DIALOG_DATA)
    private readonly dialogRef = inject(MatDialogRef)

    formGroup: FormGroup = this.formBuilder.group({
        guaranteeType: 'GAMF',
        startAt: ['', Validators.required],
        endAt: ['', Validators.required],
        daysLimit: ['', Validators.required],
        amount: ['', Validators.required],
        currencyCode: 'PEN'
    })

    ngOnInit() {
        this.formGroup.patchValue(this.guarantee)
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.dialogRef.close(this.formGroup.value)
        }
    }

}
