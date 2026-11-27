import { Component, inject } from '@angular/core'
import { NavigationService } from '../navigation/navigation.service'

@Component({
    selector: 'app-home',
    imports: [],
    templateUrl: './home.component.html',
    styleUrl: './home.component.sass'
})
export class HomeComponent {

    private readonly navigationService = inject(NavigationService)

    ngOnInit() {
        this.navigationService.setTitle('LicitaMAS')
    }

}
