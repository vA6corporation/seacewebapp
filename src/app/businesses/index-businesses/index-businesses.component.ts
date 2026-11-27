import { Component } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { BusinessesComponent } from '../businesses/businesses.component'
import { DeletedBusinessesComponent } from '../deleted-businesses/deleted-businesses.component'

@Component({
    selector: 'app-index-businesses',
    imports: [MaterialModule, BusinessesComponent, DeletedBusinessesComponent],
    templateUrl: './index-businesses.component.html',
    styleUrl: './index-businesses.component.sass'
})
export class IndexBusinessesComponent {

}
