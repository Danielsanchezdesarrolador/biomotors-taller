# Propuesta aislada para futura migración PDF — NO INSTALAR

Estado PROPOSED / REQUIRES_SEPARATE_APPROVAL. Este candidato no cambia código o políticas PDF productivas. MP-V2-1/2/3, V1, snapshot, assets, SQL, paquete y scripts de recuperación permanecen exactos. No SQL incremental necesario para los tipos/adaptador de laboratorio aquí entregados.

La política vigente fija hashes de archivos completos de renderer, pdfLayout, proyección, assets y dependencias del paquete. Una extracción puramente estructural de esos archivos puede cambiar sus hashes aunque los bytes renderizados coincidan. No se debe reescribir el registro histórico ni actualizar un pin vigente silenciosamente.

Una futura migración autorizada deberá: (1) definir una nueva identidad de renderer/plantilla/política; (2) mantener motores y assets históricos resolubles en el paquete dual; (3) entregar registro SQL incremental separado con huellas exactas, sin aplicar ahora; (4) comparar fixture bytes/objetos/raster Node-Deno y recuperación incierta de todas las versiones recuperables; (5) preparar paquete reproducible, convivencia, barrera externa, drenaje y conciliación de pins por los procedimientos oficiales; (6) revisión DT, CI y autorización antes de instalar. Ni los tipos ni TemplateDescriptor confieren autorización o crédito.

El contrato de laboratorio utiliza schema BT-INSPECTION-MODEL-1, descriptor BT-DOCUMENT-CONTRACT-1, assets con bytes+sha256 y renderer port. Validación rechaza cambio de modelo/descriptor/snapshot/assets y cualquier modalidad final; copia entradas antes del primer await. Los PDF sintéticos de compatibilidad del ejecutor original incluyen borrador y definitivo: no son documentos históricos regenerados ni documentos emitidos en producción.

Reversión de este candidato de arquitectura: retirar el delta completo antes de integrar, o preparar una reversión revisada de su commit. No hay acción alojada, migración aplicada, política activada, pins de recuperación nuevos ni documentos que revertir. Para una futura migración productiva la reversión debe conservar recuperación de ambas políticas y no sobrescribir originales. PDF compacto, correo y futuras plantillas quedan fuera.
