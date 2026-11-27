import { Component } from '@angular/core';
import { MaterialModule } from '../../material.module'
import { SuretiesComponent } from '../sureties/sureties.component'
import { DeletedSuretiesComponent } from '../deleted-sureties/deleted-sureties.component'

@Component({
    selector: 'app-index-sureties',
    imports: [MaterialModule, SuretiesComponent, DeletedSuretiesComponent],
    templateUrl: './index-sureties.component.html',
    styleUrl: './index-sureties.component.sass',
})
export class IndexSuretiesComponent {}
