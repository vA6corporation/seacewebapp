import { Injectable } from "@angular/core"
import { ActivatedRouteSnapshot, Router, RouterStateSnapshot, UrlTree } from "@angular/router"
import { Observable } from "rxjs"
import { AuthService } from "./auth.service"

@Injectable()
export class CanActivateTeam {

    constructor(
        private readonly authService: AuthService,
        private readonly router: Router
    ) { }

    canActivate(
        route: ActivatedRouteSnapshot,
        state: RouterStateSnapshot
    ): Observable<boolean | UrlTree> | Promise<boolean | UrlTree> | boolean | UrlTree {
        const auth = this.authService.getAuth()
        if (auth) {
            switch (route.data['routeName']) {
                case 'seaces':
                    if (auth.user.isSeace) {
                        return true
                    } else {
                        this.router.navigate(['/'])
                        return false
                    }
                case 'followups':
                    if (auth.user.isFollowup) {
                        return true
                    } else {
                        this.router.navigate(['/'])
                        return false
                    }
                case 'notifications':
                    if (auth.user.isNotification) {
                        return true
                    } else {
                        this.router.navigate(['/'])
                        return false
                    }
                case 'businesses':
                    if (auth.user.isBusiness) {
                        return true
                    } else {
                        this.router.navigate(['/'])
                        return false
                    }
                case 'insurances':
                    if (auth.user.isInsurance) {
                        return true
                    } else {
                        this.router.navigate(['/'])
                        return false
                    }
                case 'isos':
                    if (auth.user.isIso) {
                        return true
                    } else {
                        this.router.navigate(['/'])
                        return false
                    }
                case 'reports':
                    if (auth.user.isReport) {
                        return true
                    } else {
                        this.router.navigate(['/'])
                        return false
                    }
                case 'users':
                    if (auth.user.isUser) {
                        return true
                    } else {
                        this.router.navigate(['/'])
                        return false
                    }
                default:
                    return false
            }
        } else {
            this.router.navigate(['/'])
            return false
        }
    }

}
