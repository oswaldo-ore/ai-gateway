# DEPENDENCY INJECTION

## Rules
Constructor injection; explicit runtime tokens; no service locator; framework-free Actions; register providers in adonisrc.ts.

## Example

```ts
this.app.container.bind(ProjectRepositoryContract, () => new ProjectRepository())
this.app.container.bind(CreateProjectAction, async (resolver) =>
  new CreateProjectAction(await resolver.make(ProjectRepositoryContract)))
```
See [PROVIDER](artifacts/infrastructure/PROVIDER.md).

Examples describe target architecture, not authorization to implement or evidence of tested code.

## Runtime versus type-only imports
Use `import type` for dependencies used only as annotations in framework-free Actions constructed by explicit factories. Use a normal value import for classes used as container tokens, constructors or decorator-based injection metadata. Interfaces cannot serve as runtime tokens; use an abstract class for container-resolved ports. Compose concrete application Actions directly unless a real substitution boundary requires a contract. Do not introduce redundant tokens or factories without a need.
