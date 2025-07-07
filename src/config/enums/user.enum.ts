export enum UserType {
  CUSTOMER = 'Customer',
  HAIR_DRESSER = 'Staff',
  ADMIN = 'Admin',
}

export enum Gender {
  NOT_GIVEN = '',
  MALE = 'Male',
  FEMALE = 'Female',
  OTHER = 'Other',
}

export enum Verification {
  NIC = 'Nic',
  PASSPORT = 'Passport',
}

export enum UserAccess {
  CUSTOMER = 'Customer',
  HAIR_DRESSER = 'Staff',
  ADMIN = 'Admin',
}

export const UserPrefix = {
  [UserType.ADMIN]: 'U-',
  [UserType.CUSTOMER]: 'C-',
  [UserType.HAIR_DRESSER]: 'E-',
};
