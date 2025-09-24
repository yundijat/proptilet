import { useCallback } from 'react';
import { toast } from 'sonner';
import { AppError, parseConvexError, logError, getErrorRecoveryAction, ErrorSeverity } from '@/lib/errors';

export const useErrorHandler = () => {
  const handleError = useCallback((error: unknown, context?: string): AppError => {
    const appError = parseConvexError(error);
    if (context) {
      appError.context = context;
    }
    
    // Log the error
    logError(appError);
    
    return appError;
  }, []);

  const showErrorToast = useCallback((error: unknown, context?: string) => {
    const appError = handleError(error, context);
    
    // Show appropriate toast based on error severity
    switch (appError.severity) {
      case ErrorSeverity.LOW:
        toast.warning(appError.userMessage);
        break;
      case ErrorSeverity.MEDIUM:
        toast.error(appError.userMessage);
        break;
      case ErrorSeverity.HIGH:
      case ErrorSeverity.CRITICAL:
        toast.error(appError.userMessage, {
          description: getErrorRecoveryAction(appError),
          duration: 8000
        });
        break;
    }
  }, [handleError]);

  const handleAsyncError = useCallback(async <T>(
    asyncFn: () => Promise<T>,
    context?: string
  ): Promise<T | null> => {
    try {
      return await asyncFn();
    } catch (error) {
      showErrorToast(error, context);
      return null;
    }
  }, [showErrorToast]);

  return {
    handleError,
    showErrorToast,
    handleAsyncError
  };
};
