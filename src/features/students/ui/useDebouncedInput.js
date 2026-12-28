import { useEffect, useRef, useState } from 'react';

/**
 * A text field in front of a slower value (here: the address). The field changes at once; `commit` runs when typing
 * has paused. When the value changes from outside, for example with the Back button, the field follows it.
 */
export function useDebouncedInput(value, commit, delayMs = 300) {
  const [text, setText] = useState(value);
  const timer = useRef(null);
  const known = useRef(value);
  // The newest `commit`: a filter changed during the pause must not be undone by an older closure.
  const latestCommit = useRef(commit);
  useEffect(() => {
    latestCommit.current = commit;
  }, [commit]);

  useEffect(() => {
    if (value === known.current) return; // our own commit coming back
    known.current = value;
    clearTimeout(timer.current);
    setText(value);
  }, [value]);
  useEffect(() => () => clearTimeout(timer.current), []);

  const onChange = (next) => {
    setText(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const committed = next.trim();
      if (committed === known.current) return;
      known.current = committed;
      latestCommit.current(committed);
    }, delayMs);
  };
  return [text, onChange];
}
