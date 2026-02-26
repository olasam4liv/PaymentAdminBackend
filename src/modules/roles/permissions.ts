export const Permissions = {
  PAYMENT_CREATE: 'payment:create',
  PAYMENT_APPROVE: 'payment:approve',
  PAYMENT_REJECT: 'payment:reject',
  PAYMENT_READ: 'payment:read',
  TRANSACTION_READ: 'transaction:read',
  AUDIT_READ: 'audit:read',
  USER_READ: 'user:read'
} as const;

const rolePermissions: Record<string, string[]> = {
  SUPER_ADMIN: Object.values(Permissions),
  ADMIN: [
    Permissions.PAYMENT_CREATE,
    Permissions.PAYMENT_APPROVE,
    Permissions.PAYMENT_REJECT,
    Permissions.PAYMENT_READ,
    Permissions.TRANSACTION_READ,
    Permissions.AUDIT_READ
  ],
  AUDITOR: [
    Permissions.PAYMENT_READ,
    Permissions.TRANSACTION_READ,
    Permissions.AUDIT_READ
  ]
};

export const getRolePermissions = (role: string): string[] => rolePermissions[role] || [];
