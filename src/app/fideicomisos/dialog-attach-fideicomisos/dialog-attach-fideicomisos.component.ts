import { Component, ChangeDetectorRef, inject, signal } from '@angular/core'
import { HttpEvent, HttpEventType } from '@angular/common/http'
import { catchError, last, lastValueFrom, map } from 'rxjs'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { DomSanitizer, SafeUrl } from '@angular/platform-browser'
import { FideicomisosService } from '../fideicomisos.service'
import { FideicomisoNodeModel, FideicomisoFileType } from '../fideicomiso-node.model'
import { MaterialModule } from '../../material.module'

export interface DialogAttachFideicomisosData {
    fileType: FideicomisoFileType
    fideicomisoId: string
}

@Component({
    selector: 'app-dialog-attach-fideicomisos',
    imports: [MaterialModule],
    templateUrl: './dialog-attach-fideicomisos.component.html',
    styleUrl: './dialog-attach-fideicomisos.component.sass',
})
export class DialogAttachFideicomisosComponent {

    private readonly data: DialogAttachFideicomisosData = inject(MAT_DIALOG_DATA)
    private readonly fideicomisosService = inject(FideicomisosService)
    private readonly sanitizer = inject(DomSanitizer)
    private readonly cdr = inject(ChangeDetectorRef)

    $url = signal<SafeUrl>(this.sanitizer.bypassSecurityTrustResourceUrl(''))
    accept: string = 'application/pdf, image/png, image/gif, image/jpeg, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, application/msword, .doc, .docx'
    $fideicomisoNodes = signal<FideicomisoNodeModel[]>([])
    fideicomisoNodeId: any = ''
    tabIndex: number = 0

    ngOnInit() {
        this.fetchData()
    }

    fetchData() {
        this.fideicomisosService.getFideicomisoNodes(this.data.fileType, this.data.fideicomisoId).subscribe(fideicomisoNodes => {
            this.$fideicomisoNodes.set(fideicomisoNodes)
        })
    }

    async onSelectNode(fideicomisoNode: FideicomisoNodeModel) {
        this.fideicomisoNodeId = fideicomisoNode.id
        switch (fideicomisoNode.mimeType) {
            case 'application/pdf': {
                this.tabIndex = 1
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(`https://storage.googleapis.com/seaceapp.appspot.com/fideicomisos/${fideicomisoNode.id}`))
                break
            }
            case 'image/jpeg':
            case 'image/png': {
                this.tabIndex = 1
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(`https://storage.googleapis.com/seaceapp.appspot.com/fideicomisos/${fideicomisoNode.id}`))
                break
            }
            default: {
                this.downloadFile(`https://storage.googleapis.com/seaceapp.appspot.com/fideicomisos/${fideicomisoNode.id}`, fideicomisoNode.name)
                break
            }
        }
    }

    onDeleteFile() {
        this.tabIndex = 0
        this.fideicomisosService.deleteFile(this.fideicomisoNodeId).subscribe(() => {
            this.fideicomisoNodeId = ''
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

                const fideicomisoNode: FideicomisoNodeModel = {
                    id: 0,
                    name: file.name,
                    mimeType: file.type,
                    fileType: this.data.fileType,
                    size: file.size,
                    isLoding: true,
                    uploadProgress: 0
                }

                this.$fideicomisoNodes.update(values => [...values, fideicomisoNode])

                const getEventMessage = (event: HttpEvent<any>) => {
                    switch (event.type) {
                        case HttpEventType.UploadProgress:
                            const percentDone = event.total ? Math.round(100 * event.loaded / event.total) : 0
                            fideicomisoNode.uploadProgress = percentDone
                            break
                        case HttpEventType.Response:
                            fideicomisoNode.isLoding = false
                            return event.body
                    }
                    this.cdr.detectChanges()
                }

                const observable = this.fideicomisosService.createSignedUrl(fideicomisoNode, this.data.fideicomisoId)
                const { signedUrl } = await lastValueFrom(observable)

                const promise = lastValueFrom(this.fideicomisosService.uploadFile(signedUrl, file).pipe(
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
