export enum FideicomisoFileType {
	  CONTRATO = '01',
	  PAGO = '02',
	  CRONOGRAMA = '03',
}

export interface FideicomisoNodeModel {
    id: number
    name: string
    mimeType: string
    fileType: FideicomisoFileType
    size: number
    isLoding: boolean
    uploadProgress: number
}
