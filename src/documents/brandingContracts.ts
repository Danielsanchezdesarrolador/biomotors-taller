/** Server-captured immutable data only; this type grants no permission. */
export type HeaderLogo={version:'BT-BRANDING-1';workshopId:string;id:string;revision:number;path:string;sha256:string;size:number;width:number;height:number}
export type HeaderCapture={contract:'BT-BRANDING-CAPTURE-2';workshopId:string;family:'quote'|'multipunto'|'execution';operationId:string;profile:{name:string;email:string;phone:string;address:string};logo:HeaderLogo|null;policy:Record<string,unknown>;policyCanonical:string;policyHash:string}
export type HeaderEnvelope={canonical:string;hash:string}
