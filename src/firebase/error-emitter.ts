
'use client';

import { EventEmitter } from 'events';
import { FirestorePermissionError } from './errors';

// Define the types for the events you want to emit.
type ErrorEvents = {
  'permission-error': (error: FirestorePermissionError) => void;
};

// A simple event emitter for handling global application errors.
// This allows different parts of the app to communicate without direct dependencies.
class ErrorEmitter extends EventEmitter {
  // Overload the `emit` method for type safety.
  emit<E extends keyof ErrorEvents>(event: E, ...args: Parameters<ErrorEvents[E]>): boolean {
    return super.emit(event, ...args);
  }

  // Overload the `on` method for type safety.
  on<E extends keyof ErrorEvents>(event: E, listener: ErrorEvents[E]): this {
    return super.on(event, listener);
  }
}

// Export a singleton instance of the error emitter.
export const errorEmitter = new ErrorEmitter();
