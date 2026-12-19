import AccountDashboard from '@/components/AccountDashboard';

type AccountPageProps = {
  searchParams: Promise<{
    setup?: string;
    resetToken?: string;
    tab?: string;
  }>;
};

export default async function AccountPage({ searchParams }: AccountPageProps) {
  const params = await searchParams;
  return (
    <AccountDashboard
      setupMode={params.setup === '1'}
      setupExpired={params.setup === 'expired'}
      resetToken={params.resetToken || ''}
      initialTab={params.tab}
    />
  );
}
