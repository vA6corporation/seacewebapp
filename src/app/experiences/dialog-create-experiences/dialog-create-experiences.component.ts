import { Component, inject } from '@angular/core'
import { FormArray, FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { MatDialogRef } from '@angular/material/dialog'
import { MaterialModule } from '../../material.module'

@Component({
    selector: 'app-dialog-create-experiences',
    imports: [MaterialModule, ReactiveFormsModule],
    templateUrl: './dialog-create-experiences.component.html',
    styleUrl: './dialog-create-experiences.component.sass'
})
export class DialogCreateExperiencesComponent {

    constructor(
        private readonly dialogRef: MatDialogRef<DialogCreateExperiencesComponent>
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    formArray: FormArray = this.formBuilder.array([])
    formGroup: FormGroup = this.formBuilder.group({
        convener: ['', Validators.required],
        objectDescription: ['', Validators.required],
        objectContract: ['', Validators.required],
        signaturedAt: ['', Validators.required],
        startAt: ['', Validators.required],
        endAt: ['', Validators.required],
        location: ['', Validators.required],
        price: ['', Validators.required],
        daysLimit: ['', Validators.required],
        advancedPercent: ['', Validators.required],
        partnershipName: '',
        partnershipParticipationPercent: null,
        experiencePartnerships: this.formArray,
        isCompleted: false,
        isOperator: false,
    })

    ngOnInit() {
        this.dialogRef.disableClose = true
    }

    onAddExperiencePartnership() {
        const experiencePartnership = this.formBuilder.group({
            name: ['', Validators.required],
            participationPercent: ['', Validators.required],
        })
        this.formArray.push(experiencePartnership)
    }

    onDeleteExperiencePartnership(index: number) {
        this.formArray.removeAt(index)
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.dialogRef.close(this.formGroup.value)
        }
    }

}
