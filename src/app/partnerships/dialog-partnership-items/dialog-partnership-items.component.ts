import { Component, Inject, inject } from '@angular/core'
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms'
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog'
import { BusinessModel } from '../../businesses/business.model'
import { MaterialModule } from '../../material.module'

@Component({
    selector: 'app-dialog-partnership-items',
    imports: [MaterialModule, ReactiveFormsModule],
    templateUrl: './dialog-partnership-items.component.html',
    styleUrls: ['./dialog-partnership-items.component.sass']
})
export class DialogPartnershipItemsComponent {

    constructor(
        @Inject(MAT_DIALOG_DATA)
        private readonly business: BusinessModel,
        private readonly dialogRef: MatDialogRef<DialogPartnershipItemsComponent>,
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    formGroup: FormGroup = this.formBuilder.group({
        percent: ['', Validators.required]
    })

    onSubmit() {
        if (this.formGroup.valid) {
            const { percent } = this.formGroup.value
            this.dialogRef.close({
                business: this.business,
                businessId: this.business.id,
                percent
            })
        }
    }

}
