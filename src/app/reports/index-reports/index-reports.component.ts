import { Component } from '@angular/core'
import { MaterialModule } from '../../material.module'
import { AdjudicateReportsComponent } from '../adjudicate-reports/adjudicate-reports.component'

@Component({
    selector: 'app-index-reports',
    imports: [MaterialModule, AdjudicateReportsComponent],
    templateUrl: './index-reports.component.html',
    styleUrl: './index-reports.component.sass'
})
export class IndexReportsComponent {

}
