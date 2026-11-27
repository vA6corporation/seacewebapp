import { Component, inject, signal } from '@angular/core'
import { HttpErrorResponse } from '@angular/common/http'
import { MatDialog } from '@angular/material/dialog'
import { ActivatedRoute, NavigationEnd, Router, RouterOutlet } from '@angular/router'
import { AuthService } from './auth/auth.service'
import { MaterialModule } from './material.module'
import { NavigationService } from './navigation/navigation.service'
import { SidenavComponent } from './navigation/sidenav/sidenav.component'
import { ToolbarComponent } from './navigation/toolbar/toolbar.component'
import { DialogNotificationsComponent } from './notifications/dialog-notifications/dialog-notifications.component'
import { NotificationsService } from './notifications/notifications.service'

@Component({
    selector: 'app-root',
    imports: [MaterialModule, RouterOutlet, ToolbarComponent, SidenavComponent],
    templateUrl: './app.html',
    styleUrl: './app.sass'
})
export class App {

    private readonly notificationsService = inject(NotificationsService)
    private readonly navigationService = inject(NavigationService)
    private readonly activatedRoute = inject(ActivatedRoute)
    private readonly authService = inject(AuthService)
    private readonly matDialog = inject(MatDialog)
    private readonly router = inject(Router)

    title = 'LicitaMAS'
    $isAuth = signal<boolean>(false)
    currentPath: string = ''
    isOffline: boolean = false

    private mainScreens = [
        '/',
        '/seaces',
        '/followups',
        '/operations',
        '/operationSureties',
        '/notifications',
        '/tenders',
        '/sureties',
        '/fideicomisos',
        '/sureties/renovations',
        '/businesses',
        '/financiers',
        '/partnerships',
        '/reports',
        '/users',
        '/customers',
        '/insurances',
        '/isos',
        '/templates',
        '/shareholders',
        '/beneficiaries',
        '/settings',
        '/logout',
        '/login',
        '/cheques',
        '/subscription',
        '/tenders/withoutDocumentation',
        '/sureties/withoutDocumentation',
        '/sureties/summarySureties',
        '/payments',
        '/tools',
        '/emails',
    ]

    ngOnInit() {
        const urlParams = new URLSearchParams(window.location.search)
        const accessToken = urlParams.get('accessToken') || localStorage.getItem('accessToken')

        this.authService.handleIsAuth().subscribe(isAuth => {
            this.$isAuth.set(isAuth)

            if (isAuth) {
                this.authService.handleAuth().subscribe(auth => {
                    if (!this.authService.isDebtorCancel()) {
                        this.notificationsService.getNotificationsByPage(1, 15, { assignedUserId: auth.user.id })
                        .subscribe(notifications => {
                            if (notifications.length) {
                                this.matDialog.open(DialogNotificationsComponent, {
                                    width: '600px',
                                    position: { top: '20px' },
                                    data: notifications
                                })
                            }
                        })
                    }
                })
            }
        })

        const $events = this.router.events.subscribe(event => {
            if (event instanceof NavigationEnd) {
                $events.unsubscribe()
                const queryParams = this.activatedRoute.snapshot.queryParams
                if (queryParams['email'] && queryParams['password']) {
                    this.authService.login(queryParams['email'], queryParams['password']).subscribe({
                        next: auth => {
                            const {
                                accessToken,
                                user,
                                group,
                            } = auth
                            this.navigationService.loadBarFinish()
                            this.authService.setAccessToken(accessToken)
                            this.authService.setAuth(user, group)
                            this.router.navigate(['/'])
                            this.authService.loggedIn()
                        }, error: (error: HttpErrorResponse) => {
                            this.navigationService.loadBarFinish()
                        }
                    })
                } else {
                    this.authService.setAccessToken(accessToken)
                    this.authService.getSession().subscribe({
                        next: auth => {
                            const { user, group } = auth
                            this.authService.setAuth(user, group)
                            this.navigationService.loadBarFinish()
                            this.authService.loggedIn()
                        }, error: () => {
                            this.router.navigate(['/login'])
                            this.navigationService.loadBarFinish()
                        }
                    })
                }
            }
        })

        this.router.events.forEach(event => {
            if (event instanceof NavigationEnd) {
                if (this.currentPath !== this.router.url.split('?')[0]) {
                    this.navigationService.setMenu([])
                    if (this.mainScreens.includes(this.router.url.split('?')[0])) {
                        this.navigationService.setIsMainScreen(true)
                    } else {
                        this.navigationService.setIsMainScreen(false)
                    }
                }
                this.currentPath = this.router.url.split('?')[0]
            }
        })
    }

}
