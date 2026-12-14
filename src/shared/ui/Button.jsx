import styles from './ui.module.css';

export function Button({ variant = 'primary', size = 'medium', className, type = 'button', ...rest }) {
  const classes = [styles.button, styles[variant], size === 'small' ? styles.small : '', className ?? '']
    .filter(Boolean)
    .join(' ');
  return <button type={type} className={classes} {...rest} />;
}
