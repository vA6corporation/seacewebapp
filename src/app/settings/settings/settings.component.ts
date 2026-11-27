import { Component, inject, signal } from '@angular/core'
import { CommonModule } from '@angular/common'
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms'
import { RouterModule } from '@angular/router'
import { Subscription } from 'rxjs'
import { environment } from '../../../environments/environment'
import { MaterialModule } from '../../material.module'
import { NavigationService } from '../../navigation/navigation.service'
import { SettingsService } from '../settings.service'
import { GroupModel } from '../../groups/group.model'
import { AuthService } from '../../auth/auth.service'

@Component({
    selector: 'app-settings',
    imports: [MaterialModule, RouterModule, ReactiveFormsModule, CommonModule],
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.sass']
})
export class SettingsComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly settingsService = inject(SettingsService)
    private readonly authService = inject(AuthService)

    formGroup: FormGroup = this.formBuilder.group({
        group: this.formBuilder.group({
            name: ['', Validators.required],
            phone: ['', Validators.required],
            planType: ['', Validators.required]
        })
    })
    $isLoading = signal<boolean>(false)
    disableUpdateStock = false
    baseUrl = environment.baseUrl
    group: GroupModel = new GroupModel()
    groupId: number = 0

    private handlePriceLists$: Subscription = new Subscription()
    private handleAuth$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handlePriceLists$.unsubscribe()
        this.handleAuth$.unsubscribe()
    }

    ngOnInit() {
        this.navigationService.setTitle('Ajustes')
        this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
            this.groupId = auth.group.id
            this.settingsService.getGroupById(this.groupId).subscribe(group => {
                this.group = group
                this.formGroup.patchValue({ group })
            })
        })
    }

    downloadFile(url: string, fileName: string) {
        const link = document.createElement("a")
        link.download = fileName
        link.href = url
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    onSubmit() {
        if (this.formGroup.valid) {
            const { group } = this.formGroup.value
            this.navigationService.loadBarStart()
            this.$isLoading.set(true)
            this.settingsService.update(group, this.groupId).subscribe(() => {
                this.navigationService.loadBarFinish()
                this.navigationService.showMessage('Se han guardado los cambios')
                setTimeout(() => {
                    location.reload()
                }, 2000)
            })
        }
    }

}
