import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  type ReactNode,
} from 'react';

/** Nodo medível que o tutorial precisa: apenas measureInWindow. */
export interface TutorialNode {
  measureInWindow: (callback: (x: number, y: number, width: number, height: number) => void) => void;
}

type Registry = Map<string, TutorialNode>;

interface TutorialTargetsValue {
  register: (id: string, node: TutorialNode | null) => void;
  get: (id: string) => TutorialNode | undefined;
}

const TutorialTargetsContext = createContext<TutorialTargetsValue | null>(null);

/** Acesso somente leitura ao registro (usado pelo tutorial para medir). */
export function useTutorialRegistry(): TutorialTargetsValue {
  const ctx = useContext(TutorialTargetsContext);
  if (!ctx) throw new Error('useTutorialRegistry deve ser usado dentro de TutorialTargetsProvider');
  return ctx;
}

export function TutorialTargetsProvider({ children }: { children: ReactNode }) {
  const registry = useRef<Registry>(new Map());

  const register = useCallback((id: string, node: TutorialNode | null) => {
    if (node) registry.current.set(id, node);
    else registry.current.delete(id);
  }, []);

  const get = useCallback((id: string) => registry.current.get(id), []);

  const value = useMemo(() => ({ register, get }), [register, get]);

  return <TutorialTargetsContext.Provider value={value}>{children}</TutorialTargetsContext.Provider>;
}

function useTutorialTargets(): TutorialTargetsValue {
  return useTutorialRegistry();
}

/** Callback ref que registra a view para o tutorial medi-la com measureInWindow. */
export function useTutorialTarget(id: string) {
  const { register } = useTutorialTargets();
  return useCallback((node: unknown) => register(id, (node as TutorialNode | null) ?? null), [
    register,
    id,
  ]);
}
