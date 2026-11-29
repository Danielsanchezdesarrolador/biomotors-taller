# Mapa antes y después

## Antes (base autorizada)

```mermaid
flowchart LR
 App --> Shell[AppShell: flags, estado, DOM]
 Access[RealAccess / PersonalHome] --> Home[WorkshopHome: efecto, acción, DOM]
 Home --> Client[workshops/client]
 Client --> Controller[AuthController / servidor]
 Shell --> CSS[styles + premium]
 Home --> PersonalCSS[auth/personal.css]
 Worker[trabajo servidor autorizado] --> Renderer[renderer / pdfLayout / V1]
 Renderer --> Assets[fuentes y assets fijados]
 Policy[política / paquete / recuperación] --> Renderer
```

## Después

```mermaid
flowchart LR
 App --> Shell[AppShell: flags y callbacks existentes]
 Shell --> State[useShellState]
 Shell --> View[AppShellView: props y DOM]
 Home[WorkshopHome: API compatible] --> Hook[useWorkshopHome: lógica original]
 Home --> HomeView[WorkshopHomeView: props y DOM]
 Hook --> Client[cliente / controlador originales]
 HomeView --> DS[primitives / tokens / personalSurface]
 View --> Tokens[tokens CSS semánticos]
 Studio[Studio sintético aislado] --> View
 Studio --> HomeView
 Studio --> DS
 Studio --> StaticPDF[borrador sintético estático]
 Lab[adaptador solo tests] --> Contract[BT-DOCUMENT-CONTRACT-1]
 Lab --> Frozen[renderer original congelado]
 Guard[AST + Vite módulos reales] -.fronteras.-> Studio
 Impact[diff + grafo] -.plan conservador sin acciones.-> Guard
```

El grafo serializado antes/después incluye App, shell, ambas hojas globales y dependencias PDF/paquetes/recuperación. Los nodos huérfanos no se presentan como dependencias productivas: Studio y laboratorio se verifican como entradas separadas. Los assets resueltos y los imports desconocidos figuran en los recibos; un import no demostrable en una presentación pura bloquea. No se afirma que el grafo represente dependencias remotas de una base de datos.

## Decisiones

1. Extraer solo dos pilotos evita reconstruir módulos y cambiar contratos de dominio. Props explicitan estado visual; callbacks no validan permisos.
2. Tokens nuevos conservan valores/cascada originales; hojas de compatibilidad evitan alterar imports del resto de producto.
3. Studio se compila aparte, con guard de módulos y prueba negativa de inclusión productiva. No puede habilitarse con una pestaña pública o flag oculto.
4. Contrato PDF sin importar infra, adaptador tests fuera del bundle. La autoridad del definitivo continúa en servidor.
5. Clasificación no autoriza omitir seguridad ni decide despliegues. Cambios desconocidos y mixtos se acumulan, no toman el mínimo.
