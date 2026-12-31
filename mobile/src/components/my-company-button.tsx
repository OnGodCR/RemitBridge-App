import { Button } from '@/components/ui';
import { Icon } from '@/components/icon';
import { useTheme } from '@/hooks/use-theme';
import { useCopy } from '@/i18n';
import { announce } from '@/lib/announce';
import { toggleMyCompany, useMyCompanies } from '@/lib/my-companies';

/** "I use this company": Compare then says how it stands against the top price. */
export function MyCompanyButton({ id }: { id: string }) {
  const t = useTheme();
  const c = useCopy().companies;
  const using = useMyCompanies().includes(id);
  return (
    <Button
      variant="secondary"
      label={using ? c.using : c.use}
      icon={<Icon name={using ? 'star.fill' : 'star'} size={17} tintColor={t.primary} fallback={null} />}
      onPress={() => announce(toggleMyCompany(id) ? c.marked : c.unmarked)}
    />
  );
}
