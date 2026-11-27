export enum SuretyFileType {
	  INVOICE = '01',
	  VOUCHER = '02',
	  CHEQUE = '03',
	  DEPOSIT = '04',
	  SURETY = '05',
}

export interface SuretyNodeModel {
    id: number
    name: string
    mimeType: string
    fileType: SuretyFileType
    size: number
    isLoding: boolean
    uploadProgress: number
}
