
'use client';

// Defines the shape of the context for a security rule violation.
export type SecurityRuleContext = {
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  requestResourceData?: any; // The data being sent in a create/update request.
};

/**
 * A custom error class for Firestore permission errors that includes
 * rich contextual information about the failed request. This helps in
 * debugging security rules by providing a clear picture of what was denied.
 */
export class FirestorePermissionError extends Error {
  public context: SecurityRuleContext;
  public details: any; // Raw server error can be stored here if needed.

  constructor(context: SecurityRuleContext, serverError?: any) {
    const message = `Firestore permission denied for ${context.operation} on path: ${context.path}`;
    super(message);

    this.name = 'FirestorePermissionError';
    this.context = context;
    this.details = serverError;

    // This is necessary for extending built-in classes like Error.
    Object.setPrototypeOf(this, FirestorePermissionError.prototype);
  }
}
