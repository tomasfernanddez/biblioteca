# 📚 BookCheckout

![Bun](https://img.shields.io/badge/Bun-1.x-000000?logo=bun&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Architecture](https://img.shields.io/badge/Clean%20Architecture-feature%20modules-6E4AFF)
![Tests](https://img.shields.io/badge/tests-bun%3Atest-F472B6)

Backend de préstamos de libros para aprender **Clean Architecture** desarrollando con un **AI Harness**.

> **Objetivo:** practicar cómo separar las reglas de negocio de la tecnología, con un agente de IA como herramienta dirigida por vos y guiado por las reglas de [`AGENTS.md`](./AGENTS.md).

---

## ⚡ Inicio rápido

Requisito: [Bun](https://bun.sh) 1.x.

```bash
git clone git@github.com:reyduar/BookCheckout.git
cd BookCheckout
bun install
bun test            # corre los tests
bun run typecheck   # chequea los tipos
```

| Script | Qué hace |
| --- | --- |
| `bun run dev` | Ejecuta `src/main.ts` en modo watch |
| `bun run start` | Ejecuta `src/main.ts` |
| `bun test` | Corre todos los tests con `bun:test` |
| `bun test tests/loans` | Corre los tests de un solo módulo |
| `bun run typecheck` | Chequea tipos con `bun check` |

---

## 🧭 El dominio

Una biblioteca presta libros a sus socios. Un préstamo se **acepta** solo si se cumplen las tres condiciones:

- ✅ El libro tiene al menos una copia disponible.
- ✅ El socio no está suspendido.
- ✅ El socio no alcanzó su límite de préstamos activos.

| Tipo de socio | Préstamos activos | Duración del préstamo |
| --- | --- | --- |
| `standard` | 3 | 14 días |
| `premium` | 5 | 28 días |

Cuando el préstamo se acepta:

1. Baja en uno la cantidad de copias disponibles del libro.
2. Sube en uno el contador de préstamos activos del socio.
3. Se registra un préstamo con fecha de inicio y de vencimiento.

📄 Especificación completa: [`docs/requriments/spec.md`](./docs/requriments/spec.md)

---

## ✅ Criterios de aceptación (Gherkin)

Los escenarios están en [`docs/requriments/book-checkout.feature`](./docs/requriments/book-checkout.feature). Cada comportamiento nuevo arranca con un escenario.

```gherkin
Feature: Borrow a book

  Scenario: A standard member borrows an available book
    Given a book with one available copy
    And an active standard member with no active loans
    When the member borrows the book on 2026-12-01
    Then the loan is accepted
    And its due date is 2026-12-15
    And the book has no available copies
    And the member has one active loan

  Scenario: A suspended member tries to borrow a book
    Given a book with one available copy
    And a suspended member
    When the member tries to borrow the book
    Then the loan is rejected because the member is suspended

  Scenario: A book has no available copies
    Given a book with no available copies
    And an active member below the loan limit
    When the member tries to borrow the book
    Then the loan is rejected because the book is unavailable
```

<details>
<summary><strong>¿Qué es Gherkin y por qué lo usamos?</strong></summary>

Gherkin es un lenguaje para describir el comportamiento esperado del software con lenguaje natural estructurado (`Given` / `When` / `Then`). Lo entienden desarrolladores, testers y analistas de negocio. Es la base de **BDD** (Behavior-Driven Development).

Lo usamos para:

- Definir criterios de aceptación.
- Reducir ambigüedades en los requerimientos.
- Facilitar la comunicación entre negocio, desarrollo y QA.
- Documentar el comportamiento esperado del sistema.
- Automatizar pruebas de aceptación.

Para generar escenarios a partir de historias de usuario con un agente:

```bash
npx skills add https://github.com/testland/qa --skill gherkin-from-stories
```

</details>

---

## 🏛️ Arquitectura

Usamos **Clean Architecture** organizada en **feature modules**: cada módulo de negocio encapsula sus propias capas.

```text
src/
├── books/                     # módulo: libros
├── members/                   # módulo: socios
├── loans/                     # módulo: préstamos
│   ├── presentation/          # recibe peticiones externas y prepara las respuestas
│   ├── infrastructure/
│   │   └── repositories/      # implementaciones concretas de los repositorios
│   ├── application/
│   │   └── use-cases/         # un archivo por acción de la aplicación
│   └── domain/
│       ├── entities/          # objetos de negocio y sus reglas
│       └── repositories/      # contratos (interfaces) de persistencia
├── shared/
│   ├── domain/                # errores, identificadores y puertos globales
│   ├── infrastructure/        # implementaciones compartidas
│   └── presentation/          # http, config, validations
└── main.ts                    # punto de entrada y composición
tests/                         # espejo exacto de src/
```

### Regla de dependencias

Las dependencias apuntan **siempre hacia adentro**: el dominio no conoce la tecnología.

```text
presentation ─┐
              ├──▶ application ──▶ domain
infrastructure┘
```

| Capa | Responsabilidad | Puede depender de |
| --- | --- | --- |
| `domain` | Reglas de negocio puras: entidades, value objects y contratos | solo `domain` |
| `application` | Orquesta los pasos de cada caso de uso | `domain` |
| `infrastructure` | Implementa los contratos (persistencia, ids, reloj) | `domain`, `application` |
| `presentation` | Expone la aplicación al mundo exterior (HTTP) | `application`, `domain` |

### Estado actual

| Módulo | Dominio | Casos de uso | Infraestructura | Presentación |
| --- | --- | --- | --- | --- |
| `books` | `Book` | `RegisterBookUseCase` | `InMemoryBookRepository` | — |
| `members` | `Member` | `RegisterMemberUseCase` | `InMemoryMemberRepository` | — |
| `loans` | `Loan`, `LoanPeriod`, `LocalDate` | `BorrowBook` | `InMemoryLoanRepository` | — |
| `shared` | `DomainRuleViolation`, `ConflictError`, ids, `Clock`, `IdGenerator` | — | `IncrementalIdGenerator` | — |

---

## 🧪 Tests

`tests/` es un **espejo exacto de `src/`**: cada test vive en la misma ruta que el archivo que prueba y se llama `<archivo>.test.ts`.

```text
src/books/domain/entities/book.ts
tests/books/domain/entities/book.test.ts
```

- Framework: `bun:test`, sin librerías de mocking.
- Test doubles escritos a mano que implementan las interfaces del dominio (`BookRepositoryStub`, `LoanRepositorySpy`, `FixedClock`).
- Flujo test-first: **RED → GREEN → refactor**.

---

## 🤖 Desarrollo con AI Harness

Las reglas para los agentes de IA viven en un único archivo:

| Archivo | Para qué sirve |
| --- | --- |
| [`AGENTS.md`](./AGENTS.md) | Fuente única: arquitectura, convenciones de código, tests y límites para agentes |
| [`CLAUDE.md`](./CLAUDE.md) | Importa `AGENTS.md` para Claude Code, sin duplicar reglas |

Para cambiar una regla, editá `AGENTS.md`.

---

## 🗺️ Próximos pasos

- [ ] Capa `presentation` con una API HTTP.
- [ ] Composición de dependencias en `src/main.ts`.
- [ ] Cubrir con tests de caso de uso los tres escenarios Gherkin.
- [ ] Saldar la deuda de nombres listada en [`AGENTS.md`](./AGENTS.md#deuda-conocida).

---

<details>
<summary><strong>🛠️ Cómo se creó el proyecto</strong></summary>

```bash
bun init -y
mkdir src
mv index.ts src/main.ts
```

`package.json`:

```json
{
  "name": "bookcheckout",
  "module": "index.ts",
  "type": "module",
  "private": true,
  "scripts": {
    "dev": "bun --watch src/main.ts",
    "start": "bun run src/main.ts",
    "test": "bun test",
    "typecheck": "bun check"
  },
  "devDependencies": {
    "@types/bun": "latest",
    "typescript": "6"
  }
}
```

`tsconfig.json` (TypeScript estricto y alias `@/` hacia `src/`):

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "ESNext",
    "moduleResolution": "Bundler",
    "strict": true,
    "noUncheckedIndexedAccess": true,
    "exactOptionalPropertyTypes": true,
    "noImplicitOverride": true,
    "noFallthroughCasesInSwitch": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "paths": {
      "@/*": ["./src/*"]
    },
    "types": ["bun"]
  },
  "include": ["src", "tests"]
}
```

</details>
#   b i b l i o t e c a  
 