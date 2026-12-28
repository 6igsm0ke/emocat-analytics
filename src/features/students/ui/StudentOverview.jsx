import { useOutletContext } from 'react-router-dom';
import { signed } from '../model/types';
import styles from './students.module.css';

export default function StudentOverview() {
  const { theta, className, classTheta, sessions } = useOutletContext();
  const change = theta - sessions.at(-1).theta;
  const facts = [
    { label: 'Ability θ now', value: signed(theta) },
    { label: `Mean of ${className}`, value: signed(classTheta) },
    { label: 'Tests taken', value: sessions.length },
    { label: 'Change since the first test', value: signed(change) },
  ];
  return (
    <dl className={styles.facts}>
      {facts.map((fact) => (
        <div key={fact.label}>
          <dt>{fact.label}</dt>
          <dd>{fact.value}</dd>
        </div>
      ))}
    </dl>
  );
}
