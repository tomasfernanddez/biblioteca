# BookCheckout

Backend de préstamos de libros en **Bun y TypeScript estricto**. Proyecto de la Clase 14 de Node.js de Kopius · The Academy para practicar Clean Architecture, inversión de dependencias y desarrollo asistido con un AI Harness.

## Estado del proyecto

El proyecto incluye el dominio de libros, socios y préstamos, sus casos de uso y repositorios en memoria. `bun run start` inicia la API de préstamos en el puerto 3000.

| Módulo | Qué incluye |
| --- | --- |
| `books` | Entidad `Book`, caso de uso `RegisterBookUseCase` y repositorio en memoria. |
| `members` | Entidad `Member`, caso de uso `RegisterMemberUseCase` y repositorio en memoria. |
| `loans` | Entidad `Loan`, objetos de valor `LoanPeriod` y `LocalDate`, caso de uso `BorrowBook` y repositorio en memoria. |
| `shared` | Identificadores, errores de dominio, contratos `Clock` e `IdGenerator`, y un generador incremental de IDs. |

## Inicio rápido

Requisito de desarrollo: **Bun**. Los comandos se verificaron con Bun **1.5.0**.

Desde la raíz del proyecto, donde está `package.json`, ejecutá:

```powershell
bun --version
bun install
bun test
bun run typecheck
```

En Windows, si PowerShell no encuentra `bun` después de instalarlo, agregá `%USERPROFILE%\.bun\bin` al **Path de usuario** y volvé a abrir la terminal. Si usás la terminal integrada, reiniciá VS Code.

| Comando | Para qué sirve |
| --- | --- |
| `bun run start` | Ejecuta el punto de entrada `src/main.ts`. |
| `bun run dev` | Ejecuta el punto de entrada y reinicia al guardar cambios. |
| `bun test` | Ejecuta toda la suite con `bun:test`. |
| `bun test tests/loans` | Ejecuta los tests del módulo de préstamos. |
| `bun run typecheck` | Revisa los tipos con `bun check`. |

## Probar `POST /loans` desde PowerShell

Por defecto los repositorios arrancan vacíos. Para precargar un libro con una copia (`book-demo`) y un socio estándar activo sin préstamos (`member-demo`), iniciá el servidor así:

```powershell
$env:SEED_DEMO = '1'
bun run start
```

Desde otra ventana de PowerShell:

```powershell
Invoke-WebRequest -Method Post -Uri 'http://localhost:3000/loans' -ContentType 'application/json' -Body '{"bookId":"book-demo","memberId":"member-demo"}'
```

La primera solicitud devuelve **201** con `loanId` y `dueDate`. Si repetís el comando, PowerShell informa un error HTTP **409**: la única copia ya se prestó (`book_unavailable`). Los datos se pierden al reiniciar. Para volver al arranque vacío, detené el servidor y ejecutá `$env:SEED_DEMO = $null` antes de iniciarlo nuevamente.

| HTTP | `reason` en el cuerpo JSON de error |
| --- | --- |
| 400 | `invalid_request`: JSON inválido o IDs ausentes, vacíos o de tipo incorrecto. |
| 404 | `book_not_found` o `member_not_found`. |
| 403 | `member_suspended`. |
| 409 | `book_unavailable` o `loan_limit_reached`. |

## Reglas de préstamo

Para prestar un libro debe haber al menos una copia disponible, el socio debe estar activo y sus préstamos vigentes deben estar por debajo del límite de su membresía.

| Membresía | Máximo de préstamos activos | Duración |
| --- | ---: | ---: |
| `standard` | 3 | 14 días |
| `premium` | 5 | 28 días |

Cuando se acepta el préstamo, la regla de negocio exige descontar una copia, sumar un préstamo activo al socio y registrar el préstamo con sus fechas de inicio y vencimiento. `BorrowBook` entrega esos tres cambios juntos a `LoanRepository.saveBorrowing`. El adaptador en memoria actualiza el libro y el socio en sus repositorios y guarda el préstamo antes de responder.

- [Especificación del dominio](./docs/requriments/spec.md)
- [Escenarios de aceptación en Gherkin](./docs/requriments/book-checkout.feature)

## Arquitectura

El código se organiza por módulo de negocio en `src/books/`, `src/members/` y `src/loans/`. Los contratos y utilidades compartidos viven en `src/shared/`.

| Capa | Responsabilidad | Dependencias permitidas |
| --- | --- | --- |
| `domain` | Entidades, objetos de valor, reglas y contratos. | Dominio. |
| `application` | Orquestación de casos de uso. | Dominio. |
| `infrastructure` | Implementaciones concretas de repositorios y otros contratos. | Dominio y aplicación. |
| `presentation` | Adaptación de solicitudes y respuestas HTTP. | Aplicación y dominio. |

La inversión de dependencias se ve en `BorrowBook`. Su constructor recibe los contratos `BookRepository`, `MemberRepository`, `LoanRepository`, `Clock` e `IdGenerator`. El repositorio en memoria implementa el contrato del dominio y los tests pueden reemplazarlo por un doble. La composición de las implementaciones concretas se hace en [`src/main.ts`](./src/main.ts).

## Tests

Los tests usan `bun:test`. Cada archivo `*.test.ts` refleja la ruta de lo que prueba. Por ejemplo, el test de `src/books/domain/entities/book.ts` está en [`tests/books/domain/entities/book.test.ts`](./tests/books/domain/entities/book.test.ts). Los casos de uso se prueban con dobles escritos a mano, como `BookRepositoryStub`, `LoanRepositorySpy` y `FixedClock`.

| Escenario | Cobertura actual |
| --- | --- |
| Socio estándar toma prestado un libro disponible | Cubierto en `BorrowBook`, con vencimiento y cambios esperados. |
| Libro sin copias disponibles | Cubierto en `BorrowBook`. |
| Socio al límite de préstamos | Cubierto en `BorrowBook`. |
| Socio suspendido | Cubierto en `Member` y en `BorrowBook`. |

## Tarea 019 · AI Harness

- [x] Crear `AGENTS.md` en la raíz con las reglas de arquitectura, convenciones y pruebas.
- [x] Crear `CLAUDE.md` en la raíz con la importación `@AGENTS.md` para compartir las mismas reglas.
- [x] Completar la cobertura del socio suspendido en el caso de uso y verificar la suite.
- [x] Implementar el primer flujo HTTP de préstamo y conectar sus dependencias concretas en `src/main.ts`.