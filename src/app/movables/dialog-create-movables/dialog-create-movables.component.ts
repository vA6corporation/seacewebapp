import { Component, inject } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialogRef } from '@angular/material/dialog'

@Component({
  selector: 'app-dialog-create-movables',
  imports: [MaterialModule, ReactiveFormsModule],
  templateUrl: './dialog-create-movables.component.html',
  styleUrl: './dialog-create-movables.component.sass'
})
export class DialogCreateMovablesComponent {

    constructor(
        private readonly matDialogRef: MatDialogRef<DialogCreateMovablesComponent>,
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    formGroup: FormGroup = this.formBuilder.group({
        description: ['', Validators.required],
        model: ['', Validators.required],
        year: [null, Validators.required],
        placa: ['', Validators.required],
        serie: ['', Validators.required],
        price: [null, Validators.required],
        assessment: null,
    })

    onSubmit() {
        if (this.formGroup.valid) {
            this.matDialogRef.close(this.formGroup.value)
        }
    }

}
