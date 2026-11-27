import { Component } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { TendersComponent } from '../tenders/tenders.component'
import { DeletedTendersComponent } from '../deleted-tenders/deleted-tenders.component'

@Component({
    selector: 'app-index-tenders',
    imports: [MaterialModule, TendersComponent, DeletedTendersComponent],
    templateUrl: './index-tenders.component.html',
    styleUrl: './index-tenders.component.sass',
})
export class IndexTendersComponent {}
