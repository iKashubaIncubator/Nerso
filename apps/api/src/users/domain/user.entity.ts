// Domain model: pure TypeScript, no Prisma or Nest imports.
// Business invariants live here, not in controllers or repositories.
export type UserProps = {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
};

export class User {
  private constructor(readonly props: UserProps) {}

  static create(input: { email: string; name: string }) {
    return {
      email: input.email.trim().toLowerCase(),
      name: input.name.trim(),
    };
  }

  static restore(props: UserProps): User {
    return new User(props);
  }

  get id() {
    return this.props.id;
  }
}
