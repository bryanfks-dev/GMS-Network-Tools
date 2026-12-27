import { Lifecycle } from "../enums/lifecycle";
import type { Token } from "./tokens";

interface Registration<T> {
  factory: (container: Container) => T;
  lifecycle: Lifecycle;
}

export class Container {
  private readonly registrations = new Map<symbol, Registration<unknown>>();
  private readonly singletons = new Map<symbol, unknown>();
  private readonly resolving = new Set<symbol>();

  register<T>(
    token: Token<T>,
    factory: (container: Container) => T,
    lifecycle: Lifecycle = Lifecycle.SINGLETON,
  ): this {
    this.registrations.set(token.id, { factory, lifecycle });
    return this;
  }

  has(token: Token<unknown>): boolean {
    return this.registrations.has(token.id);
  }

  resolve<T>(token: Token<T>): T {
    const registration = this.registrations.get(token.id) as
      | Registration<T>
      | undefined;
    if (!registration) {
      throw new Error(`No provider registered for token: ${token.name}`);
    }

    if (
      registration.lifecycle === Lifecycle.SINGLETON &&
      this.singletons.has(token.id)
    ) {
      return this.singletons.get(token.id) as T;
    }

    if (this.resolving.has(token.id)) {
      throw new Error(`Circular dependency detected for token: ${token.name}`);
    }

    this.resolving.add(token.id);
    try {
      const instance = registration.factory(this);
      if (registration.lifecycle === Lifecycle.SINGLETON) {
        this.singletons.set(token.id, instance);
      }
      return instance;
    } finally {
      this.resolving.delete(token.id);
    }
  }
}
