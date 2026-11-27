import { Component, inject } from '@angular/core'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { environment } from '../../../environments/environment'
import { MaterialModule } from '../../material.module'
import { TemplateModel } from '../template.model'

@Component({
    selector: 'app-dialog-templates',
    imports: [MaterialModule],
    templateUrl: './dialog-templates.component.html',
    styleUrls: ['./dialog-templates.component.sass']
})
export class DialogTemplatesComponent {

    readonly template: TemplateModel = inject(MAT_DIALOG_DATA)

    public baseUrl: string = environment.baseUrl

}
