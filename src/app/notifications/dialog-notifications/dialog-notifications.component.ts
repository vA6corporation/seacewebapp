import { Component, inject, signal } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { NotificationModel } from '../notification.model'
import { CommonModule } from '@angular/common'
import { NavigationService } from '../../navigation/navigation.service'

@Component({
    selector: 'app-dialog-notifications',
    imports: [MaterialModule, CommonModule],
    templateUrl: './dialog-notifications.component.html',
    styleUrl: './dialog-notifications.component.sass'
})
export class DialogNotificationsComponent {

    readonly notifications: NotificationModel[] = inject(MAT_DIALOG_DATA)
    private readonly navigationService = inject(NavigationService)

    onClickCopy() {
        this.navigationService.showMessage('Copiado al portapapeles')
    }

}
