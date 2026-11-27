import { Component } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { TemplatesComponent } from '../templates/templates.component'
import { DeletedTemplatesComponent } from '../deleted-templates/deleted-templates.component'

@Component({
    selector: 'app-index-templates',
    imports: [MaterialModule, TemplatesComponent, DeletedTemplatesComponent],
    templateUrl: './index-templates.component.html',
    styleUrl: './index-templates.component.sass',
})
export class IndexTemplatesComponent {}
