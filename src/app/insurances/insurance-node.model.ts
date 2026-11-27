export enum InsuranceFileType {
	  POLIZA = '01',
	  INVOICE = '02',
	  VOUCHER = '03',
	  DOCUMENT = '04',
}

export interface InsuranceNodeModel {
    id: number
    name: string
    mimeType: string
    fileType: InsuranceFileType
    size: number
    isLoding: boolean
    uploadProgress: number
}
