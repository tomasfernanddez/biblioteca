# Cómo extender BookCheckout

**Un caso de uso depende de contratos, nunca de repositorios concretos.** Debe ser posible cambiar el almacenamiento sin modificar el dominio ni el caso de uso. Consultá el [README](./README.md) para las reglas de préstamo, los escenarios de aceptación y el estado del proyecto.

## Al agregar un caso de uso o un repositorio

1. Elegí el módulo dueño del comportamiento (`books`, `members` o `loans`). Poné las reglas de negocio en las entidades u objetos de valor de `domain`; el caso de uso coordina esas reglas, no las duplica.
2. Definí o reutilizá el puerto en la capa interna: los contratos de persistencia viven en `src/<módulo>/domain/repositories/`. Expresá sus operaciones en términos del dominio, sin tipos del motor de almacenamiento. Para el tiempo y los identificadores, reutilizá `Clock` e `IdGenerator` de `shared/domain`.
3. En `application`, recibí los puertos por constructor como dependencias `private readonly`. Por ejemplo, [BorrowBook](./src/loans/application/uses-cases/borrow-book.use-case.ts) llama a `loanRepository.saveBorrowing`: no importa ni instancia `InMemoryLoanRepository`.
4. En `infrastructure`, implementá el contrato del dominio. Al conectar el flujo, construí los adaptadores en `src/main.ts` e inyectalos en el caso de uso. Ni el dominio ni la aplicación deben importar infraestructura o presentación.

## Convenciones de código

Usá Bun y TypeScript estricto. Seguí los nombres y las rutas del módulo existente: archivos como `book.repository.ts` y `borrow-book.use-case.ts`, e imports desde `@/` para referenciar otros módulos de `src`. Para casos de uso como `BorrowBook`, exponé `execute(input)` y representá los rechazos de negocio con resultados tipados (`ok: false` y `reason`).

## Pruebas por módulo

Por cada archivo que pruebes, copiá su ruta relativa de `src/` bajo `tests/` y cambiá `.ts` por `.test.ts`. Respetá la carpeta real, incluso `uses-cases` en préstamos:

- Código: `src/loans/application/uses-cases/borrow-book.use-case.ts`
- Prueba: `tests/loans/application/uses-cases/borrow-book.use-case.test.ts`

Usá `bun:test` y probá por la interfaz pública. Inyectá dobles que implementen los mismos puertos: un reloj fijo y un generador de IDs determinista para verificar fechas e identificadores, y un espía del repositorio para comprobar qué se guarda en el éxito y que no se guarda nada en el rechazo. Ejecutá primero las pruebas del módulo (por ejemplo, `bun test tests/loans`); antes de entregar, corré `bun test` y `bun run typecheck`.
