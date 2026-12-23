import { Fragment, type ReactNode } from 'react';
import { useStore } from '@/data/store';
/** A page remembers what it has worked out, dates included. On a new day it starts afresh. */
export function EachDay({ children }: { children: ReactNode }) { return <Fragment key={useStore().day}>{children}</Fragment>; }
