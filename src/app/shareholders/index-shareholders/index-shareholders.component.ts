import { Component } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { ShareholdersComponent } from '../shareholders/shareholders.component'
import { DeletedShareholdersComponent } from '../deleted-shareholders/deleted-shareholders.component'

@Component({
    selector: 'app-index-shareholders',
    imports: [MaterialModule, ShareholdersComponent, DeletedShareholdersComponent],
    templateUrl: './index-shareholders.component.html',
    styleUrl: './index-shareholders.component.sass',
})
export class IndexShareholdersComponent {}
