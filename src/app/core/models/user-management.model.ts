export interface ManagedUser {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  isEmailConfirmed: boolean;
}

export interface UsersResponse {
  users: ManagedUser[];
}

export interface ManagedUserResponse {
  user: ManagedUser;
}

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

export interface UpdateUserRequest {
  firstName: string;
  lastName: string;
  email: string;
}

export interface CreateUserResponse extends ManagedUser {}
