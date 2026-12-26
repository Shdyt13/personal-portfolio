export interface AppVariables {
  requestId: string;
  adminEmail?: string;
}

export interface AppEnv {
  Bindings: Env;
  Variables: AppVariables;
}
