// Production-grade error handling system

export enum ErrorType {
  VALIDATION = 'VALIDATION',
  BUSINESS_LOGIC = 'BUSINESS_LOGIC',
  NETWORK = 'NETWORK',
  AUTHENTICATION = 'AUTHENTICATION',
  AUTHORIZATION = 'AUTHORIZATION',
  NOT_FOUND = 'NOT_FOUND',
  CONFLICT = 'CONFLICT',
  SERVER = 'SERVER',
  UNKNOWN = 'UNKNOWN'
}

export enum ErrorSeverity {
  LOW = 'LOW',
  MEDIUM = 'MEDIUM',
  HIGH = 'HIGH',
  CRITICAL = 'CRITICAL'
}

export interface AppError {
  type: ErrorType;
  severity: ErrorSeverity;
  code: string;
  message: string;
  userMessage: string;
  details?: Record<string, any>;
  timestamp: Date;
  context?: string;
  recoverable: boolean;
}

export class ConvexError extends Error {
  public readonly appError: AppError;

  constructor(appError: AppError) {
    super(appError.message);
    this.name = 'ConvexError';
    this.appError = appError;
  }
}

// Error factory functions
export const createError = (
  type: ErrorType,
  code: string,
  message: string,
  userMessage: string,
  options: {
    severity?: ErrorSeverity;
    details?: Record<string, any>;
    context?: string;
    recoverable?: boolean;
  } = {}
): AppError => ({
  type,
  severity: options.severity || ErrorSeverity.MEDIUM,
  code,
  message,
  userMessage,
  details: options.details,
  timestamp: new Date(),
  context: options.context,
  recoverable: options.recoverable ?? true
});

// Common error creators
export const createValidationError = (field: string, message: string) =>
  createError(
    ErrorType.VALIDATION,
    'VALIDATION_ERROR',
    `Validation failed for ${field}: ${message}`,
    `Please check the ${field} field and try again.`,
    { severity: ErrorSeverity.LOW }
  );

export const createBusinessLogicError = (code: string, message: string, userMessage: string) =>
  createError(
    ErrorType.BUSINESS_LOGIC,
    code,
    message,
    userMessage,
    { severity: ErrorSeverity.MEDIUM }
  );

export const createNotFoundError = (resource: string) =>
  createError(
    ErrorType.NOT_FOUND,
    'NOT_FOUND',
    `${resource} not found`,
    `The ${resource.toLowerCase()} you're looking for doesn't exist.`,
    { severity: ErrorSeverity.MEDIUM }
  );

export const createConflictError = (code: string, message: string, userMessage: string) =>
  createError(
    ErrorType.CONFLICT,
    code,
    message,
    userMessage,
    { severity: ErrorSeverity.MEDIUM }
  );

// Error parsing and transformation
export const parseConvexError = (error: unknown): AppError => {
  if (error instanceof ConvexError) {
    return error.appError;
  }

  const errorString = typeof error === 'string' ? error : (error as any)?.message || String(error);
  
  // Parse Convex error format
  const convexMatch = errorString.match(/\[CONVEX[^\]]+\]\s*(.+)/);
  const cleanMessage = convexMatch ? convexMatch[1] : errorString;
  
  // Remove technical noise
  const sanitized = cleanMessage
    .replace(/Server Error\s*/i, '')
    .replace(/Uncaught Error:\s*/i, '')
    .replace(/\s*at handler[\s\S]*/i, '')
    .trim();

  // Map known business logic errors
  if (/Cannot delete property with active leases/i.test(sanitized)) {
    return createBusinessLogicError(
      'PROPERTY_HAS_ACTIVE_LEASES',
      sanitized,
      'You cannot delete this property because it has active leases. Please end all leases first.'
    );
  }

  if (/Cannot delete tenant with active lease/i.test(sanitized)) {
    return createBusinessLogicError(
      'TENANT_HAS_ACTIVE_LEASE',
      sanitized,
      'You cannot delete this tenant because they have an active lease. Please end the lease first.'
    );
  }

  if (/Insufficient permissions/i.test(sanitized)) {
    return createError(
      ErrorType.AUTHORIZATION,
      'INSUFFICIENT_PERMISSIONS',
      sanitized,
      'You do not have permission to perform this action.',
      { severity: ErrorSeverity.HIGH, recoverable: false }
    );
  }

  if (/Not authenticated/i.test(sanitized)) {
    return createError(
      ErrorType.AUTHENTICATION,
      'NOT_AUTHENTICATED',
      sanitized,
      'Please sign in to continue.',
      { severity: ErrorSeverity.HIGH, recoverable: true }
    );
  }

  // Default to server error for unknown cases
  return createError(
    ErrorType.SERVER,
    'UNKNOWN_ERROR',
    sanitized,
    'Something went wrong. Please try again or contact support if the problem persists.',
    { severity: ErrorSeverity.HIGH }
  );
};

// Error logging (production-ready)
export const logError = (error: AppError, additionalContext?: Record<string, any>) => {
  const logData = {
    ...error,
    additionalContext,
    userAgent: typeof window !== 'undefined' ? window.navigator.userAgent : undefined,
    url: typeof window !== 'undefined' ? window.location.href : undefined
  };

  // In production, send to error tracking service (Sentry, LogRocket, etc.)
  if (process.env.NODE_ENV === 'production') {
    // TODO: Integrate with error tracking service
    console.error('Production Error:', logData);
  } else {
    console.error('Development Error:', logData);
  }
};

// Error recovery strategies
export const getErrorRecoveryAction = (error: AppError): string | null => {
  switch (error.type) {
    case ErrorType.AUTHENTICATION:
      return 'Please sign in again';
    case ErrorType.AUTHORIZATION:
      return 'Contact your administrator for access';
    case ErrorType.VALIDATION:
      return 'Please check your input and try again';
    case ErrorType.BUSINESS_LOGIC:
      return error.recoverable ? 'Please resolve the issue and try again' : null;
    case ErrorType.NETWORK:
      return 'Check your internet connection and try again';
    case ErrorType.NOT_FOUND:
      return 'The item may have been deleted or moved';
    default:
      return error.recoverable ? 'Please try again' : 'Contact support for assistance';
  }
};

// Hook for error handling
export const useErrorHandler = () => {
  const handleError = (error: unknown, context?: string): AppError => {
    const appError = parseConvexError(error);
    if (context) {
      appError.context = context;
    }
    logError(appError);
    return appError;
  };

  return { handleError };
};
