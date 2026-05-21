type Props = {
  title: string;
  className?: string;
};

export function AdSlot({ title, className = '' }: Props) {
  return (
    <aside className={`ad-slot ${className}`.trim()} aria-label="Advertisement placeholder">
      <span>Місце для реклами</span>
      <strong>{title}</strong>
      <p>Google Ads / соцмережі / партнерський банер</p>
    </aside>
  );
}
