import { Component, ChangeDetectorRef, inject, signal } from '@angular/core'
import { HttpEvent, HttpEventType } from '@angular/common/http'
import { catchError, last, lastValueFrom, map } from 'rxjs'
import { MAT_DIALOG_DATA } from '@angular/material/dialog'
import { DomSanitizer, SafeUrl } from '@angular/platform-browser'
import { IsosService } from '../isos.service'
import { IsoNodeModel, IsoFileType } from '../iso-node.model'
import { MaterialModule } from '../../material.module'

export interface DialogAttachIsosData {
    fileType: IsoFileType
    isoId: number
}

@Component({
    selector: 'app-dialog-attach-isos',
    imports: [MaterialModule],
    templateUrl: './dialog-attach-isos.component.html',
    styleUrl: './dialog-attach-isos.component.sass',
})
export class DialogAttachIsosComponent {

    private readonly data: DialogAttachIsosData = inject(MAT_DIALOG_DATA)
    private readonly isosService = inject(IsosService)
    private readonly sanitizer = inject(DomSanitizer)
    private readonly cdr = inject(ChangeDetectorRef)

    $url = signal<SafeUrl>(this.sanitizer.bypassSecurityTrustResourceUrl(''))
    accept: string = 'application/pdf, image/png, image/gif, image/jpeg, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel, application/msword, .doc, .docx'
    $isoNodes = signal<IsoNodeModel[]>([])
    isoNodeId: any = ''
    tabIndex: number = 0

    ngOnInit() {
        this.fetchData()
    }

    fetchData() {
        this.isosService.getIsoNodes(this.data.fileType, this.data.isoId).subscribe(isoNodes => {
            this.$isoNodes.set(isoNodes)
        })
    }

    async onSelectNode(isoNode: IsoNodeModel) {
        this.isoNodeId = isoNode.id
        switch (isoNode.mimeType) {
            case 'application/pdf': {
                this.tabIndex = 1
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(`https://storage.googleapis.com/seaceapp.appspot.com/isos/${isoNode.id}`))
                break
            }
            case 'image/jpeg':
            case 'image/png': {
                this.tabIndex = 1
                this.$url.set(this.sanitizer.bypassSecurityTrustResourceUrl(`https://storage.googleapis.com/seaceapp.appspot.com/isos/${isoNode.id}`))
                break
            }
            default: {
                this.downloadFile(`https://storage.googleapis.com/seaceapp.appspot.com/isos/${isoNode.id}`, isoNode.name)
                break
            }
        }
    }

    onDeleteFile() {
        this.tabIndex = 0
        this.isosService.deleteFile(this.isoNodeId).subscribe(() => {
            this.isoNodeId = ''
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

                const isoNode: IsoNodeModel = {
                    id: 0,
                    name: file.name,
                    mimeType: file.type,
                    fileType: this.data.fileType,
                    size: file.size,
                    isLoding: true,
                    uploadProgress: 0
                }

                this.$isoNodes.update(values => [...values, isoNode])

                const getEventMessage = (event: HttpEvent<any>) => {
                    switch (event.type) {
                        case HttpEventType.UploadProgress:
                            const percentDone = event.total ? Math.round(100 * event.loaded / event.total) : 0
                            isoNode.uploadProgress = percentDone
                            break
                        case HttpEventType.Response:
                            isoNode.isLoding = false
                            return event.body
                    }
                    this.cdr.detectChanges()
                }

                const observable = this.isosService.createSignedUrl(isoNode, this.data.isoId)
                const { signedUrl } = await lastValueFrom(observable)

                const promise = lastValueFrom(this.isosService.uploadFile(signedUrl, file).pipe(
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
