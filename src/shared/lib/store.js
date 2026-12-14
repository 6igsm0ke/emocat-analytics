import { useDispatch } from 'react-redux';

/**
 * Dispatch hook shared by all features. Features never import the store from app/,
 * which keeps the dependency arrow pointing down.
 */
export const useAppDispatch = useDispatch;
