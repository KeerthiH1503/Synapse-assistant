declare module 'firebase/app' {
  export interface FirebaseOptions {
    apiKey?: string;
    authDomain?: string;
    projectId?: string;
    storageBucket?: string;
    messagingSenderId?: string;
    appId?: string;
  }

  export type FirebaseApp = unknown;

  export function initializeApp(options?: FirebaseOptions): FirebaseApp;
  export function getApps(): FirebaseApp[];
  export function getApp(): FirebaseApp;
}

declare module 'firebase/auth' {
  import type {FirebaseApp} from 'firebase/app';

  export interface UserInfo {
    providerId: string;
    uid: string;
  }

  export interface User {
    uid: string;
    displayName: string | null;
    email: string | null;
    emailVerified: boolean;
    phoneNumber: string | null;
    providerData: UserInfo[];
    tenantId: string | null;
    getIdToken(): Promise<string>;
  }

  export interface Auth {
    currentUser: User | null;
    signOut(): Promise<void>;
  }

  export function getAuth(app?: FirebaseApp): Auth;
  export function onAuthStateChanged(
    auth: Auth,
    nextOrObserver: (user: User | null) => void | Promise<void>,
    error?: (error: Error) => void
  ): () => void;
  export function createUserWithEmailAndPassword(
    auth: Auth,
    email: string,
    password: string
  ): Promise<{user: User}>;
  export function signInWithEmailAndPassword(
    auth: Auth,
    email: string,
    password: string
  ): Promise<{user: User}>;
  export function signInAnonymously(auth: Auth): Promise<{user: User}>;
  export function updateProfile(
    user: User,
    profile: {displayName?: string | null; photoURL?: string | null}
  ): Promise<void>;
}

declare module 'firebase/firestore' {
  import type {FirebaseApp} from 'firebase/app';

  export type DocumentData = Record<string, unknown>;
  export interface Firestore {
    readonly type?: 'firestore';
  }
  export interface FirestoreError extends Error {
    code: string;
  }
  export interface DocumentReference<T = DocumentData> {
    id: string;
    path: string;
  }
  export interface CollectionReference<T = DocumentData> {
    id: string;
    path: string;
  }
  export interface Query<T = DocumentData> {
    readonly type?: 'query';
  }
  export interface DocumentSnapshot<T = DocumentData> {
    id: string;
    exists(): boolean;
    data(): T;
  }
  export interface QueryDocumentSnapshot<T = DocumentData> {
    id: string;
    data(): T;
  }
  export interface QuerySnapshot<T = DocumentData> {
    docs: QueryDocumentSnapshot<T>[];
  }
  export interface SetOptions {
    merge?: boolean;
    mergeFields?: string[];
  }

  export function getFirestore(app?: FirebaseApp): Firestore;
  export function doc(
    firestore: Firestore,
    path: string,
    ...pathSegments: string[]
  ): DocumentReference<DocumentData>;
  export function collection(
    firestore: Firestore,
    path: string,
    ...pathSegments: string[]
  ): CollectionReference<DocumentData>;
  export function serverTimestamp(): unknown;
  export function setDoc<T>(
    reference: DocumentReference<T>,
    data: Partial<T> | Record<string, unknown>,
    options?: SetOptions
  ): Promise<void>;
  export function addDoc<T>(
    reference: CollectionReference<T>,
    data: Partial<T> | Record<string, unknown>
  ): Promise<DocumentReference<T>>;
  export function updateDoc<T>(
    reference: DocumentReference<T>,
    data: Partial<T> | Record<string, unknown>
  ): Promise<void>;
  export function deleteDoc(reference: DocumentReference): Promise<void>;
  export function onSnapshot<T>(
    reference: DocumentReference<T>,
    next: (snapshot: DocumentSnapshot<T>) => void,
    error?: (error: FirestoreError) => void
  ): () => void;
  export function onSnapshot<T>(
    query: Query<T> | CollectionReference<T>,
    next: (snapshot: QuerySnapshot<T>) => void,
    error?: (error: FirestoreError) => void
  ): () => void;
}
