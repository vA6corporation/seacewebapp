import { Component, ChangeDetectorRef, inject, signal } from '@angular/core'
import { HttpEvent, HttpEventType } from '@angular/common/http'
import { catchError, last, lastValueFrom, map } from 'rxjs'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { DomSanitizer, SafeUrl } from '@angular/platform-browser'
import { SuretiesService } from '../sureties.service'
import { SuretyNodeModel, SuretyFileType } from '../surety-node.model'
import { MaterialModule } from '../../material.module'

export interface DialogAttachSuretiesData {
    fileType: SuretyFileType
    suretyId: string
}

@Component({
    selector: 'app-dialog-attach-sureties',
    imports: [MaterialModule],
    templateUrl: './dialog-attach-sureties.component.html',
    styleUrl: './dialog-attach-sureties.component.sass'
})
export class DialogAttachSuretiesComponent {

    private readonly data: DialogAttachSuretiesData = inject(MAT_DIALOG_DATA)
    private readonly suretiesService = inject(SuretiesService)
    private readonly sanitizer = inject(DomSanitizer)
    private readonly cdr = inject(ChangeDetectorRef)

    $url = signal<SafeUrl>(this.sanitizer.bypassSecurityTrustResourceUrl(''))
    accept: string = 'application/pdf, image/png, image/gif, image/jpeg, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, application/msword, .doc, .docx'
    $suretyNodes = signal<SuretyNodeModel[]>([])
    suretyNodeId: any = ''
    tabIndex: number = 0

    ngOnInit() {
        this.fetchData()
    }

    fetchData() {
        this.suretiesService.getSuretyNodes(this.data.fileType, this.data.suretyId).subscribe(suretyNodes => {
            this.$suretyNodes.set(suretyNodes)
        })
    }

    async onSelectNode(suretyNode: SuretyNodeModel) {
        this.suretyNodeId = suretyNode.id
        switch (suretyNode.mimeType) {
            case 'application/pdf': {
                this.tabIndex = 1
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(`https://storage.googleapis.com/seaceapp.appspot.com/sureties/${suretyNode.id}`))
                break
            }
            case 'image/jpeg':
            case 'image/png': {
                this.tabIndex = 1
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(`https://storage.googleapis.com/seaceapp.appspot.com/sureties/${suretyNode.id}`))
                break
            }
            default: {
                this.downloadFile(`https://storage.googleapis.com/seaceapp.appspot.com/sureties/${suretyNode.id}`, suretyNode.name)
                break
            }
        }
    }

    onDeleteFile() {
        this.tabIndex = 0
        this.suretiesService.deleteFile(this.suretyNodeId).subscribe(() => {
            this.suretyNodeId = ''
            this.fetchData()
        })
    }

    downloadFile(url: string, name: string) {
        var link = document.createElement("a")
        link.download = name
        link.href = url
        document.body.appendChild(link)
        link.click()
        document.body.removeChild(link)
    }

    async onFileSelected(files: FileList | null, input: HTMLInputElement) {
        if (files !== null) {
            const promises: Promise<any>[] = []

            for (let index = 0; index < files.length; index++) {
                const file = files[index]
                const formData = new FormData()
                formData.append('file', file)

                const suretyNode: SuretyNodeModel = {
                    id: 0,
                    name: file.name,
                    mimeType: file.type,
                    fileType: this.data.fileType,
                    size: file.size,
                    isLoding: true,
                    uploadProgress: 0
                }

                this.$suretyNodes.update(values => [...values, suretyNode])

                const getEventMessage = (event: HttpEvent<any>) => {
                    switch (event.type) {
                        case HttpEventType.UploadProgress:
                            const percentDone = event.total ? Math.round(100 * event.loaded / event.total) : 0
                            suretyNode.uploadProgress = percentDone
                            break
                        case HttpEventType.Response:
                            suretyNode.isLoding = false
                            return event.body
                    }
                    this.cdr.detectChanges()
                }

                const observable = this.suretiesService.createSignedUrl(suretyNode, this.data.suretyId)
                const { signedUrl } = await lastValueFrom(observable)

                const promise = lastValueFrom(this.suretiesService.uploadFile(signedUrl, file).pipe(
                    map(event => getEventMessage(event)),
                    last(), // return last (completed) message to caller
                    catchError((err, caught) => caught),
                ))

                promises.push(promise)
            }

            Promise.all(promises).then(() => {
                this.fetchData()
            })
        }
        input.value = ''
    }

}
