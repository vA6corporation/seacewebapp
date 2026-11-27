import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { ActivatedRoute, Router, RouterModule } from '@angular/router'
import { NavigationService } from '../../navigation/navigation.service'
import { ColorsService } from '../colors.service'
import { MaterialModule } from '../../material.module'
import { CommonModule } from '@angular/common'
import { Subscription } from 'rxjs'

@Component({
  selector: 'app-edit-colors',
  imports: [MaterialModule, ReactiveFormsModule, RouterModule, CommonModule],
  templateUrl: './edit-colors.component.html',
  styleUrl: './edit-colors.component.sass'
})
export class EditColorsComponent {

    constructor(
        private readonly navigationService: NavigationService,
        private readonly colorsService: ColorsService,
        private readonly activatedRoute: ActivatedRoute,
        private readonly router: Router,
    ) { }

    private readonly formBuilder = inject(FormBuilder)

    formGroup: FormGroup = this.formBuilder.group({
        name: ['', Validators.required],
        code: '',
    })
    $isLoading = signal<boolean>(false)
    private colorId: number = 0

    ngOnInit() {
        this.navigationService.setTitle('Editar color')
        this.colorId = this.activatedRoute.snapshot.params['colorId']

        this.colorsService.getColorById(this.colorId).subscribe(color => {
            this.formGroup.patchValue(color)
        })
    }

    onSubmit() {
        if (this.formGroup.valid) {
            this.$isLoading.set(true)
            this.navigationService.loadBarStart()
            this.colorsService.update(this.formGroup.value, this.colorId).subscribe({
                next: () => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.router.navigate(['/colors'])
                    this.navigationService.showMessage('Se han guardado los cambios')
                    this.colorsService.loadColors()
                }, error: (error: HttpErrorResponse) => {
                    this.$isLoading.set(false)
                    this.navigationService.loadBarFinish()
                    this.navigationService.showMessage(error.error.message)
                }
            })
        }
    }

}
