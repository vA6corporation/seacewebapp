import { Component, ElementRef, EventEmitter, Output, ViewChild, inject, signal } from '@angular/core'
import { Subscription } from 'rxjs'
import { NavigationService } from '../navigation.service'
import { MaterialModule } from '../../material.module'
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms'
import { AuthService } from '../../auth/auth.service'
import { SuretiesService } from '../../sureties/sureties.service'
import { RouterModule } from '@angular/router'

@Component({
    selector: 'app-toolbar',
    imports: [MaterialModule, ReactiveFormsModule, RouterModule],
    templateUrl: './toolbar.component.html',
    styleUrl: './toolbar.component.sass'
})
export class ToolbarComponent {

    private readonly formBuilder = inject(FormBuilder)
    private readonly navigationService = inject(NavigationService)
    private readonly authService = inject(AuthService)
    private readonly suretiesService = inject(SuretiesService)

    formGroup: FormGroup = this.formBuilder.group({
        key: '',
    })
    @Output()
    sidenavToggle = new EventEmitter<void>()
    @ViewChild('inputKey')
    inputKey!: ElementRef<HTMLInputElement> | null
    $title = signal<string>('LicitaMAS')
    $isLoadBar = signal<boolean>(true)
    menus: any[] = []
    buttons: any[] = []
    $isShowSearch = signal<boolean>(false)
    $isShowInputSearch = signal<boolean>(false)
    $groupId = signal<number>(0)
    $isDebtor = signal<boolean>(false)
    $isAuth = signal<boolean>(false)
    $isMainScreen = signal<boolean>(false)
    $countRenovationSureties = signal<number>(0)

    private handleCountRenovationSureties$: Subscription = new Subscription()
    private handleChangeTitle$: Subscription = new Subscription()
    private handleIsMainScreen$: Subscription = new Subscription()
    private handleIsLoadBar$: Subscription = new Subscription()
    private handleSetMenu$: Subscription = new Subscription()
    private handleShowSearch$: Subscription = new Subscription()
    private handleIsAuth$: Subscription = new Subscription()
    private handleAuth$: Subscription = new Subscription()

    ngOnDestroy() {
        this.handleCountRenovationSureties$.unsubscribe()
        this.handleChangeTitle$.unsubscribe()
        this.handleIsMainScreen$.unsubscribe()
        this.handleIsLoadBar$.unsubscribe()
        this.handleShowSearch$.unsubscribe()
        this.handleSetMenu$.unsubscribe()
        this.handleIsAuth$.unsubscribe()
        this.handleAuth$.unsubscribe()
    }

    ngOnInit() {
        this.handleChangeTitle$ = this.navigationService.handleChangeTitle().subscribe(title => {
            this.$title.set(title)
        })

        this.handleIsMainScreen$ = this.navigationService.handleIsMainScreen().subscribe(isMainScreen => {
            this.$isMainScreen.set(isMainScreen)
        })

        this.handleIsLoadBar$ = this.navigationService.handleIsLoadBar().subscribe(isLoadBar => {
            this.$isLoadBar.set(isLoadBar)
        })

        this.handleCountRenovationSureties$ = this.suretiesService.handleCountRenovationSureties().subscribe(count => {
            this.$countRenovationSureties.set(count)
        })

        this.handleIsAuth$ = this.authService.handleIsAuth().subscribe(isAuth => {
            this.$isAuth.set(isAuth)
            if (isAuth) {
                this.$isDebtor.set(this.authService.isDebtor())
                this.handleAuth$ = this.authService.handleAuth().subscribe(auth => {
                    this.$groupId.set(auth.group.id)
                })
                this.suretiesService.getCountRenovationSureties({}).subscribe(count => {
                    this.suretiesService.setCountRenovationSureties(count)
                })
            }
        })

        this.handleShowSearch$ = this.navigationService.handleShowSearch().subscribe(() => {
            this.$isShowInputSearch.set(true)
            setTimeout(() => {
                if (this.inputKey) {
                    this.inputKey.nativeElement.focus()
                }
            })
        })

        this.handleSetMenu$ = this.navigationService.handleSetMenu().subscribe(menus => {
            const filterMenus = []
            const filterButtons = []
            this.$isShowSearch.set(false)
            for (const menu of menus) {
                if (menu.id === 'search') {
                    this.$isShowSearch.set(true)
                    continue
                }
                if (menu.show) {
                    filterButtons.push(menu)
                } else {
                    filterMenus.push(menu)
                }
            }
            this.menus = filterMenus
            this.buttons = filterButtons
        })
    }

    onBack() {
        this.navigationService.back()
    }

    onClickMenu(id: string) {
        if (id === 'search') {
            this.$isShowSearch.set(!this.$isShowSearch())
        }
        this.navigationService.clickMenu(id)
    }

    onSubmit() {
        const { key } = this.formGroup.value
        this.formGroup.reset()
        if (key) {
            this.navigationService.search(key)
        }
    }

    onCloseInputSearch() {
        if (this.formGroup.value.key) {
            this.formGroup.reset()
        } else {
            this.$isShowInputSearch.set(false)
        }
    }

    onToggleSearch() {
        if (this.$isShowSearch()) {
            setTimeout(() => {
                if (this.inputKey) {
                    this.inputKey.nativeElement.focus()
                }
            })
        }
    }

    onToggleSidenav() {
        this.sidenavToggle.emit()
    }

}
