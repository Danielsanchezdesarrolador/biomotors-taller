// src/plans/commercialErrors.ts
const blockMessages = {
	plan: "Esta función está disponible en ByteTorque Plus y Full. Conoce los beneficios de nuestros planes.",
	quota: "Has utilizado las solicitudes disponibles de tu plan. Podrás continuar cuando se renueve tu cuota o al acceder a un plan superior.",
	seats: "Tu taller ha alcanzado el límite de mecánicos de su plan actual. Las invitaciones pendientes también reservan cupos.",
	expired: "La autorización documental ya no está vigente. Solicita una nueva operación explícitamente; el servidor comprobará tu plan y el cupo disponible.",
	session: "Tu sesión ya no es válida. Inicia sesión nuevamente para verificar tu acceso.",
	permission: "No tienes permisos para realizar esta operación en el taller seleccionado.",
	connection: "No se pudo confirmar la operación con el servidor. Comprueba la conexión y reintenta sin cambiar su identidad.",
	readonly: "Esta inspección se encuentra en modo de solo lectura porque la orden está lista para entregar o ya fue entregada."
};
var CommercialFailure = class extends Error {
	reason;
	constructor(reason) {
		super(blockMessages[reason]);
		this.reason = reason;
		this.name = "CommercialFailure";
	}
};
async function documentFailure(error) {
	const response = error?.context;
	if (!(response instanceof Response)) return new CommercialFailure("connection");
	const body = await response.clone().json().catch(() => null);
	if (response.status === 401) return new CommercialFailure("session");
	if (response.status === 403) return new CommercialFailure(body?.error === "PLAN_CAPABILITY_REQUIRED" ? "plan" : "permission");
	if (response.status === 429 && body?.error === "COMMERCIAL_QUOTA_EXHAUSTED") return new CommercialFailure("quota");
	return new CommercialFailure("connection");
}
// src/clientes/cp03PilotContracts.ts
/**
* BT-CP03-P2 · Pilot directory: customer and vehicle records, not DEMO.
* Schema contract: docs/sql/BT_CP03_P1_CUSTOMERS_VEHICLES_CANDIDATE.sql
* OFFLINE until SQL, real permissions and operator approval are verified.
* Never import from App, OfficialPanels, main or the public bundle.
*/
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
// src/cp05/pdfEnvelope.ts
/** Shared original CP05 envelope validation; not a malware/content scanner. */
const CP05_MAX_PDF_BYTES = 2e7;
/** Minimal generated PDF envelope; never trusts MIME supplied by a caller. */
function isArchivedPdf(bytes) {
	if (!(bytes instanceof Uint8Array) || bytes.byteLength < 12 || bytes.byteLength > CP05_MAX_PDF_BYTES) return false;
	const head = new TextDecoder("ascii").decode(bytes.subarray(0, 8));
	const tail = new TextDecoder("ascii").decode(bytes.subarray(Math.max(0, bytes.length - 2048)));
	return /^%PDF-[1-2]\.[0-9]/.test(head) && tail.includes("%%EOF");
}
// src/expedientes/contracts.ts
var ArchiveFailure = class extends Error {
	kind;
	constructor(kind) {
		super(kind);
		this.kind = kind;
	}
};
/** All authorization denials must reach the panel's defensive cleanup, regardless of error family. */
function isArchiveAccessDenied(error) {
	return error instanceof ArchiveFailure && error.kind === "denied" || error instanceof CommercialFailure && ["session", "permission"].includes(error.reason);
}
/** Preserve historical HTTP semantics before considering commercial promotion. No response bytes are reused. */
async function archiveDownloadFailure(error, commercial = false) {
	const response = error?.context;
	if (!(response instanceof Response)) return new ArchiveFailure("unavailable");
	if (response.status === 404) return new ArchiveFailure("missing");
	if (response.status === 409) return new ArchiveFailure("integrity");
	if (response.status === 503) return new ArchiveFailure("disabled");
	if (response.status === 401 || response.status === 403 || response.status === 429) {
		const failure = await documentFailure(error);
		if (response.status === 401) return failure;
		if (response.status === 403) return commercial && failure.reason === "plan" ? failure : new ArchiveFailure("denied");
		if (commercial && failure.reason === "quota") return failure;
	}
	return new ArchiveFailure("unavailable");
}
function archiveId(id) {
	if (!UUID.test(id)) throw new ArchiveFailure("invalid");
	return id.toLowerCase();
}
function archiveMessage(error) {
	if (error instanceof CommercialFailure) return error.message;
	return error instanceof ArchiveFailure ? {
		too_large: "El expediente supera el límite de 12 MB. Descarga sus originales individualmente.",
		denied: "Tu sesión o tus permisos no permiten consultar este expediente.",
		disabled: "El archivo documental no está habilitado para este taller.",
		integrity: "El documento no coincide con su comprobante de integridad. No se entregaron sus bytes.",
		missing: "El original no está disponible. No se regenerará ni sustituirá por una copia actual.",
		unavailable: "No se pudo confirmar la consulta. Reintenta; una respuesta incierta al archivar se conciliará con el mismo expediente.",
		invalid: "La referencia documental no es válida."
	}[error.kind] : "No se pudo consultar el expediente. Inténtalo nuevamente.";
}
async function verifyArchivedBytes(bytes, doc) {
	if (!isArchivedPdf(bytes) || bytes.length !== doc.byteLength || bytes.length > 2e7) throw new ArchiveFailure("integrity");
	if (Array.from(new Uint8Array(await crypto.subtle.digest("SHA-256", bytes.slice().buffer)), (n) => n.toString(16).padStart(2, "0")).join("") !== doc.sha256) throw new ArchiveFailure("integrity");
	return bytes;
}
function validateDocumentSet(value, wid, rid) {
	const data = value;
	if (!data || data.workshopId !== wid || data.revisionId !== rid || ![
		data.quoteId,
		data.orderId,
		data.vehicleId,
		data.customerId
	].every((x) => typeof x === "string" && UUID.test(x)) || !Number.isSafeInteger(data.revision) || data.revision < 1 || !Number.isFinite(Date.parse(data.issuedAt)) || !Array.isArray(data.documents) || ![1, 3].includes(data.documents.length) || typeof data.complete !== "boolean") throw new ArchiveFailure("denied");
	if (data.complete !== (data.documents.length === 3)) throw new ArchiveFailure("integrity");
	for (const [i, d] of data.documents.entries()) {
		if (!d || d.kind !== [
			"quote",
			"report",
			"handover"
		][i] || !/^[A-Za-z0-9_-]{1,115}\.pdf$/.test(d.fileName) || !/^[a-f0-9]{64}$/.test(d.sha256) || !Number.isSafeInteger(d.byteLength) || d.byteLength < 12 || d.byteLength > 2e7 || d.contentType !== "application/pdf") throw new ArchiveFailure("integrity");
		const prefix = d.kind === "quote" ? wid + "/quotes/" + data.quoteId + "/r" + data.revision + "/" : wid + "/closings/" + data.orderId + "/" + rid + "/";
		const suffix = d.kind === "quote" ? "[a-f0-9]{64}" : "[0-9a-f-]{36}/" + d.kind + "/" + d.sha256;
		if (!new RegExp("^" + prefix + suffix + "\\.pdf$").test(d.path)) throw new ArchiveFailure("integrity");
		if (d.bucket !== (d.kind === "quote" ? "cp05-quote-documents" : "bt-closing-documents") || typeof d.path !== "string" || !d.path.startsWith(prefix) || d.path.includes("..") || !d.path.endsWith(".pdf")) throw new ArchiveFailure("integrity");
	}
	return data;
}
export { ArchiveFailure, archiveDownloadFailure, archiveId, archiveMessage, isArchiveAccessDenied, validateDocumentSet, verifyArchivedBytes };
