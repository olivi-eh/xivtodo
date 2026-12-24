declare module "#auth-utils" {
  interface User {
    id: string;
  }

  interface SecureSessionData {
    sessionToken: string;
  }
}

export {};
