# BookCheckout

Backend de préstamos de libros en **Bun y TypeScript estricto**. Proyecto de la Clase 14 de Node.js de Kopius · The Academy para practicar Clean Architecture, inversión de dependencias y desarrollo asistido con un AI Harness.

## Estado del proyecto

El proyecto incluye el dominio de libros, socios y préstamos, sus casos de uso y repositorios en memoria. La API HTTP y la composición de dependencias forman parte de la tarea 019. Por ahora, `bun run start` imprime `Hola, biblioteca` y termina.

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

## Reglas de préstamo

Para prestar un libro debe haber al menos una copia disponible, el socio debe estar activo y sus préstamos vigentes deben estar por debajo del límite de su membresía.

| Membresía | Máximo de préstamos activos | Duración |
| --- | ---: | ---: |
| `standard` | 3 | 14 días |
| `premium` | 5 | 28 días |

Cuando se acepta el préstamo, la regla de negocio exige descontar una copia, sumar un préstamo activo al socio y registrar el préstamo con sus fechas de inicio y vencimiento. `BorrowBook` entrega esos tres cambios juntos a `LoanRepository.saveBorrowing`. El adaptador en memoria actual guarda el préstamo. La actualización del libro y del socio en sus repositorios queda pendiente para completar el flujo de punta a punta.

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

La inversión de dependencias se ve en `BorrowBook`. Su constructor recibe los contratos `BookRepository`, `MemberRepository`, `LoanRepository`, `Clock` e `IdGenerator`. El repositorio en memoria implementa el contrato del dominio y los tests pueden reemplazarlo por un doble. La composición de las implementaciones concretas se hará en [`src/main.ts`](./src/main.ts).

## Tests

Los tests usan `bun:test`. Cada archivo `*.test.ts` refleja la ruta de lo que prueba. Por ejemplo, el test de `src/books/domain/entities/book.ts` está en [`tests/books/domain/entities/book.test.ts`](./tests/books/domain/entities/book.test.ts). Los casos de uso se prueban con dobles escritos a mano, como `BookRepositoryStub`, `LoanRepositorySpy` y `FixedClock`.

| Escenario | Cobertura actual |
| --- | --- |
| Socio estándar toma prestado un libro disponible | Cubierto en `BorrowBook`, con vencimiento y cambios esperados. |
| Libro sin copias disponibles | Cubierto en `BorrowBook`. |
| Socio al límite de préstamos | Cubierto en `BorrowBook`. |
| Socio suspendido | Cubierto en `Member`. Pendiente en `BorrowBook`. |

## Tarea 019 · AI Harness

- [ ] Crear `AGENTS.md` en la raíz con las reglas de arquitectura, convenciones y pruebas.
- [ ] Crear `CLAUDE.md` en la raíz con la importación `@AGENTS.md` para compartir las mismas reglas.
- [ ] Completar la cobertura del socio suspendido en el caso de uso y verificar la suite.
- [ ] Implementar el primer flujo HTTP de préstamo y conectar sus dependencias concretas en `src/main.ts`.